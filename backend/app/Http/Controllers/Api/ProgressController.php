<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Enrollment;
use App\Models\ChapterProgress;
use App\Models\QuizAttempt;
use Illuminate\Http\Request;

class ProgressController extends Controller
{
    /**
     * Récupère le détail de progression par chapitre pour un cours
     */
    public function getCourseProgress(Request $request, $courseId)
    {
        $user = $request->user();

        // On vérifie que l'étudiant est bien inscrit
        $enrollment = Enrollment::where('user_id', $user->id)
            ->where('course_id', $courseId)
            ->with('course.chapters')
            ->first();

        if (!$enrollment) {
            return response()->json(['message' => 'Non inscrit à ce cours'], 404);
        }

        $chapters = $enrollment->course->chapters;
        $totalChapters = $chapters->count();

        // On compte les chapitres marqués comme terminés
        $completedChapters = ChapterProgress::whereIn('chapter_id', $chapters->pluck('id'))
            ->where('user_id', $user->id)
            ->where('completed', true)
            ->count();

        // On prépare une liste détaillée pour que le frontend affiche des coches verte/grise
        $chaptersProgress = [];
        foreach ($chapters as $chapter) {
            $progress = ChapterProgress::where('user_id', $user->id)
                ->where('chapter_id', $chapter->id)
                ->first();

            $chaptersProgress[] = [
                'chapter_id' => $chapter->id,
                'chapter_title' => $chapter->title,
                'completed' => $progress ? $progress->completed : false,
                'completed_at' => $progress ? $progress->completed_at : null,
            ];
        }

        return response()->json([
            'enrollment' => $enrollment,
            'total_chapters' => $totalChapters,
            'completed_chapters' => $completedChapters,
            'progress_percentage' => $enrollment->progress_percentage,
            'chapters_progress' => $chaptersProgress,
        ]);
    }

    /**
     * Liste de TOUS les cours suivis par l'étudiant avec leurs pourcentages
     */
    public function myProgress(Request $request)
    {
        $user = $request->user();

        $enrollments = Enrollment::where('user_id', $user->id)
            ->with('course')
            ->get();

        $progressData = [];
        foreach ($enrollments as $enrollment) {
            $progressData[] = [
                'course' => $enrollment->course,
                'progress_percentage' => $enrollment->progress_percentage,
                'enrolled_at' => $enrollment->enrolled_at,
                'completed_at' => $enrollment->completed_at,
            ];
        }

        return response()->json($progressData);
    }

    /**
     * Statistiques globales du système (Tableau de bord Admin)
     */
    public function globalStats(Request $request)
    {
        $user = $request->user();

        if (!$user->isAdmin()) {
            return response()->json(['message' => 'Non autorisé'], 403);
        }

        // Compilation des chiffres clés de la plateforme
        $stats = [
            'total_students' => \App\Models\User::where('role', 'student')->count(),
            'total_professors' => \App\Models\User::where('role', 'professor')->count(),
            'total_courses' => \App\Models\Course::count(),
            'published_courses' => \App\Models\Course::where('status', 'published')->count(),
            'total_enrollments' => Enrollment::whereHas('user', function ($q) {
                $q->where('role', 'student');
            })->count(),
            'completed_enrollments' => Enrollment::whereHas('user', function ($q) {
                $q->where('role', 'student');
            })->whereNotNull('completed_at')->count(),
            'total_certificates' => \App\Models\Certificate::count(),
            'total_quiz_completed' => \App\Models\QuizAttempt::where('passed', true)->count(),
        ];

        return response()->json($stats);
    }

    /**
     * Pour un cours précis, voir la liste des étudiants et leur progression (Action Prof)
     */
    public function getCourseStudentsProgress(Request $request, $courseId)
    {
        $user = $request->user();
        $course = \App\Models\Course::findOrFail($courseId);

        // Seul l'admin ou le prof du cours peut voir les notes des élèves
        if (!$user->isAdmin() && $course->professor_id !== $user->id) {
            return response()->json(['message' => 'Non autorisé'], 403);
        }

        $enrollments = Enrollment::where('course_id', $courseId)
            ->whereHas('user', function ($query) {
                $query->where('role', 'student');
            })
            ->with(['user'])
            ->get();

        return response()->json($enrollments);
    }

    /**
     * VUE COMPLÈTE : Permet aux professeurs de suivre CHAQUE étape de CHAQUE élève
     */
    public function getGlobalProgress(Request $request)
    {
        $user = $request->user();

        // On construit une requête complexe qui récupère les cours, les inscrits et leurs quiz
        $query = \App\Models\Course::with([
            'enrollments' => function ($q) {
                $q->whereHas('user', function ($uq) {
                    $uq->where('role', 'student');
                })->with('user');
            },
            'chapters.quiz.attempts'
        ]);

        // Si ce n'est pas un admin (donc un prof), on limite à ses propres cours
        if (!$user->isAdmin()) {
            $query->where('professor_id', $user->id);
        }

        $courses = $query->get();

        // Transformation des données pour un affichage propre au frontend
        $result = $courses->map(function ($course) {
            return [
                'id' => $course->id,
                'title' => $course->title,
                'students' => $course->enrollments->map(function ($enrollment) use ($course) {
                    $student = $enrollment->user;

                    // On regarde le détail de chaque chapitre pour CET étudiant précis
                    $chaptersDetail = $course->chapters->map(function ($chapter) use ($student) {
                        $progress = ChapterProgress::where('user_id', $student->id)
                            ->where('chapter_id', $chapter->id)
                            ->first();

                        $quizAttempt = null;
                        if ($chapter->quiz) {
                            // On prend sa meilleure tentative au quiz
                            $quizAttempt = QuizAttempt::where('user_id', $student->id)
                                ->where('quiz_id', $chapter->quiz->id)
                                ->orderBy('score', 'desc')
                                ->first();
                        }

                        return [
                            'chapter_id' => $chapter->id,
                            'chapter_title' => $chapter->title,
                            'completed' => $progress ? $progress->completed : false,
                            'quiz' => $chapter->quiz ? [
                                'passed' => $quizAttempt ? $quizAttempt->passed : false,
                                'score' => $quizAttempt ? $quizAttempt->score : null,
                                'total' => $quizAttempt ? $quizAttempt->total_points : null,
                            ] : null
                        ];
                    });

                    return [
                        'id' => $student->id,
                        'name' => $student->name,
                        'email' => $student->email,
                        'progress_percentage' => $enrollment->progress_percentage,
                        'enrolled_at' => $enrollment->enrolled_at,
                        'chapters_detail' => $chaptersDetail
                    ];
                })
            ];
        });

        return response()->json($result);
    }
}

<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Quiz;
use App\Models\Question;
use App\Models\QuizAttempt;
use App\Models\Chapter;
use App\Models\ChapterProgress;
use App\Models\Enrollment;
use Illuminate\Http\Request;

class QuizController extends Controller
{
    /**
     * Liste des quiz centralisée (Filtre par permissions)
     */
    public function index(Request $request)
    {
        $user = $request->user();
        // On récupère les quiz avec les relations pour voir à quel chapitre/cours ils appartiennent
        $query = Quiz::with(['chapter.course.professor']);

        if ($user->isProfessor()) {
            // Un prof ne voit que les quiz des cours qu'il a créés
            $query->whereHas('chapter.course', function ($q) use ($user) {
                $q->where('professor_id', $user->id);
            });
        } elseif (!$user->isAdmin()) {
            // Un étudiant n'a pas accès à la liste brute (il y accède via le cours)
            return response()->json(['message' => 'Non autorisé'], 403);
        }

        return $query->latest()->get();
    }

    /**
     * Voir les quiz soumis par les profs et en cours de validation
     */
    public function pendingApproval(Request $request)
    {
        if (!$request->user()->isAdmin()) {
            return response()->json(['message' => 'Non autorisé'], 403);
        }

        $quizzes = Quiz::with('chapter.course.professor')
            ->where('is_approved', false)
            ->latest()
            ->get();

        return response()->json($quizzes);
    }

    /**
     * Approbation d'un quiz (Action Admin)
     */
    public function approve(Request $request, $id)
    {
        if (!$request->user()->isAdmin()) {
            return response()->json(['message' => 'Non autorisé'], 403);
        }

        $quiz = Quiz::findOrFail($id);
        $quiz->update([
            'is_approved' => $request->approve ?? true
        ]);

        return response()->json([
            'message' => $quiz->is_approved ? 'Quiz approuvé' : 'Approbation retirée',
            'quiz' => $quiz
        ]);
    }

    /**
     * Création d'un nouveau quiz pour un chapitre
     */
    public function store(Request $request, $chapterId)
    {
        $chapter = Chapter::findOrFail($chapterId);
        $user = $request->user();

        // Vérification des droits sur le cours parent
        if (!$user->isAdmin() && $chapter->course->professor_id !== $user->id) {
            return response()->json(['message' => 'Non autorisé'], 403);
        }

        // Validation des paramètres du quiz (Score minimum, limite de temps, etc.)
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'passing_score' => 'required|integer|min:0|max:100', // Ex: 70 pour 70%
            'time_limit_minutes' => 'nullable|integer',
        ]);

        $quiz = Quiz::create([
            'chapter_id' => $chapterId,
            'title' => $validated['title'],
            'description' => $validated['description'] ?? null,
            'passing_score' => $validated['passing_score'],
            'time_limit_minutes' => $validated['time_limit_minutes'] ?? null,
            'is_approved' => $user->isAdmin(), // Auto-approbation si c'est l'admin
        ]);

        return response()->json($quiz, 201);
    }

    /**
     * Détails d'un quiz avec ses questions
     */
    public function show($id)
    {
        $quiz = Quiz::with('questions', 'chapter')->findOrFail($id);
        return response()->json($quiz);
    }

    /**
     * Mise à jour des infos d'un quiz
     */
    public function update(Request $request, $id)
    {
        $quiz = Quiz::findOrFail($id);
        $user = $request->user();

        // Vérification des permissions
        if (!$user->isAdmin() && $quiz->chapter->course->professor_id !== $user->id) {
            return response()->json(['message' => 'Non autorisé'], 403);
        }

        $validated = $request->validate([
            'title' => 'sometimes|string|max:255',
            'description' => 'nullable|string',
            'passing_score' => 'sometimes|integer|min:0|max:100',
            'time_limit_minutes' => 'nullable|integer',
        ]);

        $quiz->update($validated);

        return response()->json($quiz);
    }

    /**
     * Ajouter une question (QCM) à un quiz
     */
    public function addQuestion(Request $request, $quizId)
    {
        $quiz = Quiz::findOrFail($quizId);
        $user = $request->user();

        // Vérification des droits
        if (!$user->isAdmin() && $quiz->chapter->course->professor_id !== $user->id) {
            return response()->json(['message' => 'Non autorisé'], 403);
        }

        // Une question nécessite les options (tableau) et la bonne réponse
        $validated = $request->validate([
            'question' => 'required|string',
            'options' => 'required|array|min:2', // Au moins 2 choix possibles
            'correct_answer' => 'required|string', // Doit correspondre à l'une des options
            'points' => 'required|integer|min:1',
        ]);

        $question = Question::create([
            'quiz_id' => $quizId,
            'question' => $validated['question'],
            'options' => $validated['options'],
            'correct_answer' => $validated['correct_answer'],
            'points' => $validated['points'],
        ]);

        return response()->json($question, 201);
    }

    /**
     * ACTION CRITIQUE : Traitement des réponses envoyées par l'étudiant
     */
    public function submitQuiz(Request $request, $quizId)
    {
        $user = $request->user();
        $quiz = Quiz::with('questions')->findOrFail($quizId); // Récupère le quiz et le barème

        $validated = $request->validate([
            'answers' => 'present|array', // Dictionnaire {question_id: reponse_choisie}
        ]);

        $answers = $validated['answers'];
        $score = 0;
        $totalPoints = 0;

        // On parcourt chaque question pour calculer les points
        foreach ($quiz->questions as $question) {
            $totalPoints += $question->points;

            // On vérifie si la réponse de l'étudiant est correcte
            if (isset($answers[$question->id]) && $answers[$question->id] === $question->correct_answer) {
                $score += $question->points;
            }
        }

        // Calcul du pourcentage de réussite
        $percentage = $totalPoints > 0 ? round(($score / $totalPoints) * 100) : 0;
        $passed = $percentage >= $quiz->passing_score; // Comparaison avec le seuil fixé

        // On enregistre la tentative dans l'historique
        $attempt = QuizAttempt::create([
            'user_id' => $user->id,
            'quiz_id' => $quiz->id,
            'score' => $score,
            'total_points' => $totalPoints,
            'passed' => $passed,
            'answers' => $answers,
            'completed_at' => now(),
        ]);

        // Si le quiz est réussi (et seulement s'il est réussi) :
        if ($passed) {
            // 1. Marquer définitivement le chapitre comme terminé
            ChapterProgress::updateOrCreate(
                [
                    'user_id' => $user->id,
                    'chapter_id' => $quiz->chapter_id,
                ],
                [
                    'completed' => true,
                    'completed_at' => now(),
                ]
            );

            // 2. Mettre à jour la progression globale du cours de l'étudiant
            $this->updateCourseProgress($user->id, $quiz->chapter->course_id);
        }

        return response()->json([
            'attempt' => $attempt,
            'score' => $score,
            'total_points' => $totalPoints,
            'percentage' => $percentage,
            'passed' => $passed,
            'message' => $passed ? 'Quiz réussi !' : 'Quiz échoué. Réessayez.',
        ]);
    }

    /**
     * Recalcul de progression (identique à celle du ChapterController)
     */
    private function updateCourseProgress($userId, $courseId)
    {
        $totalChapters = Chapter::where('course_id', $courseId)->count();
        $completedChapters = ChapterProgress::whereHas('chapter', function ($query) use ($courseId) {
            $query->where('course_id', $courseId);
        })
            ->where('user_id', $userId)
            ->where('completed', true)
            ->count();

        $percentage = $totalChapters > 0 ? round(($completedChapters / $totalChapters) * 100) : 0;

        Enrollment::where('user_id', $userId)
            ->where('course_id', $courseId)
            ->update([
                'progress_percentage' => $percentage,
                'completed_at' => $percentage >= 100 ? now() : null,
            ]);
    }

    /**
     * Supprimer un quiz existant
     */
    public function destroy(Request $request, $id)
    {
        $quiz = Quiz::findOrFail($id);
        $user = $request->user();

        if (!$user->isAdmin() && $quiz->chapter->course->professor_id !== $user->id) {
            return response()->json(['message' => 'Non autorisé'], 403);
        }

        $quiz->delete();
        return response()->json(['message' => 'Quiz supprimé avec succès']);
    }

    /**
     * Historique complet de toutes les tentatives (Pour surveillance Admin)
     */
    public function allAttempts(Request $request)
    {
        if (!$request->user()->isAdmin()) {
            return response()->json(['message' => 'Non autorisé'], 403);
        }

        $attempts = QuizAttempt::with(['user', 'quiz.chapter.course'])
            ->latest()
            ->get();

        return response()->json($attempts);
    }
}

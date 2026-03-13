<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Chapter;
use App\Models\ChapterProgress;
use App\Models\Course;
use Illuminate\Http\Request;

class ChapterController extends Controller
{
    /**
     * Liste des chapitres appartenant à un cours spécifique
     */
    public function index($courseId)
    {
        // On récupère les chapitres du cours donné
        $chapters = Chapter::where('course_id', $courseId)
            ->with('quiz.questions') // On inclut aussi les quiz et questions
            ->orderBy('order') // On respecte l'ordre défini (Chapitre 1, 2, 3...)
            ->get();

        return response()->json($chapters); // Retour JSON pour le frontend
    }

    /**
     * Ajouter un nouveau chapitre (Leçon) à un cours
     */
    public function store(Request $request, $courseId)
    {
        $course = Course::findOrFail($courseId); // On vérifie que le cours existe
        $user = $request->user();

        // Sécurité : Seul l'admin ou le professeur du cours peut ajouter un chapitre
        if (!$user->isAdmin() && $course->professor_id !== $user->id) {
            return response()->json(['message' => 'Non autorisé'], 403);
        }

        // Validation des données du chapitre
        $validated = $request->validate([
            'title' => 'required|string|max:255', // Titre obligatoire
            'content' => 'required|string', // Contenu texte (HTML ou Markdown)
            'order' => 'nullable|integer', // Numéro d'ordre (facultatif)
            'duration_minutes' => 'nullable|integer', // Durée estimée
            'video_url' => 'nullable|url', // Lien vidéo optionnel (YouTube/Vimeo)
        ]);

        // Création du chapitre avec un ordre automatique si non fourni
        $chapter = Chapter::create([
            'course_id' => $courseId,
            'title' => $validated['title'],
            'content' => $validated['content'],
            'order' => $validated['order'] ?? Chapter::where('course_id', $courseId)->max('order') + 1,
            'duration_minutes' => $validated['duration_minutes'] ?? null,
            'video_url' => $validated['video_url'] ?? null,
        ]);

        return response()->json($chapter, 201); // Succès (201 Created)
    }

    /**
     * Voir les détails d'un chapitre précis
     */
    public function show($courseId, $id)
    {
        // On cherche le chapitre dans le bon cours
        $chapter = Chapter::where('course_id', $courseId)
            ->with('quiz.questions')
            ->findOrFail($id);

        return response()->json($chapter);
    }

    /**
     * Modifier le contenu d'un chapitre
     */
    public function update(Request $request, $courseId, $id)
    {
        $chapter = Chapter::with('course')->where('course_id', $courseId)->findOrFail($id);
        $user = $request->user();

        // Sécurité : Seul le propriétaire ou admin peut modifier
        if (!$user->isAdmin() && $chapter->course->professor_id !== $user->id) {
            return response()->json(['message' => 'Non autorisé'], 403);
        }

        // Validation des champs reçus (sometimes permet de n'envoyer que ce qui change)
        $validated = $request->validate([
            'title' => 'sometimes|string|max:255',
            'content' => 'sometimes|string',
            'order' => 'sometimes|integer',
            'duration_minutes' => 'nullable|integer',
            'video_url' => 'nullable|url',
        ]);

        $chapter->update($validated); // Enregistrement des modifs

        return response()->json($chapter);
    }

    /**
     * Supprimer un chapitre
     */
    public function destroy(Request $request, $courseId, $id)
    {
        $chapter = Chapter::with('course')->where('course_id', $courseId)->findOrFail($id);
        $user = $request->user();

        // Sécurité identique
        if (!$user->isAdmin() && $chapter->course->professor_id !== $user->id) {
            return response()->json(['message' => 'Non autorisé'], 403);
        }

        $chapter->delete(); // Suppression

        return response()->json(['message' => 'Chapitre supprimé avec succès']);
    }

    /**
     * Progression de l'étudiant : Marquer une leçon comme "Lue / Terminée"
     */
    public function markAsCompleted(Request $request, $courseId, $id)
    {
        $user = $request->user();
        $chapter = Chapter::where('course_id', $courseId)->findOrFail($id);

        // On enregistre ou on met à jour la progression pour ce chapitre spécifique
        $progress = ChapterProgress::updateOrCreate(
            [
                'user_id' => $user->id,
                'chapter_id' => $chapter->id,
            ],
            [
                'completed' => true,
                'completed_at' => now(), // Date et heure actuelle
            ]
        );

        // APRÈS avoir fini un chapitre, on recalcule le % de progression du cours entier
        $this->updateCourseProgress($user->id, $courseId);

        return response()->json([
            'message' => 'Chapitre marqué comme complété',
            'progress' => $progress,
        ]);
    }

    /**
     * MÉTHODE INTERNE : Calcule le pourcentage (X / Y * 100) pour un cours
     */
    private function updateCourseProgress($userId, $courseId)
    {
        // 1. Compter le nombre total de chapitres du cours
        $totalChapters = Chapter::where('course_id', $courseId)->count();

        // 2. Compter combien l'utilisateur en a fini
        $completedChapters = ChapterProgress::whereHas('chapter', function ($query) use ($courseId) {
            $query->where('course_id', $courseId);
        })
            ->where('user_id', $userId)
            ->where('completed', true)
            ->count();

        // 3. Calcul du pourcentage (règle de trois)
        $percentage = $totalChapters > 0 ? round(($completedChapters / $totalChapters) * 100) : 0;

        // 4. On met à jour la table Enrollment de l'étudiant
        \App\Models\Enrollment::where('user_id', $userId)
            ->where('course_id', $courseId)
            ->update([
                'progress_percentage' => $percentage,
                'completed_at' => $percentage >= 100 ? now() : null, // Si 100% ou plus, on met la date de fin
            ]);
    }
}

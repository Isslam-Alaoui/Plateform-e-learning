<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Course;
use App\Models\Enrollment;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class CourseController extends Controller
{
    /**
     * Liste tous les cours disponibles (Filtre par rôle)
     */
    public function index(Request $request)
    {
        $user = $request->user(); // Récupère l'utilisateur qui fait la requête

        // On prépare la requête avec les relations (Professeur et Chapitres) pour éviter le problème N+1
        $query = Course::with(['professor', 'chapters']);

        // Filtrage selon le rôle :
        if ($user->isStudent()) {
            // Un étudiant ne voit que les cours publiés et approuvés par l'admin
            $query->published()->where('is_approved', true);
        } elseif ($user->isProfessor()) {
            // Un professeur ne voit que ses propres cours
            $query->where('professor_id', $user->id);
        }
        // L'admin voit TOUT par défaut

        $courses = $query->latest()->get(); // On récupère les résultats du plus récent au plus ancien

        return response()->json($courses); // Retour au format JSON
    }

    /**
     * Création d'un nouveau cours (Professeur ou Admin)
     */
    public function store(Request $request)
    {
        $user = $request->user();

        // Sécurité : Seuls les profs et admins peuvent créer du contenu
        if (!$user->isProfessor() && !$user->isAdmin()) {
            return response()->json(['message' => 'Non autorisé'], 403);
        }

        // Validation stricte des données du formulaire
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'required|string',
            'level' => 'required|in:beginner,intermediate,advanced', // Débutant, Intermédiaire, Avancé
            'duration_hours' => 'nullable|integer', // Optionnel
            'thumbnail' => 'nullable|string', // URL de l'image de couverture
            'status' => 'sometimes|in:draft,published', // Brouillon ou Publié
        ]);

        // Création de l'entrée en base de données
        $course = Course::create([
            'professor_id' => $request->professor_id ?? $user->id, // L'admin peut créer un cours pour un autre prof
            'title' => $validated['title'],
            'description' => $validated['description'],
            'level' => $validated['level'],
            'duration_hours' => $validated['duration_hours'] ?? null,
            'thumbnail' => $validated['thumbnail'] ?? null,
            'status' => $validated['status'] ?? 'draft',
            'is_approved' => $user->isAdmin(), // Un cours créé par l'admin est approuvé d'office
        ]);

        return response()->json($course, 201);
    }

    /**
     * Afficher les détails complets d'un cours (avec chapitres et quiz)
     */
    public function show(Request $request, $id)
    {
        $user = $request->user();

        // Récupération du cours avec toute sa hiérarchie : Chapitres -> Quiz -> Questions
        $course = Course::with([
            'professor',
            'chapters.quiz' => function ($query) use ($user) {
                // Si c'est un étudiant, on masque les quiz non approuvés
                if ($user->isStudent()) {
                    $query->where('is_approved', true);
                }
            },
            'chapters.quiz.questions'
        ])->findOrFail($id); // fail() renvoie une 404 si l'ID n'existe pas

        return response()->json($course);
    }

    /**
     * Modifier un cours existant
     */
    public function update(Request $request, $id)
    {
        $course = Course::findOrFail($id);
        $user = $request->user();

        // Sécurité : Seul l'admin ou le prof propriétaire peut modifier le cours
        if (!$user->isAdmin() && $course->professor_id !== $user->id) {
            return response()->json(['message' => 'Non autorisé'], 403);
        }

        // Validation des champs modifiables
        $validated = $request->validate([
            'title' => 'sometimes|string|max:255',
            'description' => 'sometimes|string',
            'level' => 'sometimes|in:beginner,intermediate,advanced',
            'duration_hours' => 'nullable|integer',
            'thumbnail' => 'nullable|string',
            'status' => 'sometimes|in:draft,published',
        ]);

        $course->update($validated); // Mise à jour en base

        return response()->json($course);
    }

    /**
     * Supprimer un cours (Action irréversible)
     */
    public function destroy(Request $request, $id)
    {
        $course = Course::findOrFail($id);
        $user = $request->user();

        // Sécurité : Seul l'admin ou le propriétaire peut supprimer
        if (!$user->isAdmin() && $course->professor_id !== $user->id) {
            return response()->json(['message' => 'Non autorisé'], 403);
        }

        $course->delete(); // Suppression de la base de données

        return response()->json(['message' => 'Cours supprimé avec succès']);
    }

    /**
     * Inscription d'un étudiant à un cours
     */
    public function enroll(Request $request, $id)
    {
        $user = $request->user();
        $course = Course::findOrFail($id);

        // On vérifie si l'étudiant n'est pas déjà inscrit (pour éviter les doublons)
        $existing = Enrollment::where('user_id', $user->id)
            ->where('course_id', $course->id)
            ->first();

        if ($existing) {
            return response()->json(['message' => 'Déjà inscrit à ce cours'], 400);
        }

        // Création de l'inscription (Enrollment)
        $enrollment = Enrollment::create([
            'user_id' => $user->id,
            'course_id' => $course->id,
            // La progression est initialisée à 0% par défaut via la migration
        ]);

        return response()->json([
            'message' => 'Inscription réussie',
            'enrollment' => $enrollment,
        ], 201);
    }

    /**
     * Liste des cours suivis par l'utilisateur connecté (Étudiant)
     */
    public function myEnrolledCourses(Request $request)
    {
        $user = $request->user();

        // Récupère les inscriptions avec les relations pour l'affichage au frontend
        $enrollments = Enrollment::where('user_id', $user->id)
            ->with('course.professor', 'course.chapters')
            ->latest()
            ->get();

        return response()->json($enrollments);
    }

    /**
     * Approbation d'un cours par l'Admin (Rend le cours visible)
     */
    public function approve(Request $request, $id)
    {
        // Seul l'admin a ce pouvoir
        if (!$request->user()->isAdmin()) {
            return response()->json(['message' => 'Non autorisé'], 403);
        }

        $course = Course::findOrFail($id);
        $course->update([
            'is_approved' => $request->approve ?? true // Défaut à true si non spécifié
        ]);

        return response()->json([
            'message' => $course->is_approved ? 'Cours approuvé' : 'Approbation retirée',
            'course' => $course
        ]);
    }

    /**
     * Liste des cours qui attendent d'être validés (Espace Admin)
     */
    public function pendingApproval(Request $request)
    {
        if (!$request->user()->isAdmin()) {
            return response()->json(['message' => 'Non autorisé'], 403);
        }

        // On cherche les cours où is_approved est false
        $courses = Course::with('professor')
            ->where('is_approved', false)
            ->latest()
            ->get();

        return response()->json($courses);
    }

    /**
     * Désinscription d'un étudiant à un cours (Action de l'étudiant)
     */
    public function unenroll(Request $request, $id)
    {
        $user = $request->user();

        // On cherche l'inscription
        $enrollment = Enrollment::where('user_id', $user->id)
            ->where('course_id', $id)
            ->first();

        if (!$enrollment) {
            return response()->json(['message' => 'Vous n\'êtes pas inscrit à ce cours'], 404);
        }

        // Suppression de l'inscription
        $enrollment->delete();

        return response()->json(['message' => 'Désinscription réussie']);
    }
}

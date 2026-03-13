<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CourseController;
use App\Http\Controllers\Api\ChapterController;
use App\Http\Controllers\Api\QuizController;
use App\Http\Controllers\Api\ProgressController;
use App\Http\Controllers\Api\CertificateController;
use App\Http\Controllers\Api\UserController;

/*
|--------------------------------------------------------------------------
| Routes API
|--------------------------------------------------------------------------
*/

// Routes publiques (accessibles sans être connecté)
Route::post('/register', [AuthController::class, 'register']); // Inscription d'un nouvel utilisateur
Route::post('/login', [AuthController::class, 'login']);       // Connexion d'un utilisateur existant

// Vérification de certificat (public) - Permet à n'importe qui de vérifier l'authenticité d'un diplôme
Route::get('/certificates/verify/{certificateNumber}', [CertificateController::class, 'verify']);

// Routes protégées par authentification (nécessite un jeton Sanctum valide)
Route::middleware('auth:sanctum')->group(function () {

    // Authentification & Profil
    Route::post('/logout', [AuthController::class, 'logout']);          // Déconnexion de l'utilisateur
    Route::get('/me', [AuthController::class, 'me']);                   // Récupérer les infos de l'utilisateur connecté
    Route::put('/update-profile', [AuthController::class, 'updateProfile']); // Modifier le nom, email ou mot de passe

    // Gestion des utilisateurs (Généralement réservé à l'Admin)
    Route::prefix('users')->group(function () {
        Route::get('/', [UserController::class, 'index']);             // Liste de tous les utilisateurs
        Route::post('/', [UserController::class, 'store']);            // Créer un nouvel utilisateur manuellement
        Route::put('/{id}', [UserController::class, 'update']);        // Modifier un utilisateur par son ID
        Route::delete('/{id}', [UserController::class, 'destroy']);    // Supprimer un utilisateur par son ID
    });

    // Gestion des Cours
    Route::prefix('courses')->group(function () {
        Route::get('/', [CourseController::class, 'index']);           // Liste tous les cours approuvés par défaut
        Route::post('/', [CourseController::class, 'store']);          // Créer un nouveau cours (Professeur/Admin)
        Route::get('/my-enrolled', [CourseController::class, 'myEnrolledCourses']); // Liste des cours auxquels l'étudiant est inscrit
        Route::get('/pending', [CourseController::class, 'pendingApproval']); // Liste des cours en attente de validation (Admin)
        Route::post('/{id}/approve', [CourseController::class, 'approve']); // Approuver un cours (Admin)
        Route::get('/{id}', [CourseController::class, 'show']);        // Détails d'un cours spécifique
        Route::put('/{id}', [CourseController::class, 'update']);      // Modifier un cours existant
        Route::delete('/{id}', [CourseController::class, 'destroy']);  // Supprimer un cours
        Route::post('/{id}/enroll', [CourseController::class, 'enroll']); // Inscrire l'utilisateur connecté à un cours
        Route::delete('/{id}/unenroll', [CourseController::class, 'unenroll']); // Désinscrire l'utilisateur connecté d'un cours
    });

    // Gestion des Chapitres (Liés à un cours spécifique via {courseId})
    Route::prefix('courses/{courseId}/chapters')->group(function () {
        Route::get('/', [ChapterController::class, 'index']);          // Liste des chapitres d'un cours
        Route::post('/', [ChapterController::class, 'store']);         // Ajouter un chapitre à un cours
        Route::get('/{id}', [ChapterController::class, 'show']);       // Détails d'un chapitre
        Route::put('/{id}', [ChapterController::class, 'update']);     // Modifier un chapitre
        Route::delete('/{id}', [ChapterController::class, 'destroy']); // Supprimer un chapitre
        Route::post('/{id}/complete', [ChapterController::class, 'markAsCompleted']); // Marquer un chapitre comme terminé par l'étudiant
    });

    // Gestion des Quiz & Tentatives
    Route::prefix('quizzes')->group(function () {
        Route::get('/', [QuizController::class, 'index']);             // Liste tous les quiz
        Route::get('/pending', [QuizController::class, 'pendingApproval']); // Quiz en attente d'approbation (Admin)
        Route::get('/all-attempts', [QuizController::class, 'allAttempts']); // Historique de toutes les tentatives (Admin)
        Route::post('/{id}/approve', [QuizController::class, 'approve']); // Approuver un quiz (Admin)
        Route::get('/{id}', [QuizController::class, 'show']);          // Détails d'un quiz
        Route::put('/{id}', [QuizController::class, 'update']);        // Modifier un quiz
        Route::delete('/{id}', [QuizController::class, 'destroy']);    // Supprimer un quiz
        Route::post('/{id}/submit', [QuizController::class, 'submitQuiz']); // Soumettre les réponses à un quiz pour correction
        Route::get('/{id}/attempts', [QuizController::class, 'myAttempts']); // Voir mes propres tentatives sur un quiz spécifique
    });

    // Routes rapides pour la création simplifiée
    Route::prefix('chapters/{chapterId}/quiz')->group(function () {
        Route::post('/', [QuizController::class, 'store']);            // Créer un quiz pour un chapitre précis
    });

    Route::prefix('quizzes/{quizId}/questions')->group(function () {
        Route::post('/', [QuizController::class, 'addQuestion']);    // Ajouter une question à un quiz existant
    });

    // Suivi de la Progression & Statistiques
    Route::prefix('progress')->group(function () {
        Route::get('/my-progress', [ProgressController::class, 'myProgress']); // Progression globale de l'étudiant connecté
        Route::get('/course/{courseId}', [ProgressController::class, 'getCourseProgress']); // Détail de progression sur un cours
        Route::get('/course/{courseId}/students', [ProgressController::class, 'getCourseStudentsProgress']); // Progression des étudiants (Prof)
        Route::get('/global', [ProgressController::class, 'getGlobalProgress']); // Vue d'ensemble pour l'Admin
        Route::get('/stats', [ProgressController::class, 'globalStats']); // Statistiques chiffrées de la plateforme
    });

    // Gestion des Certificats (Diplômes)
    Route::prefix('certificates')->group(function () {
        Route::get('/', [CertificateController::class, 'index']);      // Liste tous les certificats (Admin)
        Route::post('/generate/{courseId}', [CertificateController::class, 'generate']); // Générer un certificat après succès au quiz
        Route::get('/course/{courseId}', [CertificateController::class, 'courseCertificates']); // Certificats délivrés pour un cours
        Route::get('/my-certificates', [CertificateController::class, 'myCertificates']); // Mes propres certificats obtenus
        Route::get('/{id}/download', [CertificateController::class, 'download']); // Télécharger le certificat au format PDF/Image
    });
});

<?php

// MODÈLE UTILISATEUR : Représente les membres de la plateforme (Étudiants, Profs, Admins)
// Ce fichier définit les données, les permissions et les liens avec les autres modules.

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    /**
     * Les attributs que l'on peut remplir via un formulaire (Protection Mass-Assignment)
     */
    protected $fillable = [
        'name',
        'email',
        'password',
        'role', // 'admin', 'professor', ou 'student'
        'avatar',
    ];

    /**
     * Les attributs masqués lors de l'envoi vers le frontend (Sécurité)
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * Conversion automatique des types de données (Casting)
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed', // Le mot de passe est crypté en permanence
        ];
    }

    /*
    |--------------------------------------------------------------------------
    | RELATIONS : Liens entre l'utilisateur et le reste du système
    |--------------------------------------------------------------------------
    */

    /**
     * Lien avec les cours créés (Si l'utilisateur est un Professeur)
     */
    public function coursesAsProfessor()
    {
        return $this->hasMany(Course::class, 'professor_id');
    }

    /**
     * Liste brute des inscriptions aux cours
     */
    public function enrollments()
    {
        return $this->hasMany(Enrollment::class);
    }

    /**
     * Lien direct avec les cours suivis (Pivot table : enrollments)
     * On récupère aussi les données de progression stockées dans la table intermédiaire.
     */
    public function enrolledCourses()
    {
        return $this->belongsToMany(Course::class, 'enrollments')
            ->withPivot('enrolled_at', 'completed_at', 'progress_percentage')
            ->withTimestamps();
    }

    /**
     * Suivi individuel des leçons terminées
     */
    public function chapterProgress()
    {
        return $this->hasMany(ChapterProgress::class);
    }

    /**
     * Historique des tentatives aux quiz
     */
    public function quizAttempts()
    {
        return $this->hasMany(QuizAttempt::class);
    }

    /**
     * Diplômes / Certificats de réussite obtenus
     */
    public function certificates()
    {
        return $this->hasMany(Certificate::class);
    }

    /*
    |--------------------------------------------------------------------------
    | LOGIQUE DE RÔLES : Helpers pour tester les permissions rapidement
    |--------------------------------------------------------------------------
    */

    public function isAdmin(): bool
    {
        return $this->role === 'admin';
    }

    public function isProfessor(): bool
    {
        return $this->role === 'professor';
    }

    public function isStudent(): bool
    {
        return $this->role === 'student';
    }
}
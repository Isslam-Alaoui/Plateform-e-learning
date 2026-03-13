<?php

// MODÈLE INSCRIPTION (ENROLLMENT) : Lien entre un étudiant et un cours
// Gère la progression globale et la date de fin de formation.

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Enrollment extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'course_id',
        'enrolled_at', // Date d'inscription
        'completed_at', // Date de réussite finale (100% de progression)
        'progress_percentage', // Calculé automatiquement (0 à 100)
    ];

    protected $casts = [
        'enrolled_at' => 'datetime',
        'completed_at' => 'datetime',
        'progress_percentage' => 'integer',
    ];

    /*
    |--------------------------------------------------------------------------
    | RELATIONS
    |--------------------------------------------------------------------------
    */

    /**
     * L'étudiant inscrit
     */
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Le cours suivi
     */
    public function course()
    {
        return $this->belongsTo(Course::class);
    }

    /*
    |--------------------------------------------------------------------------
    | MÉTHODES LOGIQUES
    |--------------------------------------------------------------------------
    */

    /**
     * Helper pour savoir si le cours est totalement terminé
     */
    public function isCompleted()
    {
        return !is_null($this->completed_at);
    }
}

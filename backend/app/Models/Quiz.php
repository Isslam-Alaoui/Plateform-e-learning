<?php

// MODÈLE QUIZ : Évaluation des connaissances à la fin d'un chapitre
// Définit le score de passage, la limite de temps et l'état de validation.

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Quiz extends Model
{
    use HasFactory;

    protected $fillable = [
        'chapter_id',
        'title',
        'description',
        'passing_score', // Score minimum pour valider (ex: 70 pour 70%)
        'time_limit_minutes', // Durée allouée pour le test
        'is_approved', // Validation obligatoire par l'admin
    ];

    protected $casts = [
        'passing_score' => 'integer',
        'time_limit_minutes' => 'integer',
        'is_approved' => 'boolean',
    ];

    /*
    |--------------------------------------------------------------------------
    | RELATIONS
    |--------------------------------------------------------------------------
    */

    /**
     * Leçon à laquelle ce quiz est rattaché
     */
    public function chapter()
    {
        return $this->belongsTo(Chapter::class);
    }

    /**
     * Liste des questions du quiz
     */
    public function questions()
    {
        return $this->hasMany(Question::class);
    }

    /**
     * Historique des tentatives de tous les élèves
     */
    public function attempts()
    {
        return $this->hasMany(QuizAttempt::class);
    }

    /*
    |--------------------------------------------------------------------------
    | MÉTHODES LOGIQUES
    |--------------------------------------------------------------------------
    */

    /**
     * Calcule le total maximum de points possible (Somme des points de chaque question)
     */
    public function getTotalPoints()
    {
        return $this->questions()->sum('points');
    }
}

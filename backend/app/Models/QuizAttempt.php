<?php

// MODÈLE TENTATIVE QUIZ : Journal des résultats d'examens
// Stocke les réponses, le score obtenu et l'état de réussite.

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class QuizAttempt extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'quiz_id',
        'score', // Nombre de points obtenus
        'total_points', // Maximum de points possible pour ce quiz
        'passed', // Vrai si le score >= passing_score du quiz
        'answers', // Tableau JSON des réponses envoyées : {question_id: choix}
        'started_at', // Début du chrono
        'completed_at', // Fin du chrono
    ];

    protected $casts = [
        'score' => 'integer',
        'total_points' => 'integer',
        'passed' => 'boolean',
        'answers' => 'array',
        'started_at' => 'datetime',
        'completed_at' => 'datetime',
    ];

    /*
    |--------------------------------------------------------------------------
    | RELATIONS
    |--------------------------------------------------------------------------
    */

    /**
     * L'étudiant qui a passé le test
     */
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Le quiz passé
     */
    public function quiz()
    {
        return $this->belongsTo(Quiz::class);
    }

    /*
    |--------------------------------------------------------------------------
    | CALCULS
    |--------------------------------------------------------------------------
    */

    /**
     * Transforme le score brut en pourcentage de réussite (ex: 85%)
     */
    public function getPercentage()
    {
        if ($this->total_points == 0)
            return 0;
        return round(($this->score / $this->total_points) * 100);
    }
}

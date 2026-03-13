<?php

// MODÈLE QUESTION : Élément individuel d'un Quiz (QCM)
// Contient l'énoncé, les options de réponse et la solution correcte.

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Question extends Model
{
    use HasFactory;

    protected $fillable = [
        'quiz_id',
        'question', // L'énoncé de la question
        'options', // Tableau JSON des choix possibles
        'correct_answer', // La chaîne exacte correspondant à la bonne réponse
        'points', // Poids de la question dans le score total
    ];

    protected $casts = [
        'options' => 'array', // Conversion automatique de JSON vers Array PHP
        'points' => 'integer',
    ];

    /**
     * Quiz parent
     */
    public function quiz()
    {
        return $this->belongsTo(Quiz::class);
    }
}

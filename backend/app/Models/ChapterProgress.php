<?php

// MODÈLE PROGRESSION CHAPITRE : Traceur de lecture pour chaque leçon
// Indique si un élève a consulté et validé un chapitre spécifique.

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ChapterProgress extends Model
{
    use HasFactory;

    // Nom explicite de la table
    protected $table = 'chapter_progress';

    protected $fillable = [
        'user_id',
        'chapter_id',
        'completed', // Boélean : Vrai si la leçon est terminée
        'completed_at', // Date et heure de validation
    ];

    protected $casts = [
        'completed' => 'boolean',
        'completed_at' => 'datetime',
    ];

    /*
    |--------------------------------------------------------------------------
    | RELATIONS
    |--------------------------------------------------------------------------
    */

    /**
     * L'étudiant concerné
     */
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    /**
     * La leçon concernée
     */
    public function chapter()
    {
        return $this->belongsTo(Chapter::class);
    }
}

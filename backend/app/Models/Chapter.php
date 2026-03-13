<?php

// MODÈLE CHAPITRE : Représente une leçon individuelle au sein d'un cours
// Peut contenir du contenu texte, une vidéo et être suivi d'un quiz.

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Chapter extends Model
{
    use HasFactory;

    protected $fillable = [
        'course_id',
        'title',
        'content', // Texte explicatif ou code
        'order', // Position dans le cours (1, 2, 3...)
        'duration_minutes', // Temps de lecture estimé
        'video_url', // Lien vers une ressource externe (YouTube...)
    ];

    protected $casts = [
        'order' => 'integer',
        'duration_minutes' => 'integer',
    ];

    /*
    |--------------------------------------------------------------------------
    | RELATIONS
    |--------------------------------------------------------------------------
    */

    /**
     * Le cours de rattachement
     */
    public function course()
    {
        return $this->belongsTo(Course::class);
    }

    /**
     * Quiz de validation associé à la fin de cette leçon
     */
    public function quiz()
    {
        return $this->hasOne(Quiz::class);
    }

    /**
     * Progression des différents élèves sur cette leçon précise
     */
    public function progress()
    {
        return $this->hasMany(ChapterProgress::class);
    }

    /**
     * MÉTHODE HELPER : Vérifier si un élève a déjà lu ce chapitre
     */
    public function isCompletedBy($userId)
    {
        return $this->progress()
            ->where('user_id', $userId)
            ->where('completed', true)
            ->exists(); // Renvoie true ou false
    }
}

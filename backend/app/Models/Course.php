<?php

// MODÈLE COURS : Pilier central du catalogue d'apprentissage
// Contient la description, le niveau et les liens vers les leçons (chapitres).

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Course extends Model
{
    use HasFactory;

    /**
     * Champs modifiables via l'API
     */
    protected $fillable = [
        'professor_id',
        'title',
        'description',
        'thumbnail', // Image de couverture (optionnel)
        'level', // 'beginner', 'intermediate', 'advanced'
        'status', // 'draft' ou 'published'
        'duration_hours',
        'is_approved', // Nécessite la validation d'un Admin
    ];

    protected $casts = [
        'duration_hours' => 'integer',
        'is_approved' => 'boolean',
    ];

    /*
    |--------------------------------------------------------------------------
    | RELATIONS
    |--------------------------------------------------------------------------
    */

    /**
     * Professeur propriétaire du cours
     */
    public function professor()
    {
        return $this->belongsTo(User::class, 'professor_id');
    }

    /**
     * Liste ordonnée des chapitres / leçons
     */
    public function chapters()
    {
        return $this->hasMany(Chapter::class)->orderBy('order');
    }

    /**
     * Liste des inscriptions à ce cours précis
     */
    public function enrollments()
    {
        return $this->hasMany(Enrollment::class);
    }

    /**
     * Liste des élèves suivant actuellement ce cours
     */
    public function students()
    {
        return $this->belongsToMany(User::class, 'enrollments')
            ->withPivot('enrolled_at', 'completed_at', 'progress_percentage')
            ->withTimestamps();
    }

    /**
     * Historique des certificats générés pour ce cours
     */
    public function certificates()
    {
        return $this->hasMany(Certificate::class);
    }

    /*
    |--------------------------------------------------------------------------
    | SCOPES : Filtres SQL réutilisables (Ex: Course::published()->get())
    |--------------------------------------------------------------------------
    */

    public function scopePublished($query)
    {
        return $query->where('status', 'published');
    }

    public function scopeByProfessor($query, $professorId)
    {
        return $query->where('professor_id', $professorId);
    }
}

<?php

// MODÈLE CERTIFICAT : Preuve de réussite d'une formation
// Contient le numéro unique de diplôme et les infos de délivrance.

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Certificate extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'course_id',
        'certificate_number', // Numéro unique (ex: CERT-5F3A...)
        'issued_at', // Date de délivrance
        'pdf_path', // Chemin vers le fichier généré (si stocké)
    ];

    protected $casts = [
        'issued_at' => 'datetime',
    ];

    /*
    |--------------------------------------------------------------------------
    | RELATIONS
    |--------------------------------------------------------------------------
    */

    /**
     * Récipiendaire du diplôme
     */
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Cours pour lequel le diplôme a été obtenu
     */
    public function course()
    {
        return $this->belongsTo(Course::class);
    }

    /*
    |--------------------------------------------------------------------------
    | LOGIQUE MÉTIER
    |--------------------------------------------------------------------------
    */

    /**
     * Génère un identifiant unique et professionnel pour le certificat
     */
    public static function generateCertificateNumber()
    {
        // Format : CERT - [Identifiant Unique] - [Année Actuelle]
        return 'CERT-' . strtoupper(uniqid()) . '-' . date('Y');
    }
}

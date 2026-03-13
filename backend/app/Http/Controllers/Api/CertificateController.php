<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Certificate;
use App\Models\Enrollment;
use Illuminate\Http\Request;
use Barryvdh\DomPDF\Facade\Pdf;

class CertificateController extends Controller
{
    /**
     * Liste de tous les certificats (Admin uniquement)
     */
    public function index(Request $request)
    {
        $user = $request->user();
        $query = Certificate::with(['user', 'course.professor']);

        if ($user->isProfessor()) {
            $query->whereHas('course', function ($q) use ($user) {
                $q->where('professor_id', $user->id);
            });
        } elseif (!$user->isAdmin()) {
            return response()->json(['message' => 'Non autorisé'], 403);
        }

        $certificates = $query->latest()->get();

        return response()->json($certificates);
    }

    /**
     * Liste des certificats pour un cours spécifique (Professeur du cours ou Admin)
     */
    public function courseCertificates(Request $request, $courseId)
    {
        $user = $request->user();
        $course = \App\Models\Course::findOrFail($courseId);

        if (!$user->isAdmin() && $course->professor_id !== $user->id) {
            return response()->json(['message' => 'Non autorisé'], 403);
        }

        $certificates = Certificate::where('course_id', $courseId)
            ->with('user')
            ->latest()
            ->get();

        return response()->json($certificates);
    }

    /**
     * Générer un certificat pour un cours complété
     */
    public function generate(Request $request, $courseId)
    {
        $user = $request->user();

        $enrollment = Enrollment::where('user_id', $user->id)
            ->where('course_id', $courseId)
            ->with('course')
            ->first();

        if (!$enrollment) {
            return response()->json(['message' => 'Non inscrit à ce cours'], 404);
        }

        if ($enrollment->progress_percentage < 100) {
            return response()->json([
                'message' => 'Vous devez compléter le cours à 100% pour obtenir un certificat'
            ], 400);
        }

        // Vérifier si un certificat existe déjà
        $certificate = Certificate::where('user_id', $user->id)
            ->where('course_id', $courseId)
            ->first();

        if (!$certificate) {
            $certificate = Certificate::create([
                'user_id' => $user->id,
                'course_id' => $courseId,
                'certificate_number' => Certificate::generateCertificateNumber(),
                'issued_at' => now(),
            ]);
        }

        return response()->json([
            'message' => 'Certificat généré avec succès',
            'certificate' => $certificate,
        ]);
    }

    /**
     * Télécharger le certificat en PDF
     */
    public function download($id)
    {
        $certificate = Certificate::with(['user', 'course'])->findOrFail($id);

        $data = [
            'certificate' => $certificate,
            'user' => $certificate->user,
            'course' => $certificate->course,
            'issued_date' => $certificate->issued_at->format('d/m/Y'),
        ];

        $pdf = Pdf::loadView('certificates.template', $data);

        return $pdf->download('certificat-' . $certificate->certificate_number . '.pdf');
    }

    /**
     * Obtenir tous les certificats d'un utilisateur
     */
    public function myCertificates(Request $request)
    {
        $user = $request->user();

        $certificates = Certificate::where('user_id', $user->id)
            ->with('course')
            ->latest()
            ->get();

        return response()->json($certificates);
    }

    /**
     * Vérifier l'authenticité d'un certificat
     */
    public function verify($certificateNumber)
    {
        $certificate = Certificate::where('certificate_number', $certificateNumber)
            ->with(['user', 'course'])
            ->first();

        if (!$certificate) {
            return response()->json([
                'valid' => false,
                'message' => 'Certificat non trouvé',
            ], 404);
        }

        return response()->json([
            'valid' => true,
            'certificate' => $certificate,
            'user' => [
                'name' => $certificate->user->name,
            ],
            'course' => [
                'title' => $certificate->course->title,
            ],
            'issued_at' => $certificate->issued_at,
        ]);
    }
}

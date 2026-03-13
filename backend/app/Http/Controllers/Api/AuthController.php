<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    /**
     * Inscription d'un nouvel utilisateur (Étape par étape)
     */
    public function register(Request $request)
    {
        // On valide les données reçues du formulaire frontend
        $validated = $request->validate([
            'name' => 'required|string|max:255', // Nom obligatoire, texte de 255 caractères max
            'email' => 'required|string|email|max:255|unique:users', // Email obligatoire, format valide, unique en base
            'password' => 'required|string|min:8|confirmed', // MDP obligatoire, min 8 car., doit correspondre au champ confirmation
            'role' => 'sometimes|in:admin,professor,student', // Rôle optionnel, limité aux 3 valeurs autorisées
        ]);

        // Création de l'utilisateur dans la base de données
        $user = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => Hash::make($validated['password']), // On hache (sécurise) le mot de passe avant stockage
            'role' => $validated['role'] ?? 'student', // Rôle par défaut : étudiant s'il n'est pas précisé
        ]);

        // On connecte automatiquement l'utilisateur qui vient de s'inscrire
        auth()->login($user);

        // On régénère l'ID de session pour éviter les attaques par fixation de session
        $request->session()->regenerate();

        // On renvoie l'utilisateur et un message de succès au format JSON
        return response()->json([
            'user' => $user,
            'message' => 'Inscription réussie',
        ], 201); // Code 201 = Ressource créée
    }

    /**
     * Connexion utilisateur
     */
    public function login(Request $request)
    {
        // Validation basique des champs email et mot de passe
        $credentials = $request->validate([
            'email' => 'required|email',
            'password' => 'required',
        ]);

        // On tente de connecter l'utilisateur avec les identifiants fournis
        if (!auth()->attempt($credentials)) {
            // Si ça échoue, on renvoie une erreur de validation
            throw ValidationException::withMessages([
                'email' => ['Les identifiants sont incorrects.'],
            ]);
        }

        // Si succès, on régénère la session
        $request->session()->regenerate();

        // On renvoie les données de l'utilisateur connecté
        return response()->json([
            'user' => auth()->user(),
            'message' => 'Connexion réussie',
        ]);
    }

    /**
     * Déconnexion sécurisée
     */
    public function logout(Request $request)
    {
        // On déconnecte l'utilisateur du système d'authentification
        auth()->guard('web')->logout();

        // On détruit la session actuelle
        $request->session()->invalidate();

        // On régénère le jeton CSRF pour les prochaines requêtes
        $request->session()->regenerateToken();

        return response()->json([
            'message' => 'Déconnexion réussie',
        ]);
    }

    /**
     * Récupérer l'utilisateur actuel (Profil rapide)
     */
    public function me(Request $request)
    {
        // On renvoie simplement les informations de l'utilisateur associé à la requête authentifiée
        return response()->json($request->user());
    }

    /**
     * Mettre à jour le profil (Nom, Email, MDP)
     */
    public function updateProfile(Request $request)
    {
        $user = $request->user(); // Récupère l'utilisateur connecté

        // Validation des données de mise à jour
        $validated = $request->validate([
            'name' => 'sometimes|string|max:255', // Optionnel
            'email' => 'sometimes|string|email|max:255|unique:users,email,' . $user->id, // Unique sauf pour l'utilisateur actuel
            'password' => 'sometimes|nullable|string|min:8|confirmed', // Optionnel, hashé seulement s'il est rempli
        ]);

        // Préparation des données à modifier
        $updateData = [
            'name' => $validated['name'] ?? $user->name,
            'email' => $validated['email'] ?? $user->email,
        ];

        // Si un nouveau mot de passe a été saisi, on le hache
        if (!empty($validated['password'])) {
            $updateData['password'] = Hash::make($validated['password']);
        }

        // On enregistre les modifications en base de données
        $user->update($updateData);

        return response()->json([
            'user' => $user,
            'message' => 'Profil mis à jour avec succès',
        ]);
    }
}

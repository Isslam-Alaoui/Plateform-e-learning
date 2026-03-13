// CONTEXTE D'AUTHENTIFICATION : Gère l'état global de la connexion dans toute l'application

import React, { createContext, useState, useContext, useEffect } from 'react';
import { authService } from '../services/api';

// Création du contexte
const AuthContext = createContext(null);

/**
 * LE PROVIDER (Fournisseur)
 * Il enveloppe toute l'application pour que chaque composant puisse savoir qui est connecté.
 */
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null); // Contient l'objet utilisateur ou null
  const [loading, setLoading] = useState(true); // Vrai tant qu'on vérifie la session

  // Au chargement de l'application, on vérifie si l'utilisateur a déjà une session active
  useEffect(() => {
    checkAuth();
  }, []);

  /**
   * Vérifie auprès du serveur si on est connecté
   */
  const checkAuth = async () => {
    try {
      // On demande au backend 'Qui suis-je ?' (/api/me)
      const response = await authService.getCurrentUser();
      setUser(response.data); // Si ça marche, on stocke l'utilisateur
    } catch (error) {
      // Si erreur (session expirée ou vide), on s'assure que l'état est à null
      setUser(null);
      localStorage.removeItem('user');
    }
    setLoading(false); // On a fini de vérifier
  };

  /**
   * ACTION : Connexion
   */
  const login = async (email, password) => {
    try {
      // 1. Étape CRITIQUE Sanctum : On demande le jeton de sécurité CSRF
      // Sans ça, le serveur refusera le login pour des raisons de sécurité.
      await authService.getCsrfToken();

      // 2. Envoi des identifiants au serveur
      await authService.login({ email, password });

      // 3. Après login réussi, on récupère les infos fraîches de l'utilisateur
      const userResponse = await authService.getCurrentUser();
      const user = userResponse.data;

      // On stocke dans le state et dans localStorage (pour persistance rapide)
      localStorage.setItem('user', JSON.stringify(user));
      setUser(user);

      return { success: true, user };
    } catch (error) {
      console.error("Erreur login", error);
      return {
        success: false,
        error: error.response?.data?.message || 'Erreur de connexion'
      };
    }
  };

  /**
   * ACTION : Inscription
   */
  const register = async (name, email, password, password_confirmation) => {
    try {
      // 1. Initialiser la sécurité CSRF
      await authService.getCsrfToken();

      // 2. Création du compte
      await authService.register({
        name,
        email,
        password,
        password_confirmation
      });

      // 3. Le serveur Laravel nous connecte AUTOMATIQUEMENT après l'inscription
      const userResponse = await authService.getCurrentUser();
      const user = userResponse.data;

      localStorage.setItem('user', JSON.stringify(user));
      setUser(user);

      return { success: true, user };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || 'Erreur lors de l\'inscription'
      };
    }
  };

  /**
   * ACTION : Déconnexion
   */
  const logout = async () => {
    try {
      // On prévient le serveur pour qu'il détruise la session
      await authService.logout();
    } catch (error) {
      console.error('Erreur lors de la déconnexion:', error);
    } finally {
      // Quoi qu'il arrive, on nettoie tout côté client
      localStorage.removeItem('user');
      setUser(null);
      window.location.href = '/login'; // Retour à la case départ
    }
  };

  // Fonctions utilitaires pour tester les rôles n'importe où
  const isAdmin = () => user?.role === 'admin';
  const isProfessor = () => user?.role === 'professor';
  const isStudent = () => user?.role === 'student';

  // Toutes ces valeurs et fonctions seront accessibles via useAuth()
  const value = {
    user,
    loading,
    login,
    register,
    logout,
    isAdmin,
    isProfessor,
    isStudent,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

/**
 * LE HOOK : useAuth
 * Permet d'utiliser facilement le contexte dans les composants React.
 * Exemple : const { user, logout } = useAuth();
 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth doit être utilisé dans un AuthProvider');
  }
  return context;
};

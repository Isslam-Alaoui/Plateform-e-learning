// BARRE DE NAVIGATION (NAVBAR) : Pivot de la navigation role-based
// Ce composant affiche dynamiquement les liens en fonction du rôle de l'utilisateur (Student, Prof, Admin).

import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  // Récupération de l'état utilisateur et des helpers de rôle depuis le contexte d'auth
  const { user, logout, isAdmin, isProfessor, isStudent } = useAuth();
  const navigate = useNavigate();

  /**
   * DÉCONNEXION DE L'UTILISATEUR
   */
  const handleLogout = async () => {
    await logout();
    navigate('/login'); // Redirection vers la page de login après déconnexion
  };

  return (
    <nav className="sticky top-0 z-50 transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16 relative">
          <div className="flex items-center">
            {/* Logo de la plateforme */}
            <Link to="/" className="flex items-center group">
              <span className="text-xl font-black text-primary-600 transition-all group-hover:scale-105 whitespace-nowrap">📚 E-Learning</span>
            </Link>
          </div>

          {/* Menu de navigation principal (uniquement si l’utilisateur est connecté) */}
          {user && (
            <div className="hidden lg:flex items-center justify-center absolute left-1/2 -translate-x-1/2 h-full">
              <div className="flex items-baseline space-x-1">
                <Link
                  to="/dashboard"
                  className="text-gray-700 hover:text-primary-600 px-3 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all hover:bg-white/50"
                >
                  Dashboard
                </Link>

                {/* Liens spécifiques aux Étudiants */}
                {isStudent() && (
                  <>
                    <Link
                      to="/courses"
                      className="text-gray-700 hover:text-primary-600 px-3 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all hover:bg-white/50"
                    >
                      Catalogue
                    </Link>
                    <Link
                      to="/my-courses"
                      className="text-gray-700 hover:text-primary-600 px-3 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all hover:bg-white/50"
                    >
                      Mes Cours
                    </Link>
                    <Link
                      to="/my-certificates"
                      className="text-gray-700 hover:text-primary-600 px-3 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all hover:bg-white/50 whitespace-nowrap"
                    >
                      Certificats
                    </Link>
                  </>
                )}

                {/* Liens spécifiques aux Professeurs et Administrateurs */}
                {(isAdmin() || isProfessor()) && (
                  <>
                    <Link
                      to="/manage-courses"
                      className="text-gray-700 hover:text-primary-600 px-3 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all hover:bg-white/50 whitespace-nowrap"
                    >
                      Gestion Cours
                    </Link>
                    <Link
                      to="/manage-certificates"
                      className="text-gray-700 hover:text-primary-600 px-3 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all hover:bg-white/50"
                    >
                      Certifications
                    </Link>
                  </>
                )}

                {/* Lien exclusif aux Administrateurs */}
                {isAdmin() && (
                  <Link
                    to="/admin/users"
                    className="text-gray-700 hover:text-primary-600 px-3 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all hover:bg-white/50 whitespace-nowrap"
                  >
                    Utilisateurs
                  </Link>
                )}
              </div>
            </div>
          )}

          <div className="flex items-center">
            {user ? (
              /* Bloc Utilisateur Connecté (Profil + Déconnexion) */
              <div className="flex items-center space-x-6">
                <Link to="/profile" className="flex items-center space-x-3 hover:bg-white/50 p-1.5 rounded-2xl transition-all group border border-transparent hover:border-white/20">
                  <div className="text-right hidden sm:block">
                    <p className="text-gray-900 font-bold text-[11px] uppercase tracking-tight group-hover:text-primary-600 transition-colors leading-none">{user.name}</p>
                    <p className="text-[9px] text-primary-500 capitalize">{user.role}</p>
                  </div>
                  <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center text-primary-600 font-bold border-2 border-transparent group-hover:border-primary-500 transition shadow-sm">
                    {user.name.charAt(0)}
                  </div>
                </Link>
                <button
                  onClick={handleLogout}
                  className="bg-primary-600 hover:bg-primary-700 text-white px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shadow-lg shadow-primary-200 active:scale-95 whitespace-nowrap"
                >
                  Déconnexion
                </button>
              </div>
            ) : (
              /* Bloc Visiteur (Connexion / Inscription) */
              <div className="flex items-center space-x-2">
                <Link
                  to="/login"
                  className="text-primary-600 hover:text-primary-700 px-4 py-2 rounded-md text-sm font-medium transition"
                >
                  Connexion
                </Link>
                <Link
                  to="/register"
                  className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-md text-sm font-medium transition"
                >
                  Inscription
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

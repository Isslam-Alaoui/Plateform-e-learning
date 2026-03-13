// TABLEAU DE BORD (DASHBOARD) : La page centrale qui s'adapte selon le rôle de l'utilisateur

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { courseService, progressService } from '../services/api';

const Dashboard = () => {
  // On récupère les infos de l'utilisateur et ses droits
  const { user, isStudent, isProfessor, isAdmin } = useAuth();

  // États pour stocker les statistiques et gérer l'affichage
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  // Au chargement de la page, on va chercher les données spécifiques au rôle
  useEffect(() => {
    loadDashboardData();
  }, []);

  /**
   * RÉCUPÉRATION DES DONNÉES
   * Le contenu chargé dépend entièrement du rôle (Étudiant, Prof ou Admin)
   */
  const loadDashboardData = async () => {
    try {
      if (isAdmin()) {
        // L'Admin voit les stats globales de toute la plateforme
        const response = await progressService.getGlobalStats();
        setStats(response.data);
      } else if (isStudent()) {
        // L'Étudiant récupère ses inscriptions et sa progression perso
        const [enrolledRes, progressRes] = await Promise.all([
          courseService.getMyEnrolled(),
          progressService.getMyProgress(),
        ]);
        setStats({
          enrolledCourses: enrolledRes.data,
          myProgress: progressRes.data,
        });
      } else if (isProfessor()) {
        // Le Professeur voit la liste des cours qu'il a créés
        const response = await courseService.getAll();
        setStats({
          myCourses: response.data,
        });
      }
    } catch (error) {
      console.error('Erreur lors du chargement des données du dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  // Écran d'attente pendant le chargement des données API
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Chargement de votre espace...</p>
        </div>
      </div>
    );
  }

  // --- 1. VUE ÉTUDIANT ---
  if (isStudent()) {
    // On sépare les cours terminés de ceux en cours pour un affichage clair
    const completedCourses = stats?.myProgress?.filter(p => p.completed_at) || [];
    const inProgressCourses = stats?.myProgress?.filter(p => !p.completed_at) || [];

    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Bienvenue, {user?.name}! 👋</h1>
            <p className="mt-2 text-gray-600">Continuez votre parcours d'apprentissage aujourd'hui.</p>
          </div>

          {/* Cartes de statistiques rapides */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Link
              to="/my-courses"
              className="bg-white rounded-xl shadow-md p-6 border-l-4 border-primary-500 hover:shadow-xl transition transform hover:-translate-y-1"
            >
              <div className="flex items-center">
                <div className="flex-shrink-0 bg-primary-100 rounded-lg p-3">
                  <span className="text-2xl">📚</span>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Cours inscrits</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {stats?.enrolledCourses?.length || 0}
                  </p>
                </div>
              </div>
            </Link>

            <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-green-500">
              <div className="flex items-center">
                <div className="flex-shrink-0 bg-green-100 rounded-lg p-3">
                  <span className="text-2xl">✅</span>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Cours complétés</p>
                  <p className="text-2xl font-bold text-gray-900">{completedCourses.length}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-yellow-500">
              <div className="flex items-center">
                <div className="flex-shrink-0 bg-yellow-100 rounded-lg p-3">
                  <span className="text-2xl">⏳</span>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">En cours</p>
                  <p className="text-2xl font-bold text-gray-900">{inProgressCourses.length}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Actions rapides (Boutons colorés) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <Link
              to="/courses"
              className="bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-xl shadow-lg p-6 hover:shadow-xl transition transform hover:-translate-y-1"
            >
              <h3 className="text-xl font-bold mb-2">🔍 Explorer les cours</h3>
              <p className="text-primary-100">Découvrez de nouveaux cours passionnants</p>
            </Link>

            <Link
              to="/my-courses"
              className="bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl shadow-lg p-6 hover:shadow-xl transition transform hover:-translate-y-1"
            >
              <h3 className="text-xl font-bold mb-2">📖 Mes cours</h3>
              <p className="text-blue-100">Reprenez là où vous vous étiez arrêté</p>
            </Link>
          </div>

          {/* Liste des cours avec barres de progression */}
          {inProgressCourses.length > 0 && (
            <div className="bg-white rounded-xl shadow-md p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Reprendre mes cours</h2>
              <div className="space-y-4">
                {inProgressCourses.slice(0, 3).map((progress) => (
                  <div
                    key={progress.course.id}
                    className="border border-gray-200 rounded-lg p-4 hover:border-primary-300 transition"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-semibold text-gray-900">{progress.course.title}</h3>
                      <span className="text-sm text-primary-600 font-medium">
                        {progress.progress_percentage}%
                      </span>
                    </div>
                    {/* Barre de progression visuelle */}
                    <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
                      <div
                        className="bg-primary-600 h-2 rounded-full transition-all"
                        style={{ width: `${progress.progress_percentage}%` }}
                      ></div>
                    </div>
                    <Link
                      to={`/course/${progress.course.id}`}
                      className="text-sm text-primary-600 hover:text-primary-700 font-medium"
                    >
                      Continuer la leçon →
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // --- 2. VUE PROFESSEUR ---
  if (isProfessor()) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Espace Professeur</h1>
            <p className="mt-2 text-gray-600">Gérez vos contenus pédagogiques et suivez la réussite de vos étudiants.</p>
          </div>

          {/* Statistiques Prof */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <Link
              to="/manage-courses"
              className="bg-white rounded-xl shadow-md p-6 border-l-4 border-primary-500 hover:shadow-xl transition transform hover:-translate-y-1"
            >
              <div className="flex items-center">
                <div className="flex-shrink-0 bg-primary-100 rounded-lg p-3">
                  <span className="text-2xl">📚</span>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Mes cours créés</p>
                  <p className="text-3xl font-bold text-gray-900">{stats?.myCourses?.length || 0}</p>
                </div>
              </div>
            </Link>

            <Link
              to="/global-progress"
              className="bg-white rounded-xl shadow-md p-6 border-l-4 border-blue-500 hover:shadow-xl transition transform hover:-translate-y-1"
            >
              <div className="flex items-center">
                <div className="flex-shrink-0 bg-blue-100 rounded-lg p-3">
                  <span className="text-2xl">👥</span>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Suivi des résultats</p>
                  <p className="text-xl font-bold text-gray-900 uppercase tracking-tighter">Consulter les scores</p>
                </div>
              </div>
            </Link>
          </div>

          {/* Menu de gestion rapide */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <Link
              to="/manage-courses"
              className="bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-xl shadow-lg p-6 hover:shadow-xl transition transform hover:-translate-y-1"
            >
              <h3 className="text-xl font-bold mb-2">➕ Gérer mes cours</h3>
              <p className="text-primary-100">Ajouter des chapitres ou créer un nouveau cours</p>
            </Link>

            <Link
              to="/courses"
              className="bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl shadow-lg p-6 hover:shadow-xl transition transform hover:-translate-y-1"
            >
              <h3 className="text-xl font-bold mb-2">📖 Vue catalogue</h3>
              <p className="text-blue-100">Voir comment vos cours apparaissent aux yeux des élèves</p>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // --- 3. VUE ADMINISTRATEUR ---
  if (isAdmin()) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Tableau de Bord</h1>
            <p className="mt-2 text-gray-600">Supervision complète des utilisateurs, cours et certificats.</p>
          </div>

          {/* Grille de statistiques massives (Métrique de toute la base de données) */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8 uppercase text-[10px] font-black tracking-widest text-gray-500">
            {/* Chaque carte Admin renvoie vers la gestion concernée */}
            <Link to="/admin/users" className="bg-white rounded-xl shadow-md p-6 border-l-4 border-primary-600 hover:shadow-xl transition transform hover:-translate-y-1">
              <div className="flex items-center">
                <div className="flex-shrink-0 bg-primary-100 rounded-lg p-3">
                  <span className="text-2xl">👥</span>
                </div>
                <div className="ml-4">
                  <p className="text-xs font-black">Étudiants total</p>
                  <p className="text-2xl font-black text-gray-900 leading-none mt-1">{stats?.total_students || 0}</p>
                </div>
              </div>
            </Link>

            <Link to="/admin/users" className="bg-white rounded-xl shadow-md p-6 border-l-4 border-blue-600 hover:shadow-xl transition transform hover:-translate-y-1">
              <div className="flex items-center">
                <div className="flex-shrink-0 bg-blue-100 rounded-lg p-3">
                  <span className="text-2xl">👨‍🏫</span>
                </div>
                <div className="ml-4">
                  <p className="text-xs font-black">Professeurs</p>
                  <p className="text-2xl font-black text-gray-900 leading-none mt-1">{stats?.total_professors || 0}</p>
                </div>
              </div>
            </Link>

            <Link to="/manage-courses" className="bg-white rounded-xl shadow-md p-6 border-l-4 border-green-600 hover:shadow-xl transition transform hover:-translate-y-1">
              <div className="flex items-center">
                <div className="flex-shrink-0 bg-green-100 rounded-lg p-3">
                  <span className="text-2xl">✅</span>
                </div>
                <div className="ml-4">
                  <p className="text-xs font-black">Cours en ligne</p>
                  <p className="text-2xl font-black text-gray-900 leading-none mt-1">{stats?.published_courses || 0}</p>
                </div>
              </div>
            </Link>

            <Link to="/global-progress" className="bg-white rounded-xl shadow-md p-6 border-l-4 border-yellow-600 hover:shadow-xl transition transform hover:-translate-y-1">
              <div className="flex items-center">
                <div className="flex-shrink-0 bg-yellow-100 rounded-lg p-3">
                  <span className="text-2xl">✍️</span>
                </div>
                <div className="ml-4">
                  <p className="text-xs font-black">Inscriptions</p>
                  <p className="text-2xl font-black text-gray-900 leading-none mt-1">{stats?.total_enrollments || 0}</p>
                </div>
              </div>
            </Link>

            {/* Deuxième rangée de stats */}
            <Link to="/global-progress" className="bg-white rounded-xl shadow-md p-6 border-l-4 border-purple-600 hover:shadow-xl transition transform hover:-translate-y-1">
              <div className="flex items-center">
                <div className="flex-shrink-0 bg-purple-100 rounded-lg p-3">
                  <span className="text-2xl">🏁</span>
                </div>
                <div className="ml-4">
                  <p className="text-xs font-black">Cours terminés</p>
                  <p className="text-2xl font-black text-gray-900 leading-none mt-1">{stats?.completed_enrollments || 0}</p>
                </div>
              </div>
            </Link>

            <Link to="/admin/quizzes" className="bg-white rounded-xl shadow-md p-6 border-l-4 border-rose-500 hover:shadow-xl transition transform hover:-translate-y-1">
              <div className="flex items-center">
                <div className="flex-shrink-0 bg-rose-100 rounded-lg p-3">
                  <span className="text-2xl">📝</span>
                </div>
                <div className="ml-4">
                  <p className="text-xs font-black">Quiz validés</p>
                  <p className="text-2xl font-black text-gray-900 leading-none mt-1">{stats?.total_quiz_completed || 0}</p>
                </div>
              </div>
            </Link>

            <Link to="/manage-certificates" className="bg-white rounded-xl shadow-md p-6 border-l-4 border-pink-600 hover:shadow-xl transition transform hover:-translate-y-1">
              <div className="flex items-center">
                <div className="flex-shrink-0 bg-pink-100 rounded-lg p-3">
                  <span className="text-2xl">📜</span>
                </div>
                <div className="ml-4">
                  <p className="text-xs font-black">Diplômes générés</p>
                  <p className="text-2xl font-black text-gray-900 leading-none mt-1">{stats?.total_certificates || 0}</p>
                </div>
              </div>
            </Link>
          </div>

          {/* Raccourcis vers les sections admin */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Link to="/admin/users" className="bg-white p-6 rounded-xl shadow-md border-2 border-transparent hover:border-primary-500 transition-all transform hover:-translate-y-1">
              <div className="text-4xl mb-4 text-primary-600">👥</div>
              <h3 className="text-xl font-bold mb-2">Comptes utilisateurs</h3>
              <p className="text-gray-600 text-sm">Gérer les accès, bannir ou créer des professeurs.</p>
            </Link>

            <Link to="/manage-courses" className="bg-white p-6 rounded-xl shadow-md border-2 border-transparent hover:border-blue-500 transition-all transform hover:-translate-y-1">
              <div className="text-4xl mb-4 text-blue-600">📚</div>
              <h3 className="text-xl font-bold mb-2">Audit des cours</h3>
              <p className="text-gray-600 text-sm">Surveiller le contenu pédagogique et valider les nouveaux cours.</p>
            </Link>

            <Link to="/courses" className="bg-white p-6 rounded-xl shadow-md border-2 border-transparent hover:border-green-500 transition-all transform hover:-translate-y-1">
              <div className="text-4xl mb-4 text-green-600">🎯</div>
              <h3 className="text-xl font-bold mb-2">Catalogue complet</h3>
              <p className="text-gray-600 text-sm">Accéder à la vue publique de tous les cours disponibles.</p>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Cas par défaut (ne devrait pas arriver avec les protections de routes)
  return null;
};

export default Dashboard;

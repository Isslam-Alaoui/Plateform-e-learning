// Point d'entrée de l'application React
// C'est ici que l'on définit la structure globale, le routage et les protections de pages

import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import { useEffect } from 'react';

// Import de toutes les pages de l'application
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import CourseList from './pages/CourseList';
import CourseDetail from './pages/CourseDetail';
import MyCourses from './pages/MyCourses';
import Quiz from './pages/Quiz';
import MyCertificates from './pages/MyCertificates';
import ManageCertificates from './pages/ManageCertificates';
import Profile from './pages/Profile';
import AdminUsers from './pages/admin/AdminUsers';
import AdminQuizzes from './pages/admin/AdminQuizzes';
import ManageCourses from './pages/professor/ManageCourses';
import StudentProgress from './pages/professor/StudentProgress';
import GlobalProgress from './pages/professor/GlobalProgress';

/**
 * COMPOSANT : PrivateRoute
 * BUT : Empêcher l'accès aux pages membres si on n'est pas connecté.
 * LOGIQUE : Si l'utilisateur est présent (user), on affiche le contenu (children).
 * Sinon, on le redirige vers la page de connexion (/login).
 */
const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();

  // On affiche un écran de chargement tant qu'on ne sait pas si l'utilisateur est connecté
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return user ? children : <Navigate to="/login" />;
};

/**
 * COMPOSANT : PublicRoute
 * BUT : Empêcher un utilisateur DÉJÀ connecté d'aller sur Login ou Register.
 * LOGIQUE : S'il est connecté, on le renvoie vers le Dashboard.
 */
const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return user ? <Navigate to="/dashboard" /> : children;
};

/**
 * COMPOSANT : HomePage
 * BUT : C'est la vitrine du site pour les visiteurs.
 */
const HomePage = () => {
  const { user } = useAuth();

  // Si l'utilisateur tape l'URL racine "/" mais qu'il est connecté, on l'envoie direct au dashboard
  if (user) {
    return <Navigate to="/dashboard" />;
  }

  return (
    <div className="min-h-screen">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center">
          <h1 className="text-6xl font-extrabold text-gray-900 mb-6">
            📚 E-Learning Platform
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            Apprenez à votre rythme avec nos cours en ligne.
            Des professeurs qualifiés, des contenus de qualité, et des certificats reconnus.
          </p>
          <div className="flex justify-center space-x-4">
            <a
              href="/register"
              className="bg-primary-600 text-white px-8 py-4 rounded-lg text-lg font-medium hover:bg-primary-700 transition shadow-lg"
            >
              Commencer gratuitement
            </a>
            <a
              href="/login"
              className="bg-white text-primary-600 px-8 py-4 rounded-lg text-lg font-medium hover:bg-gray-50 transition border-2 border-primary-600"
            >
              Se connecter
            </a>
          </div>

          {/* Section Atouts / Features */}
          <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="theme-card p-8 rounded-xl shadow-lg">
              <div className="text-4xl mb-4">🎓</div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Cours de qualité</h3>
              <p className="text-gray-600">
                Accédez à des cours créés par des professeurs expérimentés
              </p>
            </div>
            <div className="theme-card p-8 rounded-xl shadow-lg">
              <div className="text-4xl mb-4">📈</div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Suivez votre progression</h3>
              <p className="text-gray-600">
                Visualisez votre avancement en temps réel
              </p>
            </div>
            <div className="theme-card p-8 rounded-xl shadow-lg">
              <div className="text-4xl mb-4">🏆</div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Obtenez des certificats</h3>
              <p className="text-gray-600">
                Validez vos compétences avec des certificats officiels
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * COMPOSANT : Layout
 * BUT : Un conteneur qui ajoute la barre de navigation (Navbar) et le pied de page (Footer).
 */
const Layout = ({ children }) => {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-grow">
        {children}
      </main>
      <Footer />
    </div>
  );
};

/**
 * COMPOSANT : ThemeManager
 * BUT : Gérer dynamiquement les styles du corps du document (body).
 * LOGIQUE : On ajoute une classe CSS 'app-bg' (fond dégradé) uniquement pour les visiteurs.
 */
const ThemeManager = ({ children }) => {
  const { user } = useAuth();

  useEffect(() => {
    // Si l'utilisateur n'est PAS connecté, on affiche le fond bleu/marine thématique
    const shouldShowBg = !user;

    if (shouldShowBg) {
      document.body.classList.add('app-bg');
    } else {
      // Une fois connecté, on a un fond blanc propre pour travailler
      document.body.classList.remove('app-bg');
    }

    // Nettoyage lors du démontage du composant
    return () => document.body.classList.remove('app-bg');
  }, [user]);

  return children;
};

/**
 * APPLICATION PRINCIPALE (Composant App)
 */
function App() {
  return (
    <BrowserRouter>
      {/* AuthProvider : Rend les infos de connexion accessibles partout dans l'app */}
      <AuthProvider>
        <ThemeManager>
          {/* Définition de toutes les routes de l'application */}
          <Routes>

            {/* 1. PAGES PUBLIQUES */}
            <Route
              path="/"
              element={
                <Layout>
                  <HomePage />
                </Layout>
              }
            />
            <Route
              path="/login"
              element={
                <PublicRoute>
                  <Login />
                </PublicRoute>
              }
            />
            <Route
              path="/register"
              element={
                <PublicRoute>
                  <Register />
                </PublicRoute>
              }
            />

            {/* 2. PAGES MEMBRES (Nécessitent d'être connecté) */}
            <Route
              path="/dashboard"
              element={
                <PrivateRoute>
                  <Layout>
                    <Dashboard />
                  </Layout>
                </PrivateRoute>
              }
            />
            <Route
              path="/courses"
              element={
                <PrivateRoute>
                  <Layout>
                    <CourseList />
                  </Layout>
                </PrivateRoute>
              }
            />
            <Route
              path="/my-courses"
              element={
                <PrivateRoute>
                  <Layout>
                    <MyCourses />
                  </Layout>
                </PrivateRoute>
              }
            />
            <Route
              path="/course/:id"
              element={
                <PrivateRoute>
                  <Layout>
                    <CourseDetail />
                  </Layout>
                </PrivateRoute>
              }
            />
            <Route
              path="/quiz/:id"
              element={
                <PrivateRoute>
                  <Layout>
                    <Quiz />
                  </Layout>
                </PrivateRoute>
              }
            />
            <Route
              path="/my-certificates"
              element={
                <PrivateRoute>
                  <Layout>
                    <MyCertificates />
                  </Layout>
                </PrivateRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <PrivateRoute>
                  <Layout>
                    <Profile />
                  </Layout>
                </PrivateRoute>
              }
            />

            {/* 3. PAGES ADMINISTRATION (Gestion des utilisateurs) */}
            <Route
              path="/admin/users"
              element={
                <PrivateRoute>
                  <Layout>
                    <AdminUsers />
                  </Layout>
                </PrivateRoute>
              }
            />

            {/* 4. PAGES PROFESSEUR (Gestion des cours et certificats) */}
            <Route
              path="/manage-courses"
              element={
                <PrivateRoute>
                  <Layout>
                    <ManageCourses />
                  </Layout>
                </PrivateRoute>
              }
            />
            <Route
              path="/manage-certificates"
              element={
                <PrivateRoute>
                  <Layout>
                    <ManageCertificates />
                  </Layout>
                </PrivateRoute>
              }
            />
            <Route
              path="/student-progress/:courseId"
              element={
                <PrivateRoute>
                  <Layout>
                    <StudentProgress />
                  </Layout>
                </PrivateRoute>
              }
            />
            <Route
              path="/global-progress"
              element={
                <PrivateRoute>
                  <Layout>
                    <GlobalProgress />
                  </Layout>
                </PrivateRoute>
              }
            />

            {/* 5. VUE ADMIN DES QUIZ */}
            <Route
              path="/admin/quizzes"
              element={
                <PrivateRoute>
                  <Layout>
                    <AdminQuizzes />
                  </Layout>
                </PrivateRoute>
              }
            />

            {/* Route par défaut : Redirige vers l'accueil si l'URL est inconnue */}
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </ThemeManager>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;

// CONFIGURATION AXIOS : C'est ici que l'on gère toutes les requêtes vers le serveur (Backend)

import axios from 'axios';

// URL de base de l'API (gérée par le proxy Vite dans vite.config.js)
const API_URL = '/api';

// Création de l'instance API centralisée
const api = axios.create({
  baseURL: API_URL,
  withCredentials: true, // IMPORTANT : Autorise l'envoi des cookies (Session / CSRF)
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'X-Requested-With': 'XMLHttpRequest', // Dit à Laravel que c'est une requête AJAX
  },
});

/**
 * INTERCEPTEUR DE RÉPONSE
 * BUT : Détecter si la session a expiré (erreur 401 ou 419)
 * LOGIQUE : Si l'utilisateur n'est plus connecté, on le redirige automatiquement vers le login.
 */
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const { status, config } = error.response || {};

    // 401 = Non autorisé, 419 = Token CSRF expiré (spécifique Laravel)
    if (status === 401 || status === 419) {
      localStorage.removeItem('user'); // On nettoie les infos locales

      // On évite de rediriger si on est déjà sur les pages d'auth (pour éviter une boucle sans fin)
      const isPublicPath = window.location.pathname === '/login' || window.location.pathname === '/register';
      const isPublicRequest = config?.url?.includes('/login') || config?.url?.includes('/register') || config?.url?.includes('/me');

      if (!isPublicPath && !isPublicRequest) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

/**
 * SERVICES D'AUTHENTIFICATION
 */
export const authService = {
  // OBLIGATOIRE avant toute action : Initialise le système de sécurité de Laravel Sanctum
  getCsrfToken: () => axios.get('/sanctum/csrf-cookie', { withCredentials: true }),

  register: (data) => api.post('/register', data),
  login: (data) => api.post('/login', data),
  logout: () => api.post('/logout'),
  getCurrentUser: () => api.get('/me'), // Récupère les infos de l'utilisateur connecté
  updateProfile: (data) => api.put('/update-profile', data),
};

/**
 * SERVICES DE GESTION DES COURS
 */
export const courseService = {
  getAll: () => api.get('/courses'),
  getById: (id) => api.get(`/courses/${id}`),
  create: (data) => api.post('/courses', data),
  update: (id, data) => api.put(`/courses/${id}`, data),
  delete: (id) => api.delete(`/courses/${id}`),
  enroll: (id) => api.post(`/courses/${id}/enroll`), // S'inscrire à un cours
  unenroll: (id) => api.delete(`/courses/${id}/unenroll`), // Se désinscrire d'un cours
  getMyEnrolled: () => api.get('/courses/my-enrolled'), // Cours suivis par l'étudiant
  getPending: () => api.get('/courses/pending'), // Cours en attente (Admin)
  approve: (id, approve = true) => api.post(`/courses/${id}/approve`, { approve }),
};

/**
 * SERVICES DE GESTION DES CHAPITRES (Leçons)
 */
export const chapterService = {
  getByCourse: (courseId) => api.get(`/courses/${courseId}/chapters`),
  getById: (courseId, id) => api.get(`/courses/${courseId}/chapters/${id}`),
  create: (courseId, data) => api.post(`/courses/${courseId}/chapters`, data),
  update: (courseId, id, data) => api.put(`/courses/${courseId}/chapters/${id}`, data),
  delete: (courseId, id) => api.delete(`/courses/${courseId}/chapters/${id}`),
  markAsCompleted: (courseId, id) => api.post(`/courses/${courseId}/chapters/${id}/complete`), // Terminer une leçon
};

/**
 * SERVICES DE GESTION DES QUIZ
 */
export const quizService = {
  getAll: () => api.get('/quizzes'),
  getPending: () => api.get('/quizzes/pending'),
  approve: (id, approve = true) => api.post(`/quizzes/${id}/approve`, { approve }),
  getById: (id) => api.get(`/quizzes/${id}`),
  create: (chapterId, data) => api.post(`/chapters/${chapterId}/quiz`, data),
  update: (id, data) => api.put(`/quizzes/${id}`, data),
  delete: (id) => api.delete(`/quizzes/${id}`),
  addQuestion: (quizId, data) => api.post(`/quizzes/${quizId}/questions`, data),
  submit: (id, answers) => api.post(`/quizzes/${id}/submit`, { answers }), // Soumettre les réponses
  getMyAttempts: (id) => api.get(`/quizzes/${id}/attempts`),
};

/**
 * SERVICES DE SUIVI (PROGRES)
 */
export const progressService = {
  getMyProgress: () => api.get('/progress/my-progress'),
  getCourseProgress: (courseId) => api.get(`/progress/course/${courseId}`),
  getGlobalStats: () => api.get('/progress/stats'), // Statistiques globales (Admin)
};

/**
 * SERVICES DE CERTIFICATS
 */
export const certificateService = {
  getAll: () => api.get('/certificates'),
  generate: (courseId) => api.post(`/certificates/generate/${courseId}`),
  getMyCertificates: () => api.get('/certificates/my-certificates'),
  getCourseCertificates: (courseId) => api.get(`/certificates/course/${courseId}`),
  // On utilise responseType: 'blob' pour télécharger le fichier PDF
  download: (id) => api.get(`/certificates/${id}/download`, { responseType: 'blob' }),
  verify: (certificateNumber) => api.get(`/certificates/verify/${certificateNumber}`),
};

/**
 * SERVICES ADMINISTRATION UTILISATEURS
 */
export const userService = {
  getAll: () => api.get('/users'),
  create: (data) => api.post('/users', data),
  update: (id, data) => api.put(`/users/${id}`, data),
  delete: (id) => api.delete(`/users/${id}`),
};

export default api;

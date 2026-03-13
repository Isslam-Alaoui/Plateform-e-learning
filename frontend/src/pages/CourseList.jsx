// LISTE DES COURS : Affiche tous les cours disponibles sur la plateforme

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { courseService } from '../services/api';
import { useAuth } from '../context/AuthContext';

const CourseList = () => {
  const { isStudent } = useAuth(); // On vérifie si l'utilisateur est un étudiant pour afficher le bouton "S'inscrire"
  const [courses, setCourses] = useState([]); // État pour la liste des cours
  const [loading, setLoading] = useState(true); // État de chargement
  const [enrolling, setEnrolling] = useState(null); // ID du cours en cours d'inscription (pour l'effet de chargement sur le bouton)

  // Chargement des cours dès l'arrivée sur la page
  useEffect(() => {
    loadCourses();
  }, []);

  /**
   * Appelle l'API pour récupérer tous les cours publiés
   */
  const loadCourses = async () => {
    try {
      const response = await courseService.getAll();
      setCourses(response.data);
    } catch (error) {
      console.error('Erreur lors du chargement des cours:', error);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Action : Inscrire l'étudiant à un cours
   * @param {number} courseId 
   */
  const handleEnroll = async (courseId) => {
    setEnrolling(courseId);
    try {
      await courseService.enroll(courseId);
      // On informe l'utilisateur du succès
      alert('Félicitations ! Vous êtes inscrit au cours. Vous pouvez maintenant le retrouver dans "Mes cours".');
    } catch (error) {
      alert(error.response?.data?.message || 'Une erreur est survenue lors de l\'inscription');
    } finally {
      setEnrolling(null);
    }
  };

  /**
   * Utilitaire : Retourne la couleur et le texte traduit du niveau du cours
   */
  const getLevelBadge = (level) => {
    const badges = {
      beginner: { color: 'bg-green-100 text-green-800', text: 'Débutant' },
      intermediate: { color: 'bg-yellow-100 text-yellow-800', text: 'Intermédiaire' },
      advanced: { color: 'bg-red-100 text-red-800', text: 'Avancé' },
    };
    return badges[level] || badges.beginner;
  };

  // Écran de chargement
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Recherche des meilleurs cours pour vous...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* En-tête */}
        <div className="mb-8 border-b border-gray-200 pb-4">
          <h1 className="text-3xl font-bold text-gray-900 uppercase tracking-tight">Catalogue des Cours</h1>
          <p className="mt-2 text-gray-500 font-medium">Développez vos compétences avec nos cours d'experts.</p>
        </div>

        {/* Liste vide ou Grille de cours */}
        {courses.length === 0 ? (
          <div className="bg-white rounded-xl shadow-md p-12 text-center border-2 border-dashed border-gray-200">
            <p className="text-gray-400 text-lg">Aucun cours n'a encore été publié par nos professeurs.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {courses.map((course) => {
              const levelBadge = getLevelBadge(course.level);
              return (
                <div
                  key={course.id}
                  className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 flex flex-col"
                >
                  {/* Image ou Placeholder */}
                  <div className="h-48 relative overflow-hidden group">
                    {course.thumbnail ? (
                      <img src={course.thumbnail} alt={course.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                    ) : (
                      <div className="course-placeholder h-full">
                        <span className="icon">📖</span>
                      </div>
                    )}
                  </div>

                  {/* Détails du cours */}
                  <div className="p-6 flex-grow flex flex-col">
                    <div className="flex items-center justify-between mb-3 text-[10px] font-black uppercase tracking-wider">
                      <span className={`px-2 py-1 rounded-md ${levelBadge.color}`}>
                        {levelBadge.text}
                      </span>
                      {course.duration_hours && (
                        <span className="text-gray-400">⏱️ {course.duration_hours} Heures</span>
                      )}
                    </div>

                    <h3 className="text-lg font-extrabold text-gray-900 mb-2 leading-snug line-clamp-2">{course.title}</h3>
                    <p className="text-gray-500 text-xs mb-6 line-clamp-3 leading-relaxed">{course.description}</p>

                    {/* Meta-données (Prof, Chapitres) */}
                    <div className="mt-auto space-y-2 mb-6">
                      <div className="flex items-center text-xs text-gray-600 font-bold">
                        <span className="mr-2 opacity-50">👨‍🏫</span>
                        <span className="truncate">{course.professor?.name}</span>
                      </div>
                      <div className="flex items-center text-xs text-gray-400 font-medium">
                        <span className="mr-2">📝</span>
                        <span>{course.chapters?.length || 0} Leçons</span>
                      </div>
                    </div>

                    {/* Boutons d'action */}
                    <div className="flex space-x-3">
                      <Link
                        to={`/course/${course.id}`}
                        className="flex-1 bg-gray-50 text-gray-600 border border-gray-200 px-4 py-3 rounded-xl text-center text-xs font-black uppercase tracking-widest hover:bg-gray-100 transition shadow-sm"
                      >
                        Détails
                      </Link>
                      {/* Seuls les étudiants peuvent s'inscrire */}
                      {isStudent() && (
                        <button
                          onClick={() => handleEnroll(course.id)}
                          disabled={enrolling === course.id}
                          className="flex-1 bg-primary-600 text-white px-4 py-3 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-primary-700 transition shadow-md shadow-primary-200 disabled:opacity-50"
                        >
                          {enrolling === course.id ? 'Patientez...' : 'Rejoindre'}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default CourseList;

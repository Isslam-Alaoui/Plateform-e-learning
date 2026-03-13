// MES COURS : Affiche la liste des cours auxquels l'étudiant est inscrit

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { courseService, certificateService } from '../services/api';

const MyCourses = () => {
  const [enrollments, setEnrollments] = useState([]); // État pour stocker les inscriptions (cours + progression)
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(null); // Gère l'état de chargement du bouton "Certificat"

  // On charge les cours dès le montage du composant
  useEffect(() => {
    loadMyCourses();
  }, []);

  /**
   * RÉCUPÉRATION DES COURS INSCRITS
   */
  const loadMyCourses = async () => {
    try {
      const response = await courseService.getMyEnrolled();
      setEnrollments(response.data);
    } catch (error) {
      console.error('Erreur lors du chargement de vos cours:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateCertificate = async (courseId) => {
    setGenerating(courseId);
    try {
      await certificateService.generate(courseId);
      alert('Félicitations ! Votre certificat a été généré avec succès. Vous pouvez le consulter dans la section "Mes Certificats".');
    } catch (error) {
      alert(error.response?.data?.message || 'Erreur lors de la génération du certificat');
    } finally {
      setGenerating(null);
    }
  };

  /**
   * Action : Se désinscrire d'un cours
   */
  const handleUnenroll = async (courseId) => {
    if (window.confirm('Êtes-vous sûr de vouloir vous désinscrire de ce cours ? Votre progression sera perdue.')) {
      try {
        await courseService.unenroll(courseId);
        loadMyCourses(); // Recharger la liste
      } catch (error) {
        alert(error.response?.data?.message || 'Erreur lors de la désinscription');
      }
    }
  };

  // Écran de chargement
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* En-tête de la page */}
        <div className="mb-8 border-l-8 border-primary-600 pl-6">
          <h1 className="text-3xl font-black text-gray-900 uppercase tracking-tight">Mes Cours</h1>
          <p className="mt-1 text-gray-500 font-medium">Retrouvez ici tous les cours que vous avez rejoints.</p>
        </div>

        {/* Vérifier si l'étudiant a des cours */}
        {enrollments.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm p-16 text-center border border-gray-100">
            <div className="text-6xl mb-6">🔍</div>
            <p className="text-gray-400 text-lg mb-8 font-medium">Vous n'êtes inscrit à aucun cours pour le moment.</p>
            <Link
              to="/courses"
              className="inline-block bg-primary-600 text-white px-10 py-4 rounded-2xl font-black uppercase tracking-widest hover:bg-primary-700 transition shadow-lg shadow-primary-100"
            >
              Parcourir le catalogue
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {enrollments.map((enrollment) => (
              <div
                key={enrollment.id}
                className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-2xl transition-all duration-300"
              >
                {/* Carte visuelle (Dégradé + Icône) */}
                <div className="h-40 bg-gradient-to-br from-primary-400 to-primary-700 flex items-center justify-center relative shadow-inner">
                  <span className="text-7xl drop-shadow-lg">📖</span>
                  {/* Badge de complétion si 100% */}
                  {enrollment.progress_percentage === 100 && (
                    <div className="absolute top-4 right-4 bg-green-500 text-white px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest shadow-lg">
                      Complété ✓
                    </div>
                  )}
                </div>

                {/* Détails du cours et progression */}
                <div className="p-6">
                  <h3 className="text-lg font-black text-gray-900 mb-2 leading-tight">
                    {enrollment.course?.title}
                  </h3>
                  <p className="text-gray-400 text-xs mb-6 line-clamp-2 leading-relaxed">
                    {enrollment.course?.description}
                  </p>

                  <div className="mb-8">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-[10px] font-black uppercase text-gray-400 tracking-widest">Ma Progression</span>
                      <span className="text-sm font-black text-primary-600">
                        {enrollment.progress_percentage}%
                      </span>
                    </div>
                    {/* Barre de progression personnalisée */}
                    <div className="w-full bg-gray-100 rounded-full h-2">
                      <div
                        className="bg-primary-600 h-2 rounded-full transition-all duration-1000"
                        style={{ width: `${enrollment.progress_percentage}%` }}
                      ></div>
                    </div>
                  </div>

                  {/* Actions de l'étudiant */}
                  <div className="space-y-3">
                    <Link
                      to={`/course/${enrollment.course?.id}`}
                      className="block w-full bg-primary-600 text-white px-4 py-3 rounded-xl text-center text-xs font-black uppercase tracking-widest hover:bg-primary-700 transition shadow-md shadow-primary-50"
                    >
                      Continuer l'étude
                    </Link>

                    <button
                      onClick={() => handleUnenroll(enrollment.course?.id)}
                      className="block w-full bg-red-50 text-red-500 px-4 py-3 rounded-xl text-center text-xs font-black uppercase tracking-widest hover:bg-red-100 transition border border-red-100"
                    >
                      Se désinscrire
                    </button>

                    {/* Si terminé, affiche le bouton pour obtenir le diplôme */}
                    {enrollment.progress_percentage === 100 && (
                      <button
                        onClick={() => handleGenerateCertificate(enrollment.course?.id)}
                        disabled={generating === enrollment.course?.id}
                        className="w-full bg-green-500 text-white px-4 py-3 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-green-600 transition shadow-md shadow-green-50 disabled:opacity-50"
                      >
                        {generating === enrollment.course?.id
                          ? 'Chargement...'
                          : '🎓 Obtenir le diplôme'}
                      </button>
                    )}
                  </div>

                  {/* Date d'inscription discrète */}
                  <div className="mt-6 text-[10px] font-black uppercase text-gray-300 tracking-widest text-right">
                    Inscrit le {new Date(enrollment.enrolled_at).toLocaleDateString('fr-FR')}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyCourses;

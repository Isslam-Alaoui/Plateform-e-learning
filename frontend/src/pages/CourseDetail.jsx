// DÉTAIL DU COURS : C'est la page d'apprentissage où l'étudiant suit les chapitres

import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { courseService, chapterService, progressService } from '../services/api';
import { useAuth } from '../context/AuthContext';

const CourseDetail = () => {
  const { id } = useParams(); // ID du cours récupéré dans l'URL
  const { isStudent } = useAuth();

  // États pour gérer les données et l'affichage
  const [course, setCourse] = useState(null); // Infos du cours
  const [progress, setProgress] = useState(null); // Progression de l'étudiant
  const [activeChapter, setActiveChapter] = useState(null); // Le chapitre actuellement lu
  const [loading, setLoading] = useState(true);

  // Charger les données dès que l'ID change
  useEffect(() => {
    loadCourseData();
  }, [id]);

  /**
   * RÉCUPÉRATION DES DONNÉES DU COURS
   * On récupère le cours et, si c'est un étudiant, sa progression
   */
  const loadCourseData = async () => {
    try {
      const courseRes = await courseService.getById(id);
      setCourse(courseRes.data);

      if (isStudent()) {
        try {
          const progressRes = await progressService.getCourseProgress(id);
          setProgress(progressRes.data);
        } catch (error) {
          // Si l'étudiant n'est pas encore inscrit, l'API peut renvoyer une erreur
          // On la gère discrètement car il peut juste être en train de consulter
        }
      }
    } catch (error) {
      console.error('Erreur lors du chargement du cours:', error);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Action : Marquer une leçon comme terminée
   */
  const handleMarkComplete = async (chapterId) => {
    try {
      await chapterService.markAsCompleted(id, chapterId);
      await loadCourseData(); // On rafraîchit les données pour mettre à jour la barre de progression
      alert('Bravo ! Leçon terminée.');
    } catch (error) {
      alert('Erreur lors de la validation du chapitre.');
    }
  };

  /**
   * Utilitaire : Vérifie si un chapitre donné est déjà complété
   */
  const isChapterCompleted = (chapterId) => {
    return progress?.chapters_progress?.find(
      (cp) => cp.chapter_id === chapterId && cp.completed
    );
  };

  // Écran de chargement
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  // Si le cours n'existe pas
  if (!course) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500">Ce cours n'existe pas ou n'est plus disponible.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* EN-TÊTE DU COURS (Hero Section) */}
        <div className="bg-white rounded-xl shadow-md overflow-hidden mb-8">
          <div className="bg-gradient-to-r from-primary-500 to-primary-600 p-8 text-white">
            <h1 className="text-3xl font-bold mb-2 uppercase tracking-tight">{course.title}</h1>
            <p className="text-primary-100 mb-4 font-medium">{course.description}</p>
            <div className="flex items-center space-x-6 text-xs font-black uppercase tracking-widest">
              <span>👨‍🏫 {course.professor?.name}</span>
              <span>📝 {course.chapters?.length} Leçons</span>
              {course.duration_hours && <span>⏱️ {course.duration_hours}h au total</span>}
            </div>
          </div>

          {/* BARRE DE PROGRESSION (Uniquement pour les étudiants) */}
          {progress && (
            <div className="p-6 bg-gray-50 border-t">
              <div className="flex justify-between items-center mb-2">
                <span className="text-xs font-black uppercase text-gray-400 tracking-widest">Votre Progression</span>
                <span className="text-sm font-black text-primary-600">
                  {progress.progress_percentage}%
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div
                  className="bg-primary-600 h-3 rounded-full transition-all duration-1000"
                  style={{ width: `${progress.progress_percentage}%` }}
                ></div>
              </div>
              <p className="text-[10px] font-black uppercase text-gray-500 mt-2 tracking-widest">
                {progress.completed_chapters} sur {progress.total_chapters} chapitres terminés
              </p>
            </div>
          )}
        </div>

        {/* CONTENU PRINCIPAL : Grille à 2 colonnes (Menu à gauche, Contenu à droite) */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* MENU LATÉRAL : Liste des chapitres */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-md p-6 sticky top-4">
              <h2 className="text-xl font-extrabold text-gray-900 mb-6 uppercase tracking-tight border-b pb-2">Sommaire</h2>
              <div className="space-y-3">
                {course.chapters?.map((chapter, index) => {
                  const completed = isChapterCompleted(chapter.id);
                  const isActive = activeChapter?.id === chapter.id;

                  return (
                    <button
                      key={chapter.id}
                      onClick={() => setActiveChapter(chapter)}
                      className={`w-full text-left p-4 rounded-xl transition-all duration-200 shadow-sm ${isActive
                        ? 'bg-primary-600 text-white translate-x-2'
                        : 'bg-gray-50 hover:bg-gray-100 text-gray-700'
                        }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <span className={`text-xs font-black ${isActive ? 'text-primary-200' : 'text-gray-400'}`}>
                            {String(index + 1).padStart(2, '0')}.
                          </span>
                          <span className={`font-bold text-sm ${isActive ? 'text-white' : 'text-gray-900'}`}>
                            {chapter.title}
                          </span>
                        </div>
                        {completed && <span className={isActive ? 'text-white' : 'text-green-500'}>✓</span>}
                      </div>
                      {chapter.duration_minutes && (
                        <div className={`text-[10px] font-medium mt-1 ml-7 ${isActive ? 'text-primary-200' : 'text-gray-400'}`}>
                          ⏱️ {chapter.duration_minutes} min
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* ZONE DE LECTURE : Contenu du chapitre sélectionné */}
          <div className="lg:col-span-2">
            {activeChapter ? (
              <div className="bg-white rounded-xl shadow-md p-10 border border-gray-100">
                <h2 className="text-3xl font-black text-gray-900 mb-8 border-l-4 border-primary-600 pl-4">
                  {activeChapter.title}
                </h2>

                {/* Lecteur Vidéo si présent */}
                {activeChapter.video_url && (
                  <div className="mb-10 shadow-2xl rounded-2xl overflow-hidden ring-1 ring-gray-100">
                    <iframe
                      src={activeChapter.video_url}
                      className="w-full h-80 lg:h-[450px]"
                      allowFullScreen
                      title={activeChapter.title}
                    ></iframe>
                  </div>
                )}

                {/* Texte de la leçon */}
                <div className="prose prose-lg max-w-none mb-10">
                  <div
                    className="text-gray-800 leading-relaxed whitespace-pre-wrap font-medium"
                    dangerouslySetInnerHTML={{ __html: activeChapter.content.replace(/\n/g, '<br/>') }}
                  />
                </div>

                {/* Actions de fin de chapitre (Étudiant uniquement) */}
                {isStudent() && progress && (
                  <div className="flex flex-col sm:flex-row gap-4 pt-8 border-t border-gray-100">
                    <button
                      onClick={() => handleMarkComplete(activeChapter.id)}
                      disabled={isChapterCompleted(activeChapter.id)}
                      className="flex-1 bg-green-500 text-white px-8 py-4 rounded-2xl font-black uppercase tracking-widest hover:bg-green-600 transition-all shadow-lg shadow-green-100 disabled:bg-gray-200 disabled:text-gray-400 disabled:shadow-none"
                    >
                      {isChapterCompleted(activeChapter.id)
                        ? '✓ Terminé'
                        : 'Marquer comme lu'}
                    </button>

                    {/* Lien vers le quiz si existant */}
                    {activeChapter.quiz && (
                      <Link
                        to={`/quiz/${activeChapter.quiz.id}`}
                        className="flex-1 bg-primary-600 text-white px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-center hover:bg-primary-700 transition-all shadow-lg shadow-primary-100"
                      >
                        📝 Passer le test
                      </Link>
                    )}
                  </div>
                )}

                {/* Info Quiz pour les Profs / Admin (Lecture seule) */}
                {activeChapter.quiz && !isStudent() && (
                  <div className="mt-8 p-5 bg-blue-50 border border-blue-100 rounded-2xl flex items-center justify-between">
                    <div>
                      <p className="text-xs font-black uppercase text-blue-400 tracking-widest mb-1">Quiz rattaché</p>
                      <p className="font-bold text-blue-900">{activeChapter.quiz.title}</p>
                    </div>
                    <span className={`px-3 py-1 text-[10px] font-black uppercase tracking-widest rounded-full shadow-sm ${activeChapter.quiz.is_approved ? 'bg-blue-600 text-white' : 'bg-amber-500 text-white'}`}>
                      {activeChapter.quiz.is_approved ? 'Approuvé' : 'En attente'}
                    </span>
                  </div>
                )}
              </div>
            ) : (
              /* État vide avant sélection */
              <div className="bg-white rounded-xl shadow-md p-20 text-center border-2 border-dashed border-gray-100">
                <div className="text-6xl mb-6 opacity-20">📖</div>
                <h3 className="text-xl font-extrabold text-gray-400 uppercase tracking-widest">Prêt à apprendre ?</h3>
                <p className="text-gray-400 mt-2">Sélectionnez une leçon dans le menu pour commencer votre cours.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CourseDetail;

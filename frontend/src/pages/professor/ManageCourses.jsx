// GESTION DES COURS ET DES QUIZ : Interface pour les Professeurs et Administrateurs
// Ce composant gère le cycle de vie complet des contenus : création, édition, suppression et approbation.

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { courseService, quizService, chapterService } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const ManageCourses = () => {
    const { user, isAdmin } = useAuth(); // Récupération de l'utilisateur et de son rôle

    // États pour le stockage des listes
    const [courses, setCourses] = useState([]); // Tous les cours (filtrés par prof si nécessaire)
    const [quizzes, setQuizzes] = useState([]); // Tous les quiz
    const [loading, setLoading] = useState(true);

    // États pour le contrôle des fenêtres surgissantes (Modals)
    const [showModal, setShowModal] = useState(false); // Modal de gestion des cours
    const [showQuizModal, setShowQuizModal] = useState(false); // Modal de création de quiz
    const [showChapterModal, setShowChapterModal] = useState(false); // Modal de gestion des chapitres
    const [editingCourse, setEditingCourse] = useState(null); // Cours en cours d'édition (si null => création)
    const [selectedCourseForChapters, setSelectedCourseForChapters] = useState(null);
    const [chapters, setChapters] = useState([]);
    const [isChapterLoading, setIsChapterLoading] = useState(false);

    // Formulaire de saisie pour un COURS
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        level: 'beginner',
        duration_hours: '',
        thumbnail: '',
        status: 'draft'
    });

    // Formulaire de saisie pour un QUIZ
    const [quizFormData, setQuizFormData] = useState({
        course_id: '',
        chapter_id: '',
        title: '',
        description: '',
        passing_score: 80,
        time_limit_minutes: 30
    });

    const [chapterFormData, setChapterFormData] = useState({
        id: null,
        title: '',
        content: '',
        video_url: '',
        duration_minutes: 15,
        order: ''
    });

    const [availableChapters, setAvailableChapters] = useState([]); // Chapitres du cours sélectionné pour le quiz
    const [message, setMessage] = useState({ type: '', text: '' }); // Retours utilisateur (Succès/Erreur)

    // Charger les données à l'affichage initial
    useEffect(() => {
        loadData();
    }, []);

    /**
     * CHARGEMENT DES DONNÉES DEPUIS LE SERVEUR
     */
    const loadData = async () => {
        setLoading(true);
        try {
            // On récupère les cours et les quiz en simultané (plus rapide)
            const [courseRes, quizRes] = await Promise.all([
                courseService.getAll(),
                quizService.getAll()
            ]);

            // Filtrage : Les admins voient TOUT, les profs voient uniquement LEURS cours
            setCourses(isAdmin() ? courseRes.data : courseRes.data.filter(c => c.professor_id === user.id));
            setQuizzes(quizRes.data);
        } catch (error) {
            console.error('Erreur lors de la récupération des données de gestion:', error);
        } finally {
            setLoading(false);
        }
    };

    /**
     * Action : Ouvrir le formulaire de Cours
     * @param {object|null} course 
     */
    const handleOpenModal = (course = null) => {
        if (course) {
            setEditingCourse(course); // Mode modification
            setFormData({
                title: course.title,
                description: course.description,
                level: course.level,
                duration_hours: course.duration_hours || '',
                thumbnail: course.thumbnail || '',
                status: course.status
            });
        } else {
            setEditingCourse(null); // Mode création
            setFormData({
                title: '',
                description: '',
                level: 'beginner',
                duration_hours: '',
                thumbnail: '',
                status: 'draft'
            });
        }
        setShowModal(true);
    };

    /**
     * Action : Ouvrir la gestion des CHAPITRES
     */
    const handleOpenChapterModal = async (course) => {
        setSelectedCourseForChapters(course);
        setShowChapterModal(true);
        loadChapters(course.id);
    };

    const loadChapters = async (courseId) => {
        setIsChapterLoading(true);
        try {
            const response = await chapterService.getByCourse(courseId);
            setChapters(response.data);
        } catch (error) {
            setMessage({ type: 'error', text: 'Erreur lors du chargement des chapitres' });
        } finally {
            setIsChapterLoading(false);
        }
    };

    const handleChapterSubmit = async (e) => {
        e.preventDefault();
        try {
            if (chapterFormData.id) {
                await chapterService.update(selectedCourseForChapters.id, chapterFormData.id, chapterFormData);
                setMessage({ type: 'success', text: 'Chapitre mis à jour !' });
            } else {
                await chapterService.create(selectedCourseForChapters.id, chapterFormData);
                setMessage({ type: 'success', text: 'Chapitre ajouté avec succès !' });
            }
            setChapterFormData({ id: null, title: '', content: '', video_url: '', duration_minutes: 15, order: '' });
            loadChapters(selectedCourseForChapters.id);
        } catch (error) {
            setMessage({ type: 'error', text: 'Erreur lors de la sauvegarde du chapitre' });
        }
    };

    const handleDeleteChapter = async (chapterId) => {
        if (window.confirm('Supprimer ce chapitre ?')) {
            try {
                await chapterService.delete(selectedCourseForChapters.id, chapterId);
                loadChapters(selectedCourseForChapters.id);
                setMessage({ type: 'success', text: 'Chapitre supprimé.' });
            } catch (error) {
                setMessage({ type: 'error', text: 'Erreur lors de la suppression' });
            }
        }
    };

    /**
     * Action : Ouvrir le formulaire de Quiz
     */
    const handleOpenQuizModal = () => {
        setQuizFormData({
            course_id: '',
            chapter_id: '',
            title: '',
            description: '',
            passing_score: 80,
            time_limit_minutes: 30
        });
        setAvailableChapters([]);
        setShowQuizModal(true);
    };

    /**
     * Logique : Mettre à jour la liste des chapitres quand on change le cours dans le formulaire quiz
     */
    const handleCourseChangeForQuiz = (courseId) => {
        setQuizFormData({ ...quizFormData, course_id: courseId, chapter_id: '' });
        const selectedCourse = courses.find(c => c.id === parseInt(courseId));
        setAvailableChapters(selectedCourse ? selectedCourse.chapters : []);
    };

    /**
     * Action : Sauvegarder un nouveau Quiz
     */
    const handleQuizSubmit = async (e) => {
        e.preventDefault();
        try {
            await quizService.create(quizFormData.chapter_id, {
                title: quizFormData.title,
                description: quizFormData.description,
                passing_score: quizFormData.passing_score,
                time_limit_minutes: quizFormData.time_limit_minutes
            });
            setMessage({ type: 'success', text: 'Quiz créé avec succès. Il est en attente d\'approbation.' });
            loadData();
            setShowQuizModal(false);
        } catch (error) {
            setMessage({ type: 'error', text: error.response?.data?.message || 'Erreur lors de la création du quiz' });
        }
    };

    /**
     * Action : Sauvegarder ou modifier un Cours
     */
    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingCourse) {
                await courseService.update(editingCourse.id, formData);
                setMessage({ type: 'success', text: 'Le cours a été mis à jour.' });
            } else {
                await courseService.create(formData);
                setMessage({ type: 'success', text: 'Nouveau cours ajouté. Un administrateur doit l\'approuver.' });
            }
            loadData();
            setShowModal(false);
        } catch (error) {
            setMessage({ type: 'error', text: error.response?.data?.message || 'Échec de l\'opération' });
        }
    };

    /**
     * Action : Supprimer définitivement un cours
     */
    const handleDelete = async (id) => {
        if (window.confirm('ALERTE : Souhaitez-vous vraiment supprimer ce cours et tout son contenu (chapitres, quiz...) ?')) {
            try {
                await courseService.delete(id);
                loadData();
                setMessage({ type: 'success', text: 'Élément supprimé avec succès.' });
            } catch (error) {
                setMessage({ type: 'error', text: 'Impossible de supprimer cet élément.' });
            }
        }
    };

    // Écran de chargement
    if (loading) return (
        <div className="p-20 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
            <p className="mt-4 text-gray-500 font-bold tracking-widest uppercase text-[10px]">Chargement des cours...</p>
        </div>
    );

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

            {/* BARRE D'ACTION SUPÉRIEURE */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-6">
                <div>
                    <h1 className="text-3xl font-black text-gray-900 uppercase tracking-tighter">Gestion des Cours et Quiz</h1>
                    <p className="mt-1 text-gray-500 font-medium">Gérez vos programmes éducatifs et évaluez vos élèves.</p>
                </div>
                <div className="flex space-x-4 w-full md:w-auto">
                    <button
                        onClick={() => handleOpenQuizModal()}
                        className="flex-1 md:flex-none bg-amber-500 text-white px-8 py-3 rounded-xl font-black uppercase text-xs tracking-widest hover:bg-amber-600 transition shadow-lg shadow-amber-100 flex items-center justify-center"
                    >
                        <span className="mr-3">📝</span> Créer Quiz
                    </button>
                    <button
                        onClick={() => handleOpenModal()}
                        className="flex-1 md:flex-none bg-primary-600 text-white px-8 py-3 rounded-xl font-black uppercase text-xs tracking-widest hover:bg-primary-700 transition shadow-lg shadow-primary-100 flex items-center justify-center"
                    >
                        <span className="mr-3">➕</span> Cours
                    </button>
                </div>
            </div>

            {/* MESSAGES DE NOTIFICATION */}
            {message.text && (
                <div className={`mb-10 p-5 rounded-2xl shadow-sm flex items-center border font-bold text-sm ${message.type === 'success' ? 'bg-green-50 text-green-700 border-green-100' : 'bg-red-50 text-red-700 border-red-100'
                    }`}>
                    <span className="mr-4 text-xl">{message.type === 'success' ? '✨' : '⚠️'}</span>
                    {message.text}
                </div>
            )}

            {/* SECTION SPÉCIFIQUE ADMIN : APPROBATION DES CONTENUS */}
            {isAdmin() && (courses.some(c => !c.is_approved) || quizzes.some(q => !q.is_approved)) && (
                <div className="mb-16 bg-white border border-amber-200 rounded-3xl p-8 shadow-2xl shadow-amber-50 relative overflow-hidden ring-4 ring-amber-50/50">
                    <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                        <span className="text-9xl">⏳</span>
                    </div>

                    <h2 className="text-2xl font-black text-amber-800 mb-10 flex items-center uppercase tracking-tight">
                        <span className="mr-4 bg-amber-100 p-2 rounded-xl">🛡️</span>
                        Files d'attente pour validation
                    </h2>

                    <div className="space-y-12">
                        {/* 1. COURS EN ATTENTE */}
                        {courses.some(c => !c.is_approved) && (
                            <div>
                                <h3 className="text-[10px] font-black text-amber-600 uppercase tracking-[0.2em] mb-6 flex items-center">
                                    Programmes non vérifiés ({courses.filter(c => !c.is_approved).length})
                                </h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                                    {courses.filter(c => !c.is_approved).map(course => (
                                        <div key={course.id} className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300">
                                            <h3 className="font-black text-gray-900 mb-1 leading-tight">{course.title}</h3>
                                            <p className="text-[10px] uppercase font-bold text-gray-400 mb-6 tracking-wide italic">Par : {course.professor?.name}</p>

                                            <div className="flex flex-col gap-3">
                                                <button
                                                    onClick={async () => {
                                                        if (window.confirm('Confirmer l’approbation de ce cours ?')) {
                                                            try {
                                                                await courseService.approve(course.id);
                                                                loadData();
                                                                setMessage({ type: 'success', text: 'Cours officiellement validé !' });
                                                            } catch (e) { alert('Erreur d’approbation'); }
                                                        }
                                                    }}
                                                    className="w-full bg-green-500 text-white text-[10px] py-3 rounded-xl font-black uppercase tracking-widest hover:bg-green-600 transition shadow-lg shadow-green-50"
                                                >
                                                    Approuver le Cours
                                                </button>
                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={async () => {
                                                            if (window.confirm('REJET : Supprimer définitivement cette demande ?')) {
                                                                try {
                                                                    await courseService.delete(course.id);
                                                                    loadData();
                                                                    setMessage({ type: 'success', text: 'Demande de cours rejetée.' });
                                                                } catch (e) { alert('Erreur de suppression'); }
                                                            }
                                                        }}
                                                        className="flex-1 bg-red-50 text-red-500 text-[10px] py-3 rounded-xl font-black uppercase tracking-widest hover:bg-red-100 transition"
                                                    >
                                                        Rejeter
                                                    </button>
                                                    <Link
                                                        to={`/course/${course.id}`}
                                                        className="flex-1 bg-gray-50 text-gray-500 text-[10px] py-3 rounded-xl font-black uppercase tracking-widest text-center hover:bg-gray-100 transition"
                                                    >
                                                        Aperçu
                                                    </Link>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* 2. QUIZ EN ATTENTE */}
                        {quizzes.some(q => !q.is_approved) && (
                            <div className="pt-8 border-t border-amber-100">
                                <h3 className="text-[10px] font-black text-amber-600 uppercase tracking-[0.2em] mb-6 flex items-center">
                                    Quiz non vérifiés ({quizzes.filter(q => !q.is_approved).length})
                                </h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                                    {quizzes.filter(q => !q.is_approved).map(quiz => (
                                        <div key={quiz.id} className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300">
                                            <h3 className="font-black text-gray-900 truncate mb-1 leading-tight">{quiz.title}</h3>
                                            <p className="text-[10px] text-primary-500 font-black uppercase tracking-widest mb-1 italic">Cours : {quiz.chapter?.course?.title}</p>
                                            <p className="text-[10px] text-gray-300 font-bold uppercase tracking-tighter mb-6">Auteur : {quiz.chapter?.course?.professor?.name}</p>

                                            <div className="flex flex-col gap-3">
                                                <button
                                                    onClick={async () => {
                                                        if (window.confirm('Confirmer l’approbation de ce quiz ?')) {
                                                            try {
                                                                await quizService.approve(quiz.id);
                                                                loadData();
                                                                setMessage({ type: 'success', text: 'Quiz officiellement validé !' });
                                                            } catch (e) { alert('Erreur'); }
                                                        }
                                                    }}
                                                    className="w-full bg-green-500 text-white text-[10px] py-3 rounded-xl font-black uppercase tracking-widest hover:bg-green-600 transition shadow-lg shadow-green-50"
                                                >
                                                    Valider le Quiz
                                                </button>
                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={async () => {
                                                            if (window.confirm('REJET : Supprimer définitivement ce quiz ?')) {
                                                                try {
                                                                    await quizService.delete(quiz.id);
                                                                    loadData();
                                                                    setMessage({ type: 'success', text: 'Demande de quiz supprimée.' });
                                                                } catch (e) { alert('Erreur'); }
                                                            }
                                                        }}
                                                        className="flex-1 bg-red-50 text-red-500 text-[10px] py-3 rounded-xl font-black uppercase tracking-widest hover:bg-red-100 transition"
                                                    >
                                                        Effacer
                                                    </button>
                                                    <Link to={`/quiz/${quiz.id}`} className="flex-1 bg-gray-50 text-gray-500 text-[10px] py-3 rounded-xl font-black uppercase tracking-widest text-center hover:bg-gray-100 transition">
                                                        Aperçu
                                                    </Link>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* GRILLE DES COURS ACTIFS (APPROUVÉS OU BROUILLONS) */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10 mb-20">
                {courses.map((course) => (
                    <div key={course.id} className="group bg-white rounded-[2rem] shadow-xl overflow-hidden border border-gray-50 flex flex-col hover:shadow-[0_20px_50px_rgba(0,0,0,0.1)] transition-all duration-500 transform hover:-translate-y-2">
                        {/* Image de couverture avec badges */}
                        <div className="h-56 bg-gray-100 relative overflow-hidden">
                            {course.thumbnail ? (
                                <img src={course.thumbnail} alt={course.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary-50 to-primary-100 text-6xl">
                                    📖
                                </div>
                            )}

                            {/* Système de badges dynamiques */}
                            <div className="absolute top-6 right-6 flex flex-col items-end space-y-2">
                                <span className={`px-4 py-1.5 text-[9px] font-black uppercase tracking-widest rounded-full shadow-lg ${course.status === 'published' ? 'bg-green-500 text-white' : 'bg-amber-500 text-white'
                                    }`}>
                                    {course.status === 'published' ? 'En Ligne' : 'Mode Brouillon'}
                                </span>
                                {!course.is_approved && (
                                    <span className="px-4 py-1.5 text-[9px] font-black uppercase tracking-widest rounded-full shadow-lg bg-red-500 text-white animate-pulse">
                                        Validation Requise ⏳
                                    </span>
                                )}
                                {course.is_approved && (
                                    <span className="px-4 py-1.5 text-[9px] font-black uppercase tracking-widest rounded-full shadow-lg bg-blue-500 text-white">
                                        Vérifié ✓
                                    </span>
                                )}
                            </div>
                        </div>

                        {/* Corps de la carte */}
                        <div className="p-8 flex-grow">
                            <h3 className="text-xl font-black text-gray-900 mb-3 line-clamp-1 uppercase tracking-tight">{course.title}</h3>
                            <p className="text-gray-400 text-sm line-clamp-2 mb-8 h-10 font-medium leading-relaxed">{course.description}</p>

                            <div className="flex flex-wrap gap-3">
                                <Link
                                    to={`/student-progress/${course.id}`}
                                    className="bg-primary-600 text-white text-[9px] px-5 py-2.5 rounded-xl font-black uppercase tracking-widest hover:bg-primary-700 transition-all flex items-center shadow-md shadow-primary-50"
                                >
                                    <span className="mr-2">📊</span> Tableau de bord
                                </Link>
                                <button
                                    onClick={() => handleOpenChapterModal(course)}
                                    className="bg-amber-100 text-amber-700 text-[9px] px-5 py-2.5 rounded-xl font-black uppercase tracking-widest hover:bg-amber-200 transition-all flex items-center border border-amber-200"
                                >
                                    <span className="mr-2">📖</span> Chapitres
                                </button>
                                <button
                                    onClick={() => handleOpenModal(course)}
                                    className="bg-gray-800 text-white text-[9px] px-5 py-2.5 rounded-xl font-black uppercase tracking-widest hover:bg-black transition-all flex items-center shadow-md"
                                >
                                    <span className="mr-2">✏️</span> Éditer
                                </button>
                            </div>
                        </div>

                        {/* Pied de carte avec liens rapides */}
                        <div className="px-8 py-5 bg-gray-50 border-t border-gray-100 flex justify-between items-center">
                            <Link to={`/course/${course.id}`} className="text-primary-600 hover:text-primary-800 text-[10px] font-black uppercase tracking-widest flex items-center group/link">
                                Voir le contenu <span className="ml-2 group-hover/link:translate-x-1 transition-transform">→</span>
                            </Link>
                            <button
                                onClick={() => handleDelete(course.id)}
                                className="text-red-400 hover:text-red-600 text-[10px] font-black uppercase tracking-widest transition-colors"
                            >
                                Supprimer
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {/* SECTION DE GESTION DES EXAMENS (QUIZ) */}
            <div className="mb-8 border-l-8 border-amber-500 pl-6">
                <h2 className="text-3xl font-black text-gray-900 uppercase tracking-tight">Gestion des Quiz</h2>
                <p className="mt-1 text-gray-500 font-medium italic">Vérifiez les évaluations rattachées à vos modules.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                {quizzes.map((quiz) => (
                    <div key={quiz.id} className="bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100 flex flex-col hover:shadow-2xl transition duration-300 p-8">
                        <div className="flex justify-between items-start mb-6">
                            <div className="w-14 h-14 bg-amber-50 rounded-2xl flex items-center justify-center text-3xl shadow-inner text-amber-500">
                                📝
                            </div>
                            <div className="flex flex-col items-end space-y-2">
                                {!quiz.is_approved && (
                                    <span className="px-3 py-1.5 text-[9px] font-black rounded-full shadow-sm bg-amber-500 text-white uppercase tracking-widest">
                                        En Examen ⏳
                                    </span>
                                )}
                                {quiz.is_approved && (
                                    <span className="px-3 py-1.5 text-[9px] font-black rounded-full shadow-sm bg-primary-600 text-white uppercase tracking-widest">
                                        Opérationnel ✅
                                    </span>
                                )}
                            </div>
                        </div>

                        <h3 className="text-lg font-black text-gray-900 mb-1 line-clamp-1 uppercase tracking-tight">{quiz.title}</h3>
                        <p className="text-[10px] text-primary-600 font-black uppercase tracking-[0.1em] mb-4">Module : {quiz.chapter?.course?.title}</p>
                        <p className="text-gray-400 text-xs line-clamp-3 mb-8 flex-grow font-medium leading-relaxed">{quiz.description || "Aucune description fournie pour ce test d'évaluation."}</p>

                        <div className="mt-auto pt-6 border-t border-gray-50 flex justify-between items-center">
                            <Link to={`/quiz/${quiz.id}`} className="bg-gray-100 text-gray-600 text-[10px] px-6 py-2.5 rounded-xl font-black uppercase tracking-widest hover:bg-gray-200 transition">
                                Tester le Quiz
                            </Link>
                            <button
                                onClick={() => alert('Veuillez contacter l\'admin pour modifier un quiz approuvé.')}
                                className="text-primary-600 text-[10px] font-black uppercase tracking-widest hover:underline"
                            >
                                Options
                            </button>
                        </div>
                    </div>
                ))}

                {/* État vide pour les quiz */}
                {quizzes.length === 0 && (
                    <div className="col-span-full py-20 text-center bg-gray-50 rounded-[2.5rem] border-4 border-dashed border-gray-100">
                        <span className="text-6xl block mb-6 opacity-20">📭</span>
                        <p className="text-gray-400 font-black uppercase tracking-widest text-sm">Aucun quiz n'a encore été élaboré.</p>
                        <p className="text-xs text-gray-300 font-bold mt-2">Commencez par créer un cours puis ajoutez des quiz à vos chapitres.</p>
                    </div>
                )}
            </div>

            {/* FENÊTRE SURGISSANTE (MODAL) : FORMULAIRE DE COURS */}
            {showModal && (
                <div className="fixed inset-0 bg-gray-900/60 flex items-center justify-center p-4 z-50 backdrop-blur-md">
                    <div className="bg-white rounded-3xl max-w-2xl w-full p-10 shadow-2xl overflow-y-auto max-h-[90vh] border border-gray-100">
                        <div className="flex justify-between items-center mb-10">
                            <h2 className="text-2xl font-black text-gray-900 uppercase tracking-tighter">
                                {editingCourse ? '✏️ Édition du programme' : '➕ Nouveau Programme'}
                            </h2>
                            <button onClick={() => setShowModal(false)} className="text-gray-300 hover:text-red-500 transition-colors text-3xl font-light">
                                &times;
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-8">
                            {/* Titre */}
                            <div>
                                <label className="block text-[10px] font-black uppercase text-gray-400 tracking-widest mb-3">Titre de la formation</label>
                                <input
                                    type="text"
                                    required
                                    value={formData.title}
                                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                    className="w-full bg-gray-50 border-gray-100 rounded-2xl px-5 py-4 text-sm font-bold focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 outline-none transition-all"
                                    placeholder="Ex: Masterclass sur le Design Moderne"
                                />
                            </div>

                            {/* Description */}
                            <div>
                                <label className="block text-[10px] font-black uppercase text-gray-400 tracking-widest mb-3">Objectifs pédagogiques</label>
                                <textarea
                                    required
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    rows="4"
                                    className="w-full bg-gray-50 border-gray-100 rounded-2xl px-5 py-4 text-sm font-bold focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 outline-none transition-all"
                                    placeholder="Détaillez le contenu et les compétences visées..."
                                ></textarea>
                            </div>

                            {/* Niveau et Durée */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-[10px] font-black uppercase text-gray-400 tracking-widest mb-3">Public Cible</label>
                                    <select
                                        value={formData.level}
                                        onChange={(e) => setFormData({ ...formData, level: e.target.value })}
                                        className="w-full bg-gray-50 border-gray-100 rounded-2xl px-5 py-4 text-sm font-bold focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 outline-none transition-all"
                                    >
                                        <option value="beginner">Débutant (Introduction)</option>
                                        <option value="intermediate">Intermédiaire (Pratique)</option>
                                        <option value="advanced">Avancé (Expertise)</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-[10px] font-black uppercase text-gray-400 tracking-widest mb-3">Estimation du temps (heures)</label>
                                    <input
                                        type="number"
                                        value={formData.duration_hours}
                                        onChange={(e) => setFormData({ ...formData, duration_hours: e.target.value })}
                                        className="w-full bg-gray-50 border-gray-100 rounded-2xl px-5 py-4 text-sm font-bold focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 outline-none transition-all"
                                        placeholder="Ex: 15"
                                    />
                                </div>
                            </div>

                            {/* Image de couverture */}
                            <div>
                                <label className="block text-[10px] font-black uppercase text-gray-400 tracking-widest mb-3">Lien de l'image (Poster)</label>
                                <input
                                    type="url"
                                    value={formData.thumbnail}
                                    onChange={(e) => setFormData({ ...formData, thumbnail: e.target.value })}
                                    className="w-full bg-gray-50 border-gray-100 rounded-2xl px-5 py-4 text-sm font-bold focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 outline-none transition-all"
                                    placeholder="https://images.unsplash.com/..."
                                />
                            </div>

                            {/* Publication */}
                            <div>
                                <label className="block text-[10px] font-black uppercase text-gray-400 tracking-widest mb-4">Visibilité du cours</label>
                                <div className="flex space-x-6">
                                    <label className="flex items-center cursor-pointer group">
                                        <input
                                            type="radio"
                                            name="status"
                                            value="draft"
                                            checked={formData.status === 'draft'}
                                            onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                                            className="w-5 h-5 text-amber-500 border-gray-200 focus:ring-amber-500"
                                        />
                                        <span className="ml-3 text-sm font-black uppercase tracking-widest text-gray-400 group-checked:text-amber-500">Brouillon</span>
                                    </label>
                                    <label className="flex items-center cursor-pointer group">
                                        <input
                                            type="radio"
                                            name="status"
                                            value="published"
                                            checked={formData.status === 'published'}
                                            onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                                            className="w-5 h-5 text-green-500 border-gray-200 focus:ring-green-500"
                                        />
                                        <span className="ml-3 text-sm font-black uppercase tracking-widest text-gray-400 group-checked:text-green-500">Public</span>
                                    </label>
                                </div>
                            </div>

                            {/* Actions du formulaire */}
                            <div className="flex justify-end space-x-4 mt-12 pt-8 border-t border-gray-50 font-black uppercase tracking-widest text-[10px]">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="px-8 py-4 text-gray-400 hover:text-gray-600 transition-colors"
                                >
                                    Annuler
                                </button>
                                <button
                                    type="submit"
                                    className="px-10 py-4 bg-primary-600 text-white rounded-2xl hover:bg-primary-700 transition shadow-xl shadow-primary-100"
                                >
                                    {editingCourse ? 'Mettre à jour' : 'Lancer le cours'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
            {/* FENÊTRE SURGISSANTE (MODAL) : FORMULAIRE DE QUIZ */}
            {showQuizModal && (
                <div className="fixed inset-0 bg-gray-900/60 flex items-center justify-center p-4 z-50 backdrop-blur-md">
                    <div className="bg-white rounded-3xl max-w-2xl w-full p-10 shadow-2xl overflow-y-auto max-h-[90vh] border border-gray-100">
                        <div className="flex justify-between items-center mb-10">
                            <h2 className="text-2xl font-black text-gray-900 uppercase tracking-tighter">📝 Élaboration d'un Quiz</h2>
                            <button onClick={() => setShowQuizModal(false)} className="text-gray-300 hover:text-red-500 transition-colors text-3xl font-light">
                                &times;
                            </button>
                        </div>

                        <form onSubmit={handleQuizSubmit} className="space-y-8">
                            {/* Sélection du Cours et Chapitre */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-[10px] font-black uppercase text-gray-400 tracking-widest mb-3">Cours support</label>
                                    <select
                                        required
                                        value={quizFormData.course_id}
                                        onChange={(e) => handleCourseChangeForQuiz(e.target.value)}
                                        className="w-full bg-gray-50 border-gray-100 rounded-2xl px-5 py-4 text-sm font-bold focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 outline-none transition-all"
                                    >
                                        <option value="">Choisir un cours</option>
                                        {courses.map(course => (
                                            <option key={course.id} value={course.id}>{course.title}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-[10px] font-black uppercase text-gray-400 tracking-widest mb-3">Chapitre lié</label>
                                    <select
                                        required
                                        disabled={!quizFormData.course_id}
                                        value={quizFormData.chapter_id}
                                        onChange={(e) => setQuizFormData({ ...quizFormData, chapter_id: e.target.value })}
                                        className="w-full bg-gray-50 border-gray-100 rounded-2xl px-5 py-4 text-sm font-bold focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 outline-none transition-all disabled:bg-gray-100 disabled:opacity-50"
                                    >
                                        <option value="">Choisir un chapitre</option>
                                        {availableChapters.map(chapter => (
                                            <option key={chapter.id} value={chapter.id}>{chapter.title}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            {/* Titre du Quiz */}
                            <div>
                                <label className="block text-[10px] font-black uppercase text-gray-400 tracking-widest mb-3">Titre de l'évaluation</label>
                                <input
                                    type="text"
                                    required
                                    value={quizFormData.title}
                                    onChange={(e) => setQuizFormData({ ...quizFormData, title: e.target.value })}
                                    className="w-full bg-gray-50 border-gray-100 rounded-2xl px-5 py-4 text-sm font-bold focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 outline-none transition-all"
                                    placeholder="Ex: Quiz de validation - Fondamentaux"
                                />
                            </div>

                            {/* Description */}
                            <div>
                                <label className="block text-[10px] font-black uppercase text-gray-400 tracking-widest mb-3">Consignes (optionnel)</label>
                                <textarea
                                    value={quizFormData.description}
                                    onChange={(e) => setQuizFormData({ ...quizFormData, description: e.target.value })}
                                    rows="3"
                                    className="w-full bg-gray-50 border-gray-100 rounded-2xl px-5 py-4 text-sm font-bold focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 outline-none transition-all"
                                    placeholder="Expliquez brièvement le but de ce quiz..."
                                ></textarea>
                            </div>

                            {/* Score et Temps */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-[10px] font-black uppercase text-gray-400 tracking-widest mb-3">Seuil de réussite (%)</label>
                                    <input
                                        type="number"
                                        required
                                        min="0"
                                        max="100"
                                        value={quizFormData.passing_score}
                                        onChange={(e) => setQuizFormData({ ...quizFormData, passing_score: e.target.value })}
                                        className="w-full bg-gray-50 border-gray-100 rounded-2xl px-5 py-4 text-sm font-bold focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 outline-none transition-all"
                                    />
                                </div>
                                <div>
                                    <label className="block text-[10px] font-black uppercase text-gray-400 tracking-widest mb-3">Durée allouée (min)</label>
                                    <input
                                        type="number"
                                        required
                                        min="1"
                                        value={quizFormData.time_limit_minutes}
                                        onChange={(e) => setQuizFormData({ ...quizFormData, time_limit_minutes: e.target.value })}
                                        className="w-full bg-gray-50 border-gray-100 rounded-2xl px-5 py-4 text-sm font-bold focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 outline-none transition-all"
                                    />
                                </div>
                            </div>

                            {/* Actions du formulaire */}
                            <div className="flex justify-end space-x-4 mt-12 pt-8 border-t border-gray-50 font-black uppercase tracking-widest text-[10px]">
                                <button
                                    type="button"
                                    onClick={() => setShowQuizModal(false)}
                                    className="px-8 py-4 text-gray-400 hover:text-gray-600 transition-colors"
                                >
                                    Fermer
                                </button>
                                <button
                                    type="submit"
                                    className="px-10 py-4 bg-amber-500 text-white rounded-2xl hover:bg-amber-600 transition shadow-xl shadow-amber-100"
                                >
                                    Générer le quiz
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
            {/* MODAL : GESTION DES CHAPITRES */}
            {showChapterModal && (
                <div className="fixed inset-0 bg-gray-900/60 flex items-center justify-center p-4 z-50 backdrop-blur-md">
                    <div className="bg-white rounded-[2.5rem] max-w-4xl w-full p-10 shadow-2xl overflow-y-auto max-h-[90vh] border border-gray-100">
                        <div className="flex justify-between items-center mb-8">
                            <div>
                                <h2 className="text-2xl font-black text-gray-900 uppercase tracking-tighter">📖 Gestion des Chapitres</h2>
                                <p className="text-sm font-bold text-primary-500 uppercase tracking-widest mt-1">{selectedCourseForChapters?.title}</p>
                            </div>
                            <button onClick={() => setShowChapterModal(false)} className="text-gray-300 hover:text-red-500 transition-colors text-3xl font-light">
                                &times;
                            </button>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                            {/* Liste des chapitres existants */}
                            <div className="space-y-4">
                                <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 mb-6 flex items-center">
                                    <span className="mr-3 bg-gray-100 p-2 rounded-lg">📋</span> Chapitres Actuels
                                </h3>
                                {isChapterLoading ? (
                                    <div className="animate-pulse flex space-x-4 p-4 bg-gray-50 rounded-2xl">
                                        <div className="rounded-full bg-gray-200 h-10 w-10"></div>
                                        <div className="flex-1 space-y-4 py-1">
                                            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                                            <div className="h-4 bg-gray-200 rounded"></div>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="max-h-[400px] overflow-y-auto pr-2 space-y-3">
                                        {chapters.map((ch, idx) => (
                                            <div key={ch.id} className="group bg-gray-50/50 p-4 rounded-2xl border border-gray-100 items-center flex justify-between hover:bg-white hover:shadow-xl hover:border-primary-100 transition-all cursor-default">
                                                <div className="flex items-center">
                                                    <span className="w-8 h-8 bg-white rounded-lg flex items-center justify-center text-xs font-black text-primary-600 shadow-sm mr-4 border border-gray-100 group-hover:bg-primary-600 group-hover:text-white transition-colors">{idx + 1}</span>
                                                    <div>
                                                        <p className="text-sm font-black text-gray-800 line-clamp-1">{ch.title}</p>
                                                        <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest mt-0.5">{ch.duration_minutes} min • Ordre: {ch.order}</p>
                                                    </div>
                                                </div>
                                                <div className="flex space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <button
                                                        onClick={() => setChapterFormData({
                                                            id: ch.id,
                                                            title: ch.title,
                                                            content: ch.content,
                                                            video_url: ch.video_url || '',
                                                            duration_minutes: ch.duration_minutes || 15,
                                                            order: ch.order
                                                        })}
                                                        className="p-2 text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                                                    >
                                                        ✏️
                                                    </button>
                                                    <button
                                                        onClick={() => handleDeleteChapter(ch.id)}
                                                        className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                                    >
                                                        🗑️
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                        {chapters.length === 0 && (
                                            <div className="text-center py-10 text-gray-300 font-black uppercase text-[10px] tracking-widest italic border-2 border-dashed border-gray-100 rounded-2xl">
                                                Aucun chapitre ajouté pour le moment.
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>

                            {/* Formulaire Ajout/Édition */}
                            <div className="bg-gray-50/30 p-8 rounded-[2rem] border border-gray-100">
                                <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 mb-8">
                                    {chapterFormData.id ? '✏️ Éditer le Chapitre' : '➕ Nouveau Chapitre'}
                                </h3>
                                <form onSubmit={handleChapterSubmit} className="space-y-6">
                                    <div>
                                        <label className="block text-[9px] font-black uppercase text-gray-400 tracking-widest mb-2">Titre de la leçon</label>
                                        <input
                                            type="text"
                                            required
                                            value={chapterFormData.title}
                                            onChange={(e) => setChapterFormData({ ...chapterFormData, title: e.target.value })}
                                            className="w-full bg-white border-gray-100 rounded-xl px-4 py-3 text-sm font-bold focus:ring-4 focus:ring-primary-100 outline-none transition-all"
                                            placeholder="Ex: Fondamentaux de React"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-[9px] font-black uppercase text-gray-400 tracking-widest mb-2">Contenu didactique</label>
                                        <textarea
                                            required
                                            rows="4"
                                            value={chapterFormData.content}
                                            onChange={(e) => setChapterFormData({ ...chapterFormData, content: e.target.value })}
                                            className="w-full bg-white border-gray-100 rounded-xl px-4 py-3 text-sm font-bold focus:ring-4 focus:ring-primary-100 outline-none transition-all"
                                            placeholder="Texte du cours, liens extérieurs..."
                                        ></textarea>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-[9px] font-black uppercase text-gray-400 tracking-widest mb-2">Durée (min)</label>
                                            <input
                                                type="number"
                                                value={chapterFormData.duration_minutes}
                                                onChange={(e) => setChapterFormData({ ...chapterFormData, duration_minutes: e.target.value })}
                                                className="w-full bg-white border-gray-100 rounded-xl px-4 py-3 text-sm font-bold focus:ring-4 focus:ring-primary-100 outline-none transition-all"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-[9px] font-black uppercase text-gray-400 tracking-widest mb-2">Position</label>
                                            <input
                                                type="number"
                                                value={chapterFormData.order}
                                                onChange={(e) => setChapterFormData({ ...chapterFormData, order: e.target.value })}
                                                className="w-full bg-white border-gray-100 rounded-xl px-4 py-3 text-sm font-bold focus:ring-4 focus:ring-primary-100 outline-none transition-all"
                                                placeholder="Ordre"
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-[9px] font-black uppercase text-gray-400 tracking-widest mb-2">URL Vidéo (Optionnel)</label>
                                        <input
                                            type="url"
                                            value={chapterFormData.video_url}
                                            onChange={(e) => setChapterFormData({ ...chapterFormData, video_url: e.target.value })}
                                            className="w-full bg-white border-gray-100 rounded-xl px-4 py-3 text-sm font-bold focus:ring-4 focus:ring-primary-100 outline-none transition-all"
                                            placeholder="https://youtube.com/..."
                                        />
                                    </div>
                                    <div className="flex space-x-3 pt-4">
                                        {chapterFormData.id && (
                                            <button
                                                type="button"
                                                onClick={() => setChapterFormData({ id: null, title: '', content: '', video_url: '', duration_minutes: 15, order: '' })}
                                                className="flex-1 px-4 py-3 text-[10px] font-black uppercase tracking-widest text-gray-400 hover:text-gray-600 transition-colors"
                                            >
                                                Annuler
                                            </button>
                                        )}
                                        <button
                                            type="submit"
                                            className="flex-[2] bg-primary-600 text-white rounded-xl py-3 text-[10px] font-black uppercase tracking-widest hover:bg-primary-700 transition shadow-lg shadow-primary-50"
                                        >
                                            {chapterFormData.id ? 'Sauvegarder' : 'Ajouter au cours'}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ManageCourses;

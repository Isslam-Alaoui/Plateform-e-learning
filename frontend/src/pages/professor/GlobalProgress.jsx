// SUIVI GLOBAL DES ÉTUDIANTS : Vision d'ensemble pour les Professeurs et Admins
// Ce composant permet de visualiser la progression de chaque élève sur tous les cours gérés.

import React, { useState, useEffect } from 'react';
import api from '../../services/api';

const GlobalProgress = () => {
    // États pour le stockage et le filtrage des données
    const [courses, setCourses] = useState([]); // Liste des cours avec données de progression imbriquées
    const [loading, setLoading] = useState(true);
    const [selectedCourseId, setSelectedCourseId] = useState('all'); // Filtre actif (ID du cours ou 'all')

    // Initialisation au montage du composant
    useEffect(() => {
        loadData();
    }, []);

    /**
     * CHARGEMENT DES STATISTIQUES DEPUIS L'API
     */
    const loadData = async () => {
        try {
            // Appel à l'endpoint spécifique qui agrège les données de progression
            const response = await api.get('/progress/global');
            setCourses(response.data);
            setLoading(false);
        } catch (error) {
            console.error('Erreur lors du chargement du suivi global:', error);
            setLoading(false);
        }
    };

    // Écran de chargement esthétique
    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary-600 mx-auto"></div>
                    <p className="mt-4 text-gray-500 font-black uppercase tracking-widest text-[10px]">Analyse des données en cours...</p>
                </div>
            </div>
        );
    }

    // Logique de filtrage : On affiche soit tous les cours, soit un cours précis
    const filteredCourses = selectedCourseId === 'all'
        ? courses
        : courses.filter(c => c.id.toString() === selectedCourseId);

    return (
        <div className="min-h-screen bg-gray-50 py-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

                {/* EN-TÊTE ET FILTRES */}
                <div className="mb-12 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
                    <div>
                        <h1 className="text-3xl font-black text-gray-900 uppercase tracking-tighter">Suivi Global</h1>
                        <p className="mt-1 text-gray-500 font-medium">Analyse granulaire de la progression par cours, chapitre et quiz.</p>
                    </div>

                    <div className="flex items-center space-x-4 bg-white p-3 rounded-2xl shadow-sm border border-gray-100">
                        <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest ml-2">Filtrer l'affichage :</label>
                        <select
                            className="rounded-xl border-none bg-gray-50 py-2.5 px-6 text-sm font-bold focus:ring-4 focus:ring-primary-500/10 transition-all outline-none"
                            value={selectedCourseId}
                            onChange={(e) => setSelectedCourseId(e.target.value)}
                        >
                            <option value="all">Tous les programmes</option>
                            {courses.map(course => (
                                <option key={course.id} value={course.id}>{course.title}</option>
                            ))}
                        </select>
                    </div>
                </div>

                <div className="space-y-16">
                    {filteredCourses.map((course) => (
                        <div key={course.id} className="bg-white rounded-[2.5rem] shadow-2xl shadow-gray-200/50 overflow-hidden border border-gray-50">

                            {/* ENTÊTE DE LA CARTE DE COURS */}
                            <div className="bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 px-8 py-6">
                                <h2 className="text-xl font-black text-white flex items-center uppercase tracking-tight">
                                    <span className="mr-4 bg-white/10 p-2.5 rounded-2xl">📘</span> {course.title}
                                    <span className="ml-4 text-[9px] bg-primary-500/20 border border-primary-500/30 px-3 py-1.5 rounded-full text-primary-200 font-black tracking-widest">
                                        {course.students.length} PARTICIPANTS
                                    </span>
                                </h2>
                            </div>

                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-100">
                                    <thead className="bg-gray-50/50">
                                        <tr>
                                            <th className="px-8 py-5 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest">Étudiant</th>
                                            <th className="px-8 py-5 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest">Moyenne Globale</th>
                                            <th className="px-8 py-5 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest">Parcours Détallé</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-50">
                                        {course.students.map((student) => (
                                            <tr key={student.id} className="hover:bg-gray-50/80 transition-colors group">
                                                {/* Identité de l'apprenant */}
                                                <td className="px-8 py-6 whitespace-nowrap">
                                                    <div className="text-sm font-black text-gray-900 uppercase tracking-tight group-hover:text-primary-600 transition-colors">{student.name}</div>
                                                    <div className="text-[10px] text-gray-400 font-bold">{student.email}</div>
                                                </td>

                                                {/* Barre de progression visuelle */}
                                                <td className="px-8 py-6 whitespace-nowrap">
                                                    <div className="flex items-center space-x-4">
                                                        <div className="w-28 bg-gray-100 rounded-full h-2 shadow-inner overflow-hidden">
                                                            <div
                                                                className={`h-2 rounded-full transition-all duration-1000 ${student.progress_percentage === 100 ? 'bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.3)]' : 'bg-primary-600'}`}
                                                                style={{ width: `${student.progress_percentage}%` }}
                                                            ></div>
                                                        </div>
                                                        <span className="text-xs font-black text-gray-700">{student.progress_percentage}%</span>
                                                    </div>
                                                </td>

                                                {/* Statut par chapitre et résultats de Quiz */}
                                                <td className="px-8 py-6">
                                                    <div className="flex flex-wrap gap-2.5">
                                                        {student.chapters_detail.map((chap, idx) => (
                                                            <div
                                                                key={idx}
                                                                className={`flex items-center p-2.5 rounded-xl border text-[9px] font-black uppercase tracking-tight transition-all shadow-sm ${chap.completed
                                                                    ? 'bg-green-50 border-green-100 text-green-700 shadow-green-100/20'
                                                                    : 'bg-gray-50 border-gray-100 text-gray-400 opacity-60'
                                                                    }`}
                                                                title={chap.chapter_title}
                                                            >
                                                                <span className="mr-2 text-xs">{chap.completed ? '✅' : '⚪'}</span>
                                                                <span className="max-w-[120px] truncate">{chap.chapter_title}</span>

                                                                {/* Résultat du Quiz s'il existe pour ce chapitre */}
                                                                {chap.quiz && (
                                                                    <div className={`ml-3 px-2 py-1 rounded-lg border text-[8px] font-black ${chap.quiz.passed
                                                                        ? 'bg-white border-green-200 text-green-600'
                                                                        : chap.quiz.score !== null
                                                                            ? 'bg-white border-red-200 text-red-500'
                                                                            : 'bg-white border-gray-200 text-gray-400'
                                                                        }`}>
                                                                        {chap.quiz.score !== null ? `SCO: ${chap.quiz.score}/${chap.quiz.total}` : 'QUIZ: ⛔'}
                                                                    </div>
                                                                )}
                                                            </div>
                                                        ))}
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}

                                        {/* Cas : Aucun étudiant inscrit */}
                                        {course.students.length === 0 && (
                                            <tr>
                                                <td colSpan="3" className="px-8 py-12 text-center text-gray-300 font-bold italic text-sm uppercase tracking-widest">
                                                    Aucun étudiant n'a encore rejoint ce programme.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    ))}

                    {/* Cas : Aucun cours géré */}
                    {filteredCourses.length === 0 && (
                        <div className="bg-white rounded-[3rem] p-24 text-center shadow-2xl border border-gray-50">
                            <div className="text-8xl mb-8 grayscale opacity-20">📂</div>
                            <h3 className="text-2xl font-black text-gray-900 uppercase tracking-tighter">Registre Vide</h3>
                            <p className="text-gray-400 mt-4 font-medium max-w-md mx-auto">Créez votre premier cours et invitez des étudiants pour commencer le suivi.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default GlobalProgress;

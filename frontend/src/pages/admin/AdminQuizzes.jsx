// ADMIN QUIZZES : Permet à l'administrateur de suivre les résultats de tous les étudiants
// Cette vue affiche les tentatives de quiz, les scores et si le seuil de réussite a été atteint.

import React, { useState, useEffect } from 'react';
import api from '../../services/api';

const AdminQuizzes = () => {
    const [attempts, setAttempts] = useState([]); // État pour stocker toutes les tentatives de quiz
    const [loading, setLoading] = useState(true);

    // Chargement des données au montage du composant
    useEffect(() => {
        loadAttempts();
    }, []);

    /**
     * RÉCUPÉRATION DES TENTATIVES
     * Note: On utilise directement 'api' (axios) car ce endpoint est spécifique admin
     */
    const loadAttempts = async () => {
        try {
            const response = await api.get('/quizzes/all-attempts');
            setAttempts(response.data);
        } catch (error) {
            console.error('Erreur lors du chargement des tentatives de quiz:', error);
        } finally {
            setLoading(false);
        }
    };

    // Écran de chargement simple pour l'admin
    if (loading) return (
        <div className="p-20 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
            <p className="mt-4 text-gray-500 font-medium italic">Analyse des scores en cours...</p>
        </div>
    );

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

            {/* Titre de la page */}
            <div className="mb-10 border-b border-gray-100 pb-6">
                <h1 className="text-3xl font-black text-gray-900 uppercase tracking-tighter flex items-center">
                    <span className="mr-4 bg-primary-100 p-3 rounded-2xl shadow-sm">📝</span>
                    Résultats des Quiz
                </h1>
                <p className="mt-2 text-gray-400 font-bold uppercase text-[10px] tracking-widest pl-2">
                    Historique complet des tentatives de quiz par étudiant
                </p>
            </div>

            {/* Tableau des résultats */}
            <div className="bg-white shadow-2xl rounded-2xl overflow-hidden border border-gray-100 ring-8 ring-gray-50/50">
                <table className="min-w-full divide-y divide-gray-100">
                    <thead className="bg-gray-50/50 uppercase text-[10px] font-black text-gray-400 tracking-widest">
                        <tr>
                            <th className="px-6 py-5 text-left">Étudiant</th>
                            <th className="px-6 py-5 text-left">Formation / Module</th>
                            <th className="px-6 py-5 text-center">Score Obtenu</th>
                            <th className="px-6 py-5 text-center">Statut</th>
                            <th className="px-6 py-5 text-center">Date</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-50">
                        {attempts.map((att) => (
                            <tr key={att.id} className="hover:bg-primary-50/30 transition-all duration-200">
                                {/* Colonne Étudiant */}
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="text-sm font-black text-gray-900">{att.user.name}</div>
                                    <div className="text-[10px] font-medium text-gray-400 uppercase tracking-tight">{att.user.email}</div>
                                </td>

                                {/* Colonne Cours / Chapitre */}
                                <td className="px-6 py-4">
                                    <div className="text-sm text-gray-700 font-bold leading-tight">{att.quiz?.chapter?.course?.title}</div>
                                    <div className="text-[10px] text-primary-500 font-black uppercase tracking-widest mt-1 opacity-70">
                                        Chapitre : {att.quiz?.chapter?.title}
                                    </div>
                                </td>

                                {/* Colonne Score */}
                                <td className="px-6 py-4 text-center">
                                    <span className="text-sm font-black text-primary-600 bg-primary-50 px-3 py-1.5 rounded-lg border border-primary-100">
                                        {att.score} / {att.total_points}
                                    </span>
                                </td>

                                {/* Colonne Statut (Badge de couleur) */}
                                <td className="px-6 py-4 text-center">
                                    {att.passed ? (
                                        <span className="bg-green-500 text-white text-[9px] px-3 py-1 rounded-full font-black uppercase tracking-widest shadow-lg shadow-green-100">Validé ✓</span>
                                    ) : (
                                        <span className="bg-red-500 text-white text-[9px] px-3 py-1 rounded-full font-black uppercase tracking-widest shadow-lg shadow-red-100">Échec ❌</span>
                                    )}
                                </td>

                                {/* Colonne Date */}
                                <td className="px-6 py-4 text-center text-xs font-bold text-gray-400">
                                    {new Date(att.completed_at).toLocaleDateString('fr-FR', {
                                        day: '2-digit',
                                        month: 'short',
                                        year: 'numeric'
                                    })}
                                </td>
                            </tr>
                        ))}

                        {/* État vide : aucune donnée */}
                        {attempts.length === 0 && (
                            <tr>
                                <td colSpan="5" className="px-6 py-20 text-center">
                                    <div className="text-5xl mb-4 opacity-10">📉</div>
                                    <p className="text-gray-400 font-black uppercase tracking-widest text-xs">
                                        Aucune évaluation n'a été soumise pour le moment.
                                    </p>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default AdminQuizzes;

// SUIVI INDIVIDUEL PAR COURS : Liste des Inscriptions et Certifications
// Ce composant permet au professeur d'analyser la progression des élèves sur un cours spécifique.

import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import api from '../../services/api';

const StudentProgress = () => {
    const { courseId } = useParams(); // Récupération de l'ID du cours depuis l'URL
    const [enrollments, setEnrollments] = useState([]); // Liste des élèves inscrits
    const [loading, setLoading] = useState(true);
    const [course, setCourse] = useState(null); // Détails du cours consulté

    // Recharger les données si l'ID du cours change
    useEffect(() => {
        loadData();
    }, [courseId]);

    /**
     * CHARGEMENT DES DONNÉES D'INSCRIPTION
     */
    const loadData = async () => {
        try {
            // On récupère en parallèle la liste des élèves et les métadonnées du cours
            const [enrollRes, courseRes] = await Promise.all([
                api.get(`/progress/course/${courseId}/students`),
                api.get(`/courses/${courseId}`)
            ]);
            setEnrollments(enrollRes.data);
            setCourse(courseRes.data);
        } catch (error) {
            console.error('Erreur lors du chargement des inscriptions:', error);
        } finally {
            setLoading(false);
        }
    };

    // État de chargement simple
    if (loading) return (
        <div className="p-20 text-center">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-600 mx-auto"></div>
            <p className="mt-4 text-gray-400 font-black uppercase text-[10px] tracking-widest">Récupération des élèves...</p>
        </div>
    );

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">

            {/* EN-TÊTE DE PAGE */}
            <div className="mb-12">
                <h1 className="text-3xl font-black text-gray-900 uppercase tracking-tighter italic">Suivi des Étudiants</h1>
                <p className="text-gray-500 mt-1 font-medium">Programme : <span className="font-black text-primary-600 uppercase underline decoration-primary-200 decoration-4 underline-offset-4">{course?.title}</span></p>
            </div>

            {/* TABLEAU DES ÉTUDIANTS */}
            <div className="bg-white shadow-2xl shadow-gray-200/50 rounded-[2.5rem] overflow-hidden border border-gray-50">
                <table className="min-w-full divide-y divide-gray-100">
                    <thead className="bg-gray-50/50">
                        <tr>
                            <th className="px-8 py-5 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest">Identité de l'élève</th>
                            <th className="px-8 py-5 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest">Progression</th>
                            <th className="px-8 py-5 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest">Inscrit le</th>
                            <th className="px-8 py-5 text-center text-[10px] font-black text-gray-400 uppercase tracking-widest">Certification</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-50 uppercase tracking-tight">
                        {enrollments.map((en) => (
                            <tr key={en.id} className="hover:bg-gray-50/50 transition-colors">
                                {/* Nom et Email */}
                                <td className="px-8 py-6 whitespace-nowrap">
                                    <div className="text-sm font-black text-gray-900">{en.user.name}</div>
                                    <div className="text-[10px] text-gray-400 font-bold">{en.user.email}</div>
                                </td>

                                {/* Barre de progression proportionnelle */}
                                <td className="px-8 py-6 whitespace-nowrap">
                                    <div className="flex items-center space-x-4">
                                        <div className="w-40 bg-gray-100 rounded-full h-2 shadow-inner overflow-hidden">
                                            <div
                                                className={`h-2 rounded-full transition-all duration-700 ${en.progress_percentage === 100 ? 'bg-green-500' : 'bg-primary-600'}`}
                                                style={{ width: `${en.progress_percentage}%` }}
                                            ></div>
                                        </div>
                                        <span className="text-xs font-black text-gray-700">{en.progress_percentage}%</span>
                                    </div>
                                </td>

                                {/* Date formatée */}
                                <td className="px-8 py-6 whitespace-nowrap text-[10px] font-black text-gray-500">
                                    {new Date(en.enrolled_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })}
                                </td>

                                {/* Status et Badges de réussite */}
                                <td className="px-8 py-6 whitespace-nowrap text-center">
                                    <div className="flex flex-col items-center space-y-2">
                                        {en.completed_at ? (
                                            <span className="bg-green-100 text-green-700 text-[8px] px-3 py-1 rounded-full font-black border border-green-200">Terminé ✅</span>
                                        ) : (
                                            <span className="bg-amber-100 text-amber-700 text-[8px] px-3 py-1 rounded-full font-black border border-amber-200">En cours ⏳</span>
                                        )}
                                        {en.progress_percentage === 100 && (
                                            <span className="text-primary-600 text-[9px] font-black tracking-widest flex items-center">
                                                <span className="mr-2">🎓</span> Diplômé
                                            </span>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))}

                        {/* Cas : Aucun inscrit */}
                        {enrollments.length === 0 && (
                            <tr>
                                <td colSpan="4" className="px-8 py-16 text-center text-gray-300 font-bold italic text-sm uppercase tracking-widest">
                                    Aucune inscription enregistrée pour ce programme.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default StudentProgress;

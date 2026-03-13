// GESTION DES CERTIFICATS : Vue réservée aux Administrateurs et Professeurs
// Permet de voir et télécharger tous les certificats émis sur la plateforme

import React, { useState, useEffect } from 'react';
import { certificateService } from '../services/api';
import { useAuth } from '../context/AuthContext';

const ManageCertificates = () => {
    const [certificates, setCertificates] = useState([]); // Liste globale des certificats
    const [loading, setLoading] = useState(true);
    const { isAdmin, isProfessor } = useAuth(); // Pour la vérification des permissions

    // Chargement de tous les certificats émis
    useEffect(() => {
        loadCertificates();
    }, []);

    /**
     * RÉCUPÉRATION DES DONNÉES
     */
    const loadCertificates = async () => {
        try {
            const response = await certificateService.getAll();
            setCertificates(response.data);
        } catch (error) {
            console.error('Erreur lors de la récupération des certificats:', error);
        } finally {
            setLoading(false);
        }
    };

    /**
     * Action : Télécharger un certificat étudiant (Admin/Prof)
     * @param {number} id 
     * @param {string} certificateNumber 
     */
    const handleDownload = async (id, certificateNumber) => {
        try {
            const response = await certificateService.download(id);
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `Certificat_Etudiant_${certificateNumber}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (error) {
            alert('Impossible de générer le PDF pour le moment.');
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

    // Sécurité supplémentaire côté client : Bloquer si pas de droits
    if (!isAdmin() && !isProfessor()) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="bg-white p-8 rounded-2xl shadow-xl text-center border border-red-100">
                    <p className="text-red-500 font-black uppercase tracking-widest">Accès Restreint 🚫</p>
                    <p className="text-gray-400 mt-2">Vous n'avez pas les droits nécessaires pour voir cette page.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

                {/* En-tête de gestion */}
                <div className="mb-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-black text-gray-900 uppercase tracking-tight">Gestion des Certificats</h1>
                        <p className="mt-1 text-gray-500 font-medium">Consultez et gérez les certifications délivrées par l'établissement.</p>
                    </div>
                    {/* Badge de statut */}
                    <div className="bg-white px-4 py-2 rounded-xl shadow-sm border border-gray-200 flex items-center">
                        <span className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></span>
                        <span className="text-[10px] font-black uppercase tracking-widest text-gray-500">
                            Système de certification actif
                        </span>
                    </div>
                </div>

                {/* Tableau des certificats */}
                <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100 ring-4 ring-gray-50/50">
                    <table className="min-w-full divide-y divide-gray-100">
                        <thead className="bg-gray-50/50">
                            <tr>
                                <th className="px-6 py-4 text-left text-[10px] font-black uppercase text-gray-400 tracking-widest">Étudiant / Email</th>
                                <th className="px-6 py-4 text-left text-[10px] font-black uppercase text-gray-400 tracking-widest">Formation Suivie</th>
                                <th className="px-6 py-4 text-left text-[10px] font-black uppercase text-gray-400 tracking-widest">N° de Série</th>
                                <th className="px-6 py-4 text-left text-[10px] font-black uppercase text-gray-400 tracking-widest">Date Émission</th>
                                <th className="px-6 py-4 text-right text-[10px] font-black uppercase text-gray-400 tracking-widest">Action</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-50">
                            {certificates.map((cert) => (
                                <tr key={cert.id} className="hover:bg-primary-50/30 transition-colors">
                                    {/* Infos Étudiant */}
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center">
                                            <div className="flex-shrink-0 h-10 w-10 bg-primary-600 rounded-xl flex items-center justify-center text-white font-black shadow-md shadow-primary-200">
                                                {cert.user?.name.charAt(0)}
                                            </div>
                                            <div className="ml-4">
                                                <div className="text-sm font-bold text-gray-900">{cert.user?.name}</div>
                                                <div className="text-[10px] font-medium text-gray-400 tracking-wide uppercase">{cert.user?.email}</div>
                                            </div>
                                        </div>
                                    </td>
                                    {/* Titre du Cours */}
                                    <td className="px-6 py-4">
                                        <div className="text-sm font-bold text-gray-700 leading-tight">{cert.course?.title}</div>
                                    </td>
                                    {/* Numéro Certificat */}
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className="px-3 py-1 bg-gray-100 rounded-lg text-xs font-mono text-gray-500">
                                            {cert.certificate_number}
                                        </span>
                                    </td>
                                    {/* Date */}
                                    <td className="px-6 py-4 whitespace-nowrap text-xs font-medium text-gray-500">
                                        {new Date(cert.issued_at).toLocaleDateString('fr-FR')}
                                    </td>
                                    {/* Lien de téléchargement */}
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                        <button
                                            onClick={() => handleDownload(cert.id, cert.certificate_number)}
                                            className="bg-primary-50 text-primary-600 px-4 py-2 rounded-lg text-xs font-black uppercase tracking-widest hover:bg-primary-600 hover:text-white transition-all shadow-sm"
                                        >
                                            📥 PDF
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    {/* État vide : Aucun certificat dans la base */}
                    {certificates.length === 0 && (
                        <div className="p-20 text-center">
                            <div className="text-6xl mb-4 opacity-10">📂</div>
                            <p className="text-gray-400 font-black uppercase tracking-widest text-sm">Aucun certificat émis à ce jour</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ManageCertificates;

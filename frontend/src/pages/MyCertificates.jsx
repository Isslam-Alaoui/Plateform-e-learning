// MES CERTIFICATS : Affiche les diplômes obtenus par l'étudiant

import React, { useState, useEffect } from 'react';
import { certificateService } from '../services/api';

const MyCertificates = () => {
  const [certificates, setCertificates] = useState([]); // Liste des certificats
  const [loading, setLoading] = useState(true);

  // Charger les certificats du compte connecté
  useEffect(() => {
    loadCertificates();
  }, []);

  /**
   * RÉCUPÉRATION DES CERTIFICATS
   */
  const loadCertificates = async () => {
    try {
      const response = await certificateService.getMyCertificates();
      setCertificates(response.data);
    } catch (error) {
      console.error('Erreur lors du chargement des certificats:', error);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Action : Télécharger le certificat au format PDF
   * @param {number} id - ID du certificat
   * @param {string} certificateNumber - Numéro unique du certificat
   */
  const handleDownload = async (id, certificateNumber) => {
    try {
      const response = await certificateService.download(id);

      // Conversion de la réponse binaire en URL pour le navigateur
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Certificat_${certificateNumber}.pdf`); // Nom du fichier final
      document.body.appendChild(link);
      link.click();
      link.remove(); // Nettoyage après téléchargement
    } catch (error) {
      alert('Une erreur est survenue lors du téléchargement du document.');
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
          <h1 className="text-3xl font-black text-gray-900 uppercase tracking-tight">Mes Certificats</h1>
          <p className="mt-1 text-gray-500 font-medium">Téléchargez vos certificats officiels ici.</p>
        </div>

        {/* État vide : Aucun certificat */}
        {certificates.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm p-16 text-center border-2 border-dashed border-gray-100">
            <div className="text-7xl mb-6 opacity-30">📜</div>
            <p className="text-gray-400 text-lg mb-2 font-black uppercase tracking-widest">Zone de diplômes vide</p>
            <p className="text-gray-400 text-sm max-w-md mx-auto">
              Continuez à apprendre ! Complétez un cours à 100% avec succès aux quiz pour débloquer votre certificat.
            </p>
          </div>
        ) : (
          /* Grille des certificats */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {certificates.map((certificate) => (
              <div
                key={certificate.id}
                className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1"
              >
                {/* Design de la carte certificat */}
                <div className="h-40 bg-gradient-to-br from-primary-400 via-primary-500 to-primary-700 flex items-center justify-center shadow-inner">
                  <div className="text-center text-white">
                    <div className="text-6xl mb-2 drop-shadow-lg">🏆</div>
                    <p className="text-[10px] font-black uppercase tracking-widest opacity-80">Document Officiel</p>
                  </div>
                </div>

                <div className="p-6">
                  <h3 className="text-lg font-black text-gray-900 mb-4 leading-snug">
                    {certificate.course?.title}
                  </h3>

                  <div className="space-y-3 mb-6 bg-gray-50 p-4 rounded-xl border border-gray-100">
                    <div className="flex justify-between items-center text-[10px]">
                      <span className="font-black uppercase text-gray-400 tracking-widest">N° Série</span>
                      <span className="font-bold text-gray-700">#{certificate.certificate_number}</span>
                    </div>
                    <div className="flex justify-between items-center text-[10px]">
                      <span className="font-black uppercase text-gray-400 tracking-widest">Délivré le</span>
                      <span className="font-bold text-gray-700">
                        {new Date(certificate.issued_at).toLocaleDateString('fr-FR')}
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => handleDownload(certificate.id, certificate.certificate_number)}
                    className="w-full bg-primary-600 text-white px-4 py-3 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-primary-700 transition flex items-center justify-center shadow-lg shadow-primary-50"
                  >
                    <span className="mr-3">📥</span>
                    Récupérer le PDF
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyCertificates;

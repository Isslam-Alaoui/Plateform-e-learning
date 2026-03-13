// GESTION DU PROFIL UTILISATEUR : Mise à jour des informations personnelles
// Ce composant permet à tout utilisateur (Étudiant, Professeur, Admin) de modifier son nom, son email et son mot de passe.

import React, { useState } from 'react';
import { authService } from '../services/api';
import { useAuth } from '../context/AuthContext';

const Profile = () => {
    // Utilisation du contexte d'authentification pour récupérer/mettre à jour l'utilisateur global
    const { user, setUser } = useAuth();

    // État local du formulaire initialisé avec les données actuelles de l'utilisateur
    const [formData, setFormData] = useState({
        name: user?.name || '',
        email: user?.email || '',
        password: '', // On laisse vide par défaut (le mot de passe n'est pas récupéré par sécurité)
        password_confirmation: ''
    });

    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' }); // Pour l'affichage des retours API

    /**
     * SOUMISSION DU FORMULAIRE DE MISE À JOUR
     */
    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage({ type: '', text: '' });

        try {
            // Appel au service d'authentification pour envoyer les nouvelles données
            const response = await authService.updateProfile(formData);

            // Mise à jour de l'utilisateur dans le contexte et le stockage local
            setUser(response.data.user);
            localStorage.setItem('user', JSON.stringify(response.data.user));

            setMessage({ type: 'success', text: 'Profil mis à jour avec succès !' });

            // Réinitialisation des champs de mot de passe après succès
            setFormData({ ...formData, password: '', password_confirmation: '' });
        } catch (error) {
            // Gestion des erreurs (ex: email déjà pris, mot de passe trop court)
            setMessage({
                type: 'error',
                text: error.response?.data?.message || 'Une erreur est survenue lors de la mise à jour.'
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 py-12">
            <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="bg-white rounded-[2.5rem] shadow-2xl shadow-gray-200/50 overflow-hidden border border-gray-100">

                    {/* BANNIÈRE DÉCORATIVE */}
                    <div className="bg-gradient-to-r from-primary-600 to-navy-900 h-32 relative">
                        <div className="absolute -bottom-12 left-8">
                            <div className="w-24 h-24 bg-white rounded-full border-8 border-white shadow-xl flex items-center justify-center text-3xl font-black text-primary-600">
                                {user?.name?.charAt(0)}
                            </div>
                        </div>
                    </div>

                    <div className="px-8 pt-16 pb-12">
                        {/* INFOS GÉNÉRALES */}
                        <div className="mb-10">
                            <h1 className="text-3xl font-black text-gray-900 uppercase tracking-tighter">{user?.name}</h1>
                            <p className="text-primary-600 font-black uppercase text-[10px] tracking-widest mt-1">Rôle : {user?.role}</p>
                        </div>

                        {/* MESSAGE DE STATUS (Succès ou Erreur) */}
                        {message.text && (
                            <div className={`mb-8 p-4 rounded-2xl flex items-center shadow-sm animate-in fade-in slide-in-from-top-4 duration-300 ${message.type === 'success' ? 'bg-green-50 text-green-700 border border-green-100' : 'bg-red-50 text-red-700 border border-red-100'}`}>
                                <span className="mr-3 text-xl">{message.type === 'success' ? '✅' : '❌'}</span>
                                <span className="text-sm font-bold">{message.text}</span>
                            </div>
                        )}

                        {/* FORMULAIRE DE MODIFICATION */}
                        <form onSubmit={handleSubmit} className="space-y-8">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest ml-1">Identité Complète</label>
                                    <input
                                        type="text"
                                        required
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        className="w-full bg-gray-50 border-none rounded-2xl px-6 py-4 text-sm font-bold focus:ring-4 focus:ring-primary-500/10 outline-none transition-all"
                                        placeholder="Votre nom complet"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest ml-1">E-mail Officiel</label>
                                    <input
                                        type="email"
                                        required
                                        value={formData.email}
                                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                        className="w-full bg-gray-50 border-none rounded-2xl px-6 py-4 text-sm font-bold focus:ring-4 focus:ring-primary-500/10 outline-none transition-all"
                                        placeholder="votre@email.com"
                                    />
                                </div>
                            </div>

                            <div className="pt-4">
                                <hr className="border-gray-50" />
                                <div className="mt-8 mb-6">
                                    <h2 className="text-lg font-black text-gray-900 uppercase tracking-tight">Sécurité du compte</h2>
                                    <p className="text-[11px] text-gray-400 font-bold italic mt-1">Laissez ces champs vides si vous ne souhaitez pas modifier votre mot de passe.</p>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest ml-1">Nouveau Passphrase</label>
                                        <input
                                            type="password"
                                            value={formData.password}
                                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                            className="w-full bg-gray-50 border-none rounded-2xl px-6 py-4 text-sm font-bold focus:ring-4 focus:ring-primary-500/10 outline-none transition-all"
                                            placeholder="••••••••"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest ml-1">Validation Passphrase</label>
                                        <input
                                            type="password"
                                            value={formData.password_confirmation}
                                            onChange={(e) => setFormData({ ...formData, password_confirmation: e.target.value })}
                                            className="w-full bg-gray-50 border-none rounded-2xl px-6 py-4 text-sm font-bold focus:ring-4 focus:ring-primary-500/10 outline-none transition-all"
                                            placeholder="••••••••"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="flex justify-end pt-8">
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="bg-primary-600 text-white px-10 py-4 rounded-2xl font-black uppercase tracking-widest text-[11px] hover:bg-primary-700 transition-all shadow-xl shadow-primary-600/20 disabled:opacity-50 active:scale-95"
                                >
                                    {loading ? 'Envoi en cours...' : 'Mettre à jour mon profil'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Profile;

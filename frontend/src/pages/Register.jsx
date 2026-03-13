// PAGE D'INSCRIPTION : Création de compte apprenant/enseignant
// Ce composant permet aux nouveaux utilisateurs de rejoindre la plateforme.

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Register = () => {
  // Gestion groupée des données du formulaire
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    password_confirmation: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Utilisation de la méthode register fournies par le contexte d'authentification
  const { register } = useAuth();
  const navigate = useNavigate();

  // Mise à jour générique des champs du formulaire
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  /**
   * TRAITEMENT DE L'INSCRIPTION
   */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Validation basique côté client (les mots de passe doivent correspondre)
    if (formData.password !== formData.password_confirmation) {
      setError('Les mots de passe ne correspondent pas');
      return;
    }

    setLoading(true);

    // Appel sécurisé au service backend
    const result = await register(
      formData.name,
      formData.email,
      formData.password,
      formData.password_confirmation
    );

    if (result.success) {
      // Redirection automatique vers le tableau de bord après inscription réussie
      navigate('/dashboard');
    } else {
      // Affichage des erreurs de validation backend (ex: email déjà existant)
      setError(result.error);
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      {/* Carte Glassmorphism "auth-card" */}
      <div className="max-w-md w-full space-y-8 auth-card p-10 rounded-3xl shadow-2xl border border-white/5">

        {/* Navigation retour */}
        <Link to="/" className="inline-flex items-center text-[10px] font-black uppercase tracking-widest text-primary-400 hover:text-primary-300 transition-colors group">
          <span className="mr-2 transform group-hover:-translate-x-1 transition-transform">←</span>
          Retour à l'accueil
        </Link>

        <div className="text-center">
          <h2 className="text-4xl font-black text-white uppercase tracking-tighter">
            Inscription
          </h2>
          <p className="mt-2 text-xs text-primary-200/60 font-medium uppercase tracking-widest">
            Rejoignez notre communauté d'élèves
          </p>
        </div>

        <form className="mt-10 space-y-6" onSubmit={handleSubmit}>
          {/* Feedback d'erreur dynamique */}
          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-2xl text-xs font-bold animate-pulse text-center">
              ⚠️ {error}
            </div>
          )}

          <div className="space-y-4">
            {/* Nom Complet */}
            <div className="space-y-1">
              <label htmlFor="name" className="text-[10px] font-black uppercase text-primary-300/50 tracking-widest ml-1">
                Nom & Prénoms
              </label>
              <input
                id="name"
                name="name"
                type="text"
                required
                value={formData.name}
                onChange={handleChange}
                className="block w-full px-6 py-4 bg-white/5 border border-white/10 rounded-2xl text-white placeholder-white/20 focus:outline-none focus:ring-4 focus:ring-primary-500/20 focus:border-primary-500/50 transition-all font-bold text-sm"
                placeholder="Ex: Jean Dupont"
              />
            </div>

            {/* Email */}
            <div className="space-y-1">
              <label htmlFor="email" className="text-[10px] font-black uppercase text-primary-300/50 tracking-widest ml-1">
                Adresse électronique
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                value={formData.email}
                onChange={handleChange}
                className="block w-full px-6 py-4 bg-white/5 border border-white/10 rounded-2xl text-white placeholder-white/20 focus:outline-none focus:ring-4 focus:ring-primary-500/20 focus:border-primary-500/50 transition-all font-bold text-sm"
                placeholder="votre@email.com"
              />
            </div>

            {/* Mot de Passe */}
            <div className="space-y-1">
              <label htmlFor="password" className="text-[10px] font-black uppercase text-primary-300/50 tracking-widest ml-1">
                Mot de passe secret
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                value={formData.password}
                onChange={handleChange}
                className="block w-full px-6 py-4 bg-white/5 border border-white/10 rounded-2xl text-white placeholder-white/20 focus:outline-none focus:ring-4 focus:ring-primary-500/20 focus:border-primary-500/50 transition-all font-bold text-sm"
                placeholder="••••••••"
              />
            </div>

            {/* Confirmation Mot de Passe */}
            <div className="space-y-1">
              <label htmlFor="password_confirmation" className="text-[10px] font-black uppercase text-primary-300/50 tracking-widest ml-1">
                Validation du mot de passe
              </label>
              <input
                id="password_confirmation"
                name="password_confirmation"
                type="password"
                required
                value={formData.password_confirmation}
                onChange={handleChange}
                className="block w-full px-6 py-4 bg-white/5 border border-white/10 rounded-2xl text-white placeholder-white/20 focus:outline-none focus:ring-4 focus:ring-primary-500/20 focus:border-primary-500/50 transition-all font-bold text-sm"
                placeholder="••••••••"
              />
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center py-4 px-4 bg-gradient-to-r from-primary-600 to-primary-500 hover:from-primary-500 hover:to-primary-400 text-white text-[11px] font-black uppercase tracking-[0.2em] rounded-2xl transition-all shadow-xl shadow-primary-600/20 disabled:opacity-50 active:scale-[0.98]"
            >
              {loading ? 'Création en cours...' : 'Finaliser mon inscription'}
            </button>
          </div>

          <div className="text-center pt-2">
            <p className="text-xs text-white/40 font-medium">
              Déjà membre de l'académie ?{' '}
              <Link to="/login" className="font-black text-primary-400 hover:text-primary-300 transition-colors underline decoration-2 underline-offset-4">
                Me connecter
              </Link>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Register;

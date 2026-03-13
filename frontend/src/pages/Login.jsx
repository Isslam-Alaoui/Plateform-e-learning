// PAGE DE CONNEXION : Accès sécurisé à la plateforme
// Ce composant gère l'authentification des utilisateurs via email/mot de passe.

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  // États locaux pour capturer les saisies et gérer les erreurs/chargements
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Utilisation de la méthode login fournie par le contexte Auth
  const { login } = useAuth();
  const navigate = useNavigate();

  /**
   * TRAITEMENT DE LA CONNEXION
   */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // Tentative de connexion via l'API (gérée par le contexte)
    const result = await login(email, password);

    if (result.success) {
      // Redirection vers le tableau de bord en cas de succès
      navigate('/dashboard');
    } else {
      // Affichage de l'erreur retournée par le backend
      setError(result.error);
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      {/* Carte d'authentification avec style "Glassmorphism" léger via auth-card */}
      <div className="max-w-md w-full space-y-8 auth-card p-10 rounded-3xl shadow-2xl border border-white/5">

        {/* Lien de retour à l'accueil */}
        <Link to="/" className="inline-flex items-center text-[10px] font-black uppercase tracking-widest text-primary-400 hover:text-primary-300 transition-colors group">
          <span className="mr-2 transform group-hover:-translate-x-1 transition-transform">←</span>
          Retour à l'accueil
        </Link>

        <div className="text-center">
          <h2 className="text-4xl font-black text-white uppercase tracking-tighter">
            Connexion
          </h2>
          <p className="mt-2 text-xs text-primary-200/60 font-medium uppercase tracking-widest">
            Accédez à votre espace d'étude
          </p>
        </div>

        <form className="mt-10 space-y-6" onSubmit={handleSubmit}>
          {/* Alerte d'erreur dynamique */}
          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-2xl text-xs font-bold animate-pulse text-center">
              ⚠️ {error}
            </div>
          )}

          <div className="space-y-5">
            {/* Champ Email */}
            <div className="space-y-1">
              <label htmlFor="email" className="text-[10px] font-black uppercase text-primary-300/50 tracking-widest ml-1">
                Identifiant E-mail
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="block w-full px-6 py-4 bg-white/5 border border-white/10 rounded-2xl text-white placeholder-white/20 focus:outline-none focus:ring-4 focus:ring-primary-500/20 focus:border-primary-500/50 transition-all font-bold text-sm"
                placeholder="votre@email.com"
              />
            </div>

            {/* Champ Mot de Passe */}
            <div className="space-y-1">
              <label htmlFor="password" className="text-[10px] font-black uppercase text-primary-300/50 tracking-widest ml-1">
                Mot de Passe Sécurisé
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="block w-full px-6 py-4 bg-white/5 border border-white/10 rounded-2xl text-white placeholder-white/20 focus:outline-none focus:ring-4 focus:ring-primary-500/20 focus:border-primary-500/50 transition-all font-bold text-sm"
                placeholder="••••••••"
              />
            </div>
          </div>

          <div>
            {/* Bouton de soumission stylisé */}
            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center py-4 px-4 bg-gradient-to-r from-primary-600 to-primary-500 hover:from-primary-500 hover:to-primary-400 text-white text-[11px] font-black uppercase tracking-[0.2em] rounded-2xl transition-all shadow-xl shadow-primary-600/20 disabled:opacity-50 active:scale-[0.98]"
            >
              {loading ? 'Vérification...' : 'Ouvrir ma session'}
            </button>
          </div>

          <div className="text-center pt-2">
            <p className="text-xs text-white/40 font-medium">
              Pas encore inscrit ?{' '}
              <Link to="/register" className="font-black text-primary-400 hover:text-primary-300 transition-colors underline decoration-2 underline-offset-4">
                Créer un compte
              </Link>
            </p>
          </div>

          {/* Rappel des comptes de test pour la démo */}
          <div className="mt-8 border-t border-white/5 pt-6">
            <p className="text-[10px] text-white/30 font-black uppercase tracking-widest text-center mb-4">Comptes de démonstration</p>
            <div className="grid grid-cols-1 gap-2 text-[10px] font-bold text-white/50">
              <div className="flex justify-between items-center bg-white/5 p-2 rounded-xl border border-white/5">
                <span>🔴 Administrateur</span>
                <span className="text-white/80">admin@elearning.com</span>
              </div>
              <div className="flex justify-between items-center bg-white/5 p-2 rounded-xl border border-white/5">
                <span>🔵 Professeur</span>
                <span className="text-white/80">marie.dupont@elearning.com</span>
              </div>
              <div className="flex justify-between items-center bg-white/5 p-2 rounded-xl border border-white/5">
                <span>🟢 Étudiant</span>
                <span className="text-white/80">sophie@elearning.com</span>
              </div>
              <p className="text-center text-primary-400 mt-2 tracking-widest uppercase">Mot de passe: password</p>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Login;

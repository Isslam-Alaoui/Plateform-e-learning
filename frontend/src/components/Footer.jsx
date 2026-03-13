// PIED DE PAGE (FOOTER) : Informations institutionnelles et liens utiles
// Ce composant clôture chaque page avec une navigation secondaire et des liens de support.

import React from 'react';

const Footer = () => {
  const currentYear = new Date().getFullYear(); // Calcul automatique de l'année pour le copyright

  return (
    <footer className="bg-gray-900 text-white mt-auto border-t border-white/5">
      <div className="max-w-7xl mx-auto px-8 sm:px-12 lg:px-16 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 sm:gap-10">

          {/* Identité de la plateforme */}
          <div className="space-y-6">
            <h3 className="text-xl font-black italic text-primary-400 uppercase tracking-tighter">📚 E-Learning</h3>
            <p className="text-gray-500 text-xs font-bold leading-loose uppercase tracking-wide">
              L'excellence académique à portée de clic.
              Modules interactifs, certification internationale
              et mentors experts.
            </p>
          </div>

          {/* Navigation secondaire */}
          <div>
            <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-white/30 mb-6 underline decoration-primary-500/50 decoration-4 underline-offset-8">Exploration</h3>
            <ul className="space-y-4 text-[11px] font-black uppercase tracking-widest text-gray-400">
              <li><a href="/courses" className="hover:text-primary-400 transition-all hover:translate-x-1 inline-block">Catalogue</a></li>
              <li><a href="/dashboard" className="hover:text-primary-400 transition-all hover:translate-x-1 inline-block">Tableau de bord</a></li>
              <li><a href="/my-certificates" className="hover:text-primary-400 transition-all hover:translate-x-1 inline-block">Certificats</a></li>
            </ul>
          </div>

          {/* Espace Assistance */}
          <div>
            <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-white/30 mb-6 underline decoration-primary-500/50 decoration-4 underline-offset-8">Assistance</h3>
            <ul className="space-y-4 text-[11px] font-black uppercase tracking-widest text-gray-400">
              <li><a href="#" className="hover:text-primary-400 transition-all hover:translate-x-1 inline-block">Centre d'aide</a></li>
              <li><a href="#" className="hover:text-primary-400 transition-all hover:translate-x-1 inline-block">Foire aux questions</a></li>
              <li><a href="#" className="hover:text-primary-400 transition-all hover:translate-x-1 inline-block">Contactez-nous</a></li>
            </ul>
          </div>

          {/* Branchement Social */}
          <div>
            <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-white/30 mb-6 underline decoration-primary-500/50 decoration-4 underline-offset-8">Réseaux Sociaux</h3>
            <div className="flex space-x-4">
              {/* Icônes sociales avec effets de survol colorés */}
              <a href="#" className="text-gray-500 hover:text-primary-400 transition-all hover:scale-110 p-2 bg-white/5 rounded-xl border border-white/5">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                </svg>
              </a>
              <a href="#" className="text-gray-500 hover:text-sky-400 transition-all hover:scale-110 p-2 bg-white/5 rounded-xl border border-white/5">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z" />
                </svg>
              </a>
              <a href="#" className="text-gray-500 hover:text-primary-300 transition-all hover:scale-110 p-2 bg-white/5 rounded-xl border border-white/5">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.894 8.221l-1.97 9.28c-.145.658-.537.818-1.084.508l-3-2.21-1.446 1.394c-.14.18-.357.295-.6.295-.002 0-.003 0-.005 0l.213-3.054 5.56-5.022c.24-.213-.054-.334-.373-.121l-6.869 4.326-2.96-.924c-.64-.203-.658-.64.135-.954l11.566-4.458c.538-.196 1.006.128.832.941z" />
                </svg>
              </a>
            </div>
          </div>
        </div>

        {/* Section Mentions Légales et Copyright */}
        <div className="border-t border-white/5 mt-10 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-6 md:space-y-0">
            <p className="text-gray-600 text-[10px] font-black uppercase tracking-widest">
              © {currentYear} ACADÉMIE E-LEARNING. RÉUSSITE GARANTIE.
            </p>
            <div className="flex space-x-12">
              <a href="#" className="text-gray-600 hover:text-white text-[10px] font-black uppercase tracking-widest transition-all underline decoration-transparent hover:decoration-primary-500 decoration-2 underline-offset-4">
                Confidentialité
              </a>
              <a href="#" className="text-gray-600 hover:text-white text-[10px] font-black uppercase tracking-widest transition-all underline decoration-transparent hover:decoration-primary-500 decoration-2 underline-offset-4">
                Mentions
              </a>
              <a href="#" className="text-gray-600 hover:text-white text-[10px] font-black uppercase tracking-widest transition-all underline decoration-transparent hover:decoration-primary-500 decoration-2 underline-offset-4">
                Cookies
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

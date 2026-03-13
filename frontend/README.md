# E-Learning Platform - Frontend (React + Vite)

## 🚀 Installation

### Prérequis
- Node.js 18+ et NPM

### Étapes d'installation

1. **Installer les dépendances**
```bash
npm install
```

2. **Lancer le serveur de développement**
```bash
npm run dev
```

L'application sera accessible sur : `http://localhost:5173`

3. **Build pour production**
```bash
npm run build
```

## 🎨 Technologies utilisées

- **React 18** - Bibliothèque UI
- **Vite** - Build tool ultra-rapide
- **React Router** - Routage
- **Axios** - Requêtes HTTP
- **TailwindCSS** - Framework CSS avec thème violet

## 📁 Structure du projet

```
src/
├── components/
│   └── Navbar.jsx          # Barre de navigation
├── context/
│   └── AuthContext.jsx     # Contexte d'authentification
├── pages/
│   ├── Login.jsx           # Page de connexion
│   ├── Register.jsx        # Page d'inscription
│   ├── Dashboard.jsx       # Tableau de bord
│   ├── CourseList.jsx      # Liste des cours
│   ├── CourseDetail.jsx    # Détails d'un cours
│   ├── MyCourses.jsx       # Mes cours
│   ├── Quiz.jsx            # Page de quiz
│   └── MyCertificates.jsx  # Mes certificats
├── services/
│   └── api.js              # Service API (Axios)
├── App.jsx                 # Composant principal
├── main.jsx                # Point d'entrée
└── index.css               # Styles globaux
```

## 🔑 Fonctionnalités par rôle

### 🟢 Étudiant
- Consulter les cours disponibles
- S'inscrire aux cours
- Lire les chapitres
- Passer les quiz
- Voir sa progression
- Télécharger ses certificats

### 🔵 Professeur
- Créer et gérer ses cours
- Ajouter des chapitres
- Créer des quiz
- Suivre les étudiants

### 🔴 Admin
- Gérer les utilisateurs
- Voir les statistiques globales
- Accès complet à la plateforme

## 🎨 Thème de couleurs

Le projet utilise une palette violet clair :
- Primary 500: #a855f7 (violet)
- Primary 600: #9333ea (violet foncé)
- Background: blanc et gris clair

## 📝 Comptes de test

Voir les comptes de test dans le README du backend.

## 🔌 Configuration API

L'URL de l'API est configurée dans `src/services/api.js` :
```javascript
const API_URL = 'http://localhost:8000/api';
```

## 🌐 Routes disponibles

- `/` - Page d'accueil
- `/login` - Connexion
- `/register` - Inscription
- `/dashboard` - Tableau de bord
- `/courses` - Liste des cours
- `/my-courses` - Mes cours
- `/course/:id` - Détails d'un cours
- `/quiz/:id` - Passer un quiz
- `/my-certificates` - Mes certificats

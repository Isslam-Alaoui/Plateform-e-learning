# E-Learning Platform - Backend (Laravel 12)

## 🚀 Installation

### Prérequis
- PHP 8.2+
- Composer
- MySQL 8.0+
- Node.js & NPM (pour Laravel Mix si nécessaire)

### Étapes d'installation

1. **Installer les dépendances**
```bash
composer install
```

2. **Configuration de l'environnement**
```bash
cp .env.example .env
php artisan key:generate
```

3. **Configurer la base de données**
Modifier le fichier `.env` :
```env
DB_DATABASE=elearning_db
DB_USERNAME=root
DB_PASSWORD=
```

4. **Créer la base de données**
```bash
mysql -u root -p
CREATE DATABASE elearning_db;
exit;
```

5. **Exécuter les migrations et seeders**
```bash
php artisan migrate:fresh --seed
```

6. **Installer DomPDF pour les certificats**
```bash
composer require barryvdh/laravel-dompdf
```

7. **Créer le lien de stockage**
```bash
php artisan storage:link
```

8. **Lancer le serveur**
```bash
php artisan serve
```

L'API sera accessible sur : `http://localhost:8000`

## 📚 Comptes de test

Après l'exécution du seeder :

- **Admin** : admin@elearning.com / password
- **Professeur 1** : marie.dupont@elearning.com / password
- **Professeur 2** : jean.martin@elearning.com / password
- **Étudiant 1** : sophie@elearning.com / password
- **Étudiant 2** : thomas@elearning.com / password

## 🔌 Endpoints API

### Authentification
- `POST /api/register` - Inscription
- `POST /api/login` - Connexion
- `POST /api/logout` - Déconnexion
- `GET /api/me` - Utilisateur actuel

### Cours
- `GET /api/courses` - Liste des cours
- `POST /api/courses` - Créer un cours
- `GET /api/courses/{id}` - Détails d'un cours
- `PUT /api/courses/{id}` - Mettre à jour
- `DELETE /api/courses/{id}` - Supprimer
- `POST /api/courses/{id}/enroll` - S'inscrire

### Chapitres
- `GET /api/courses/{courseId}/chapters` - Liste des chapitres
- `POST /api/courses/{courseId}/chapters` - Créer un chapitre
- `POST /api/courses/{courseId}/chapters/{id}/complete` - Marquer comme complété

### Quiz
- `POST /api/chapters/{chapterId}/quiz` - Créer un quiz
- `POST /api/quizzes/{quizId}/questions` - Ajouter une question
- `POST /api/quizzes/{id}/submit` - Soumettre les réponses

### Progression
- `GET /api/progress/my-progress` - Ma progression
- `GET /api/progress/course/{courseId}` - Progression d'un cours

### Certificats
- `POST /api/certificates/generate/{courseId}` - Générer un certificat
- `GET /api/certificates/my-certificates` - Mes certificats
- `GET /api/certificates/{id}/download` - Télécharger PDF

## 🏗️ Structure du projet

```
app/
├── Http/
│   └── Controllers/
│       └── Api/
│           ├── AuthController.php
│           ├── CourseController.php
│           ├── ChapterController.php
│           ├── QuizController.php
│           ├── ProgressController.php
│           ├── CertificateController.php
│           └── UserController.php
├── Models/
│   ├── User.php
│   ├── Course.php
│   ├── Chapter.php
│   ├── Quiz.php
│   ├── Question.php
│   ├── Enrollment.php
│   ├── ChapterProgress.php
│   ├── QuizAttempt.php
│   └── Certificate.php
database/
├── migrations/
└── seeders/
    └── DatabaseSeeder.php
routes/
└── api.php
```

## 🔐 Authentification

Le projet utilise **Laravel Sanctum** pour l'authentification API.

Token à inclure dans les headers :
```
Authorization: Bearer {token}
```

## 📝 Notes

- Les migrations créent toutes les tables nécessaires
- Les seeders peuplent la base avec des données de test
- Les certificats sont générés en PDF avec DomPDF
- CORS configuré pour accepter les requêtes du frontend

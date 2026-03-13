<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use App\Models\Course;
use App\Models\Chapter;
use App\Models\Quiz;
use App\Models\Question;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Créer un admin
        $admin = User::create([
            'name' => 'Admin User',
            'email' => 'admin@elearning.com',
            'password' => Hash::make('password'),
            'role' => 'admin',
        ]);

        // Créer des professeurs
        $prof1 = User::create([
            'name' => 'Prof. Marie Dupont',
            'email' => 'marie.dupont@elearning.com',
            'password' => Hash::make('password'),
            'role' => 'professor',
        ]);

        $prof2 = User::create([
            'name' => 'Prof. Jean Martin',
            'email' => 'jean.martin@elearning.com',
            'password' => Hash::make('password'),
            'role' => 'professor',
        ]);

        // Créer des étudiants
        $student1 = User::create([
            'name' => 'Sophie Bernard',
            'email' => 'sophie@elearning.com',
            'password' => Hash::make('password'),
            'role' => 'student',
        ]);

        $student2 = User::create([
            'name' => 'Thomas Petit',
            'email' => 'thomas@elearning.com',
            'password' => Hash::make('password'),
            'role' => 'student',
        ]);

        // Créer des cours
        $course1 = Course::create([
            'professor_id' => $prof1->id,
            'title' => 'Introduction au Développement Web',
            'description' => 'Apprenez les bases du développement web avec HTML, CSS et JavaScript.',
            'level' => 'beginner',
            'status' => 'published',
            'duration_hours' => 40,
        ]);

        $course2 = Course::create([
            'professor_id' => $prof1->id,
            'title' => 'React JS pour Débutants',
            'description' => 'Maîtrisez React JS et créez des applications web modernes.',
            'level' => 'intermediate',
            'status' => 'published',
            'duration_hours' => 30,
        ]);

        $course3 = Course::create([
            'professor_id' => $prof2->id,
            'title' => 'Laravel - Framework PHP',
            'description' => 'Développez des applications web puissantes avec Laravel.',
            'level' => 'intermediate',
            'status' => 'published',
            'duration_hours' => 35,
        ]);

        // Créer des chapitres pour le cours 1
        $chapter1 = Chapter::create([
            'course_id' => $course1->id,
            'title' => 'Introduction à HTML',
            'content' => "# Introduction à HTML\n\nHTML (HyperText Markup Language) est le langage de balisage standard pour créer des pages web.\n\n## Les bases\n- Les balises HTML\n- Structure d'une page\n- Les éléments principaux",
            'order' => 1,
            'duration_minutes' => 45,
        ]);

        $chapter2 = Chapter::create([
            'course_id' => $course1->id,
            'title' => 'Les bases de CSS',
            'content' => "# CSS - Cascading Style Sheets\n\nCSS permet de styliser vos pages HTML.\n\n## Concepts clés\n- Sélecteurs\n- Propriétés\n- Box model",
            'order' => 2,
            'duration_minutes' => 60,
        ]);

        $chapter3 = Chapter::create([
            'course_id' => $course1->id,
            'title' => 'JavaScript Fondamentaux',
            'content' => "# JavaScript Basics\n\nJavaScript rend vos pages interactives.\n\n## Points importants\n- Variables\n- Fonctions\n- Événements",
            'order' => 3,
            'duration_minutes' => 90,
        ]);

        // Créer des chapitres pour le cours 2
        $chapter4 = Chapter::create([
            'course_id' => $course2->id,
            'title' => 'Introduction à React',
            'content' => "# React JS\n\nReact est une bibliothèque JavaScript pour construire des interfaces utilisateur.\n\n## Concepts\n- Composants\n- Props\n- State",
            'order' => 1,
            'duration_minutes' => 60,
        ]);

        $chapter5 = Chapter::create([
            'course_id' => $course2->id,
            'title' => 'Hooks en React',
            'content' => "# React Hooks\n\nLes hooks permettent d'utiliser l'état et d'autres fonctionnalités React.\n\n## Hooks essentiels\n- useState\n- useEffect\n- useContext",
            'order' => 2,
            'duration_minutes' => 75,
        ]);

        // Créer un quiz pour le chapitre 1
        $quiz1 = Quiz::create([
            'chapter_id' => $chapter1->id,
            'title' => 'Quiz HTML',
            'description' => 'Testez vos connaissances en HTML',
            'passing_score' => 70,
            'time_limit_minutes' => 10,
        ]);

        // Créer des questions pour le quiz
        Question::create([
            'quiz_id' => $quiz1->id,
            'question' => 'Que signifie HTML ?',
            'options' => [
                'HyperText Markup Language',
                'HighText Machine Language',
                'HyperText Machine Language',
                'HighText Markup Language',
            ],
            'correct_answer' => 'HyperText Markup Language',
            'points' => 1,
        ]);

        Question::create([
            'quiz_id' => $quiz1->id,
            'question' => 'Quelle balise définit le titre principal d\'une page ?',
            'options' => ['<h1>', '<title>', '<head>', '<header>'],
            'correct_answer' => '<h1>',
            'points' => 1,
        ]);

        Question::create([
            'quiz_id' => $quiz1->id,
            'question' => 'Comment créer un lien en HTML ?',
            'options' => ['<a href="url">texte</a>', '<link>url</link>', '<url>texte</url>', '<href>texte</href>'],
            'correct_answer' => '<a href="url">texte</a>',
            'points' => 1,
        ]);

        // Quiz pour le chapitre 4 (React)
        $quiz2 = Quiz::create([
            'chapter_id' => $chapter4->id,
            'title' => 'Quiz React Basics',
            'description' => 'Évaluez votre compréhension de React',
            'passing_score' => 70,
            'time_limit_minutes' => 15,
        ]);

        Question::create([
            'quiz_id' => $quiz2->id,
            'question' => 'React est une... ?',
            'options' => ['Bibliothèque JavaScript', 'Langage de programmation', 'Base de données', 'Serveur web'],
            'correct_answer' => 'Bibliothèque JavaScript',
            'points' => 1,
        ]);

        Question::create([
            'quiz_id' => $quiz2->id,
            'question' => 'Comment passer des données à un composant enfant ?',
            'options' => ['Via les props', 'Via les states', 'Via les hooks', 'Via les refs'],
            'correct_answer' => 'Via les props',
            'points' => 1,
        ]);

        $this->command->info('✅ Base de données remplie avec succès !');
        $this->command->info('📧 Admin: admin@elearning.com / password');
        $this->command->info('👨‍🏫 Prof 1: marie.dupont@elearning.com / password');
        $this->command->info('👨‍🏫 Prof 2: jean.martin@elearning.com / password');
        $this->command->info('🎓 Étudiant 1: sophie@elearning.com / password');
        $this->command->info('🎓 Étudiant 2: thomas@elearning.com / password');
    }
}

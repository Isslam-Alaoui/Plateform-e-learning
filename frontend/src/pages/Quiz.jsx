// QUIZ : Composant permettant à l'étudiant de passer un test d'évaluation

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { quizService } from '../services/api';

const Quiz = () => {
  const { id } = useParams(); // ID du quiz
  const navigate = useNavigate();

  // États pour gérer le déroulement du quiz
  const [quiz, setQuiz] = useState(null); // Contenu du quiz (questions, options)
  const [answers, setAnswers] = useState({}); // Réponses choisies par l'élève { questionId: "option" }
  const [result, setResult] = useState(null); // Score final après soumission
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false); // État de chargement pendant l'envoi

  // Charger le quiz dès l'ouverture de la page
  useEffect(() => {
    loadQuiz();
  }, [id]);

  /**
   * RÉCUPÉRATION DU QUIZ
   */
  const loadQuiz = async () => {
    try {
      const response = await quizService.getById(id);
      setQuiz(response.data);
    } catch (error) {
      console.error('Erreur lors du chargement du quiz:', error);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Action : Enregistrer le choix d'une réponse
   */
  const handleAnswerSelect = (questionId, answer) => {
    setAnswers({
      ...answers,
      [questionId]: answer,
    });
  };

  /**
   * Action : Envoyer les réponses pour correction
   */
  const handleSubmit = async () => {
    // Sécurité : Vérifier si le quiz est vide
    if (quiz.questions.length === 0) {
      alert('Ce quiz ne contient aucune question.');
      return;
    }

    // Vérifier si toutes les questions ont reçu une réponse
    if (Object.keys(answers).length !== quiz.questions.length) {
      alert('Veuillez répondre à toutes les questions avant de terminer.');
      return;
    }

    setSubmitting(true);
    try {
      // On envoie les réponses à l'API qui effectue la correction côté serveur
      const response = await quizService.submit(id, answers);
      setResult(response.data); // On reçoit le score et le statut (réussi ou non)
    } catch (error) {
      alert('Une erreur est survenue lors de la correction. Veuillez réessayer.');
    } finally {
      setSubmitting(false);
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

  // Si le quiz n'existe pas
  if (!quiz) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500">Quiz introuvable.</p>
      </div>
    );
  }

  /* ========================================================== */
  /* VUE 1 : AFFICHAGE DU RÉSULTAT APRÈS SOUMISSION            */
  /* ========================================================== */
  if (result) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className={`bg-white rounded-2xl shadow-2xl overflow-hidden border-t-8 transform transition-all ${result.passed ? 'border-green-500 scale-105' : 'border-red-500'
            }`}>
            {/* Bannière de résultat */}
            <div className={`p-10 text-center ${result.passed
              ? 'bg-gradient-to-br from-green-500 to-green-600'
              : 'bg-gradient-to-br from-red-500 to-red-600'
              } text-white`}>
              <div className="text-7xl mb-6">
                {result.passed ? '🎊' : '⚠️'}
              </div>
              <h2 className="text-4xl font-black mb-2 uppercase tracking-tight">
                {result.passed ? 'Excellent !' : 'Continuez vos efforts'}
              </h2>
              <p className="text-lg opacity-90 font-medium tracking-wide">
                {result.passed
                  ? 'Vous avez validé cette étape avec succès !'
                  : 'Votre score est insuffisant pour valider ce module.'}
              </p>
            </div>

            {/* Détails du score */}
            <div className="p-10">
              <div className="grid grid-cols-2 gap-8 mb-10">
                <div className="text-center p-6 bg-gray-50 rounded-2xl border border-gray-100 shadow-inner">
                  <p className="text-[10px] font-black uppercase text-gray-400 tracking-widest mb-2">Points obtenus</p>
                  <p className="text-4xl font-black text-primary-600">
                    {result.score} <span className="text-lg text-gray-300">/ {result.total_points}</span>
                  </p>
                </div>
                <div className="text-center p-6 bg-gray-50 rounded-2xl border border-gray-100 shadow-inner">
                  <p className="text-[10px] font-black uppercase text-gray-400 tracking-widest mb-2">Pourcentage</p>
                  <p className="text-4xl font-black text-primary-600">
                    {result.percentage}%
                  </p>
                </div>
              </div>

              <div className="text-center mb-10 pb-6 border-b border-gray-100">
                <p className="text-gray-400 font-bold uppercase text-[11px] tracking-widest mb-2">Objectif minimum</p>
                <div className="inline-block px-4 py-2 bg-primary-50 text-primary-700 rounded-full font-black text-sm">
                  Seuil de réussite : {quiz.passing_score}%
                </div>
              </div>

              {/* Boutons d'action après résultat */}
              <div className="flex flex-col sm:flex-row gap-4">
                <button
                  onClick={() => navigate(-1)}
                  className="flex-1 bg-gray-800 text-white px-8 py-4 rounded-xl font-black uppercase tracking-widest hover:bg-black transition shadow-lg shadow-gray-200"
                >
                  Retour au cours
                </button>
                {!result.passed && (
                  <button
                    onClick={() => window.location.reload()}
                    className="flex-1 bg-primary-600 text-white px-8 py-4 rounded-xl font-black uppercase tracking-widest hover:bg-primary-700 transition shadow-lg shadow-primary-200"
                  >
                    Réessayer le test
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* ========================================================== */
  /* VUE 2 : QUESTIONS EN COURS                                */
  /* ========================================================== */
  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Titre et description du Quiz */}
        <div className="bg-white rounded-2xl shadow-xl p-10 mb-10 border-l-8 border-primary-600">
          <h1 className="text-3xl font-black text-gray-900 mb-3 uppercase tracking-tight">{quiz.title}</h1>
          {quiz.description && (
            <p className="text-gray-500 font-medium mb-6 leading-relaxed">{quiz.description}</p>
          )}
          <div className="flex flex-wrap gap-6 text-[10px] font-black uppercase tracking-widest text-gray-400">
            <span className="flex items-center">📝 {quiz.questions.length} Questions</span>
            {quiz.time_limit_minutes && (
              <span className="flex items-center text-primary-600">⏱️ {quiz.time_limit_minutes} Minutes</span>
            )}
            <span className="flex items-center text-green-500">🎯 Seuil : {quiz.passing_score}%</span>
          </div>
        </div>

        {/* Liste des questions */}
        <div className="space-y-8">
          {quiz.questions.map((question, index) => (
            <div key={question.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 hover:shadow-lg transition-shadow duration-300">
              <div className="flex items-start mb-6">
                <span className="flex-shrink-0 w-10 h-10 bg-primary-600 text-white rounded-xl flex items-center justify-center font-black text-sm mr-4 shadow-md shadow-primary-200">
                  {index + 1}
                </span>
                <div className="flex-1 pt-1">
                  <p className="text-lg font-extrabold text-gray-900 leading-snug">
                    {question.question}
                  </p>
                  <p className="text-[10px] font-black uppercase text-gray-300 tracking-widest mt-1">Valeur : {question.points} point(s)</p>
                </div>
              </div>

              {/* Choix des réponses */}
              <div className="space-y-3 ml-14">
                {question.options.map((option, optionIndex) => (
                  <label
                    key={optionIndex}
                    className={`flex items-center px-6 py-4 rounded-xl cursor-pointer transition-all duration-200 group border-2 ${answers[question.id] === option
                      ? 'bg-primary-50 border-primary-500 ring-4 ring-primary-50'
                      : 'bg-gray-50 hover:bg-white hover:border-gray-200 border-transparent'
                      }`}
                  >
                    <div className="relative flex items-center justify-center">
                      <input
                        type="radio"
                        name={`question-${question.id}`}
                        value={option}
                        checked={answers[question.id] === option}
                        onChange={() => handleAnswerSelect(question.id, option)}
                        className="w-5 h-5 text-primary-600 border-gray-300 focus:ring-primary-500"
                      />
                    </div>
                    <span className={`ml-4 text-sm font-bold ${answers[question.id] === option ? 'text-primary-900' : 'text-gray-600'}`}>
                      {option}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Barre d'action finale (Sticky) */}
        <div className="mt-12 sticky bottom-8 flex flex-col sm:flex-row justify-between items-center bg-white rounded-2xl shadow-2xl p-6 border border-gray-100 ring-4 ring-gray-50/50">
          <div className="mb-4 sm:mb-0">
            <p className="text-[10px] font-black uppercase text-gray-400 tracking-widest mb-1">Votre Avancement</p>
            <p className="text-sm font-bold text-gray-700">
              {Object.keys(answers).length} sur {quiz.questions.length} questions répondues
            </p>
          </div>
          <button
            onClick={handleSubmit}
            disabled={submitting || quiz.questions.length === 0 || Object.keys(answers).length !== quiz.questions.length}
            className="w-full sm:w-auto bg-primary-600 text-white px-10 py-4 rounded-xl font-black uppercase tracking-widest hover:bg-primary-700 transition shadow-xl shadow-primary-200 disabled:bg-gray-200 disabled:text-gray-400 disabled:shadow-none disabled:cursor-not-allowed"
          >
            {quiz.questions.length === 0 ? 'Quiz vide' : (submitting ? 'Validation...' : 'Terminer le test')}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Quiz;

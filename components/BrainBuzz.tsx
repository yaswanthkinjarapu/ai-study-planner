
import React, { useState, useCallback, useEffect } from 'react';
import type { StudyPlan, QuizQuestion } from '../types';
import { generateQuiz } from '../services/geminiService';
import { BrainIcon } from './icons';

interface BrainBuzzProps {
  plans: StudyPlan[];
  initialTopic: string | null;
  onQuizFinished: () => void;
}

const BrainBuzz: React.FC<BrainBuzzProps> = ({ plans, initialTopic, onQuizFinished }) => {
  const [selectedTopic, setSelectedTopic] = useState<string>(initialTopic || '');
  const [quiz, setQuiz] = useState<QuizQuestion[] | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const allTopics = Array.from(new Set(plans.map(p => p.subject)));

  const startQuiz = useCallback(async (topicToQuiz: string) => {
    if (!topicToQuiz) {
      setError("Please select a topic first.");
      return;
    }
    setIsLoading(true);
    setError(null);
    setQuiz(null);
    try {
      const questions = await generateQuiz(topicToQuiz);
      setQuiz(questions);
      setSelectedTopic(topicToQuiz);
      setCurrentQuestionIndex(0);
      setSelectedAnswer(null);
      setScore(0);
      setShowResult(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unknown error occurred.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    // Automatically start quiz if an initial topic is provided and a quiz isn't already running.
    if (initialTopic && !quiz && !isLoading) {
      startQuiz(initialTopic);
    }
  }, [initialTopic, quiz, isLoading, startQuiz]);
  
  useEffect(() => {
    // This effect runs once on mount and returns a cleanup function that runs on unmount.
    // It ensures that if the user navigates away from a quiz that was started
    // via an initialTopic, that topic is cleared in the parent component.
    // This prevents the quiz from auto-starting again if they navigate back.
    return () => {
      onQuizFinished();
    };
  }, []); // Empty dependency array ensures this is only for mount/unmount.

  const handleAnswer = (answer: string) => {
    if (!quiz) return;
    setSelectedAnswer(answer);
    if (answer === quiz[currentQuestionIndex].correctAnswer) {
      setScore(score + 1);
    }
    setTimeout(() => {
      if (currentQuestionIndex < quiz.length - 1) {
        setCurrentQuestionIndex(currentQuestionIndex + 1);
        setSelectedAnswer(null);
      } else {
        setShowResult(true);
      }
    }, 1000);
  };

  const resetQuiz = () => {
      setQuiz(null);
      setSelectedTopic('');
      setShowResult(false);
      onQuizFinished();
  }

  if (!quiz) {
    return (
      <div className="p-4 sm:p-6 md:p-8 flex justify-center items-center h-full animate-fade-in">
        <div className="max-w-md w-full text-center glass p-8 rounded-2xl shadow-2xl">
            <div className="inline-block bg-accent/20 p-4 rounded-full mb-4 ring-2 ring-accent/50">
                <BrainIcon className="w-16 h-16 mx-auto text-accent"/>
            </div>
            <h1 className="text-3xl font-bold">Brain Buzz Quiz</h1>
            <p className="text-base-content/70 mt-2 mb-6">Test your knowledge with a quick, AI-generated quiz.</p>
            <div className="space-y-4">
                <select 
                    value={selectedTopic} 
                    onChange={e => setSelectedTopic(e.target.value)}
                    className="w-full bg-base-100/50 border-base-300 rounded-lg p-3 focus:ring-2 focus:ring-accent focus:border-transparent transition"
                    disabled={allTopics.length === 0 || isLoading}
                >
                    <option value="">{allTopics.length > 0 ? 'Select a topic' : 'Create a study plan first'}</option>
                    {allTopics.map(topic => <option key={topic} value={topic}>{topic}</option>)}
                </select>
                <button 
                    onClick={() => startQuiz(selectedTopic)} 
                    disabled={!selectedTopic || isLoading}
                    className="w-full btn btn-lg bg-accent hover:bg-accent-focus text-accent-content font-bold py-3 shadow-lg shadow-accent/30"
                >
                    {isLoading ? 'Generating Quiz...' : 'Start Quiz'}
                </button>
                {error && <p className="text-error text-sm mt-2">{error}</p>}
            </div>
        </div>
      </div>
    );
  }

  if (showResult) {
    return (
        <div className="p-4 sm:p-6 md:p-8 flex justify-center items-center h-full animate-fade-in">
            <div className="max-w-md w-full text-center glass p-8 rounded-2xl shadow-2xl">
                <h2 className="text-2xl font-bold">Quiz Complete!</h2>
                <p className="text-6xl font-bold my-4 text-accent">{Math.round((score / quiz.length) * 100)}%</p>
                <p className="text-base-content/70 mb-6">You answered <span className="font-bold text-accent">{score}</span> out of <span className="font-bold text-base-content">{quiz.length}</span> questions correctly.</p>
                <button onClick={resetQuiz} className="btn bg-primary hover:bg-primary-focus text-primary-content shadow-lg shadow-primary/30">
                    Take Another Quiz
                </button>
            </div>
        </div>
    )
  }

  const currentQuestion = quiz[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / quiz.length) * 100;

  return (
    <div className="p-4 sm:p-6 md:p-8 animate-fade-in">
        <div className="max-w-2xl mx-auto glass p-8 rounded-2xl shadow-2xl">
            <div className="mb-4">
                <div className="flex justify-between text-sm text-base-content/70 mb-1">
                    <span>Question {currentQuestionIndex + 1} of {quiz.length}</span>
                    <span>Topic: {selectedTopic}</span>
                </div>
                <div className="w-full bg-base-100 rounded-full h-2.5">
                    <div className="bg-accent h-2.5 rounded-full transition-all duration-500" style={{ width: `${progress}%` }}></div>
                </div>
            </div>

            <h2 className="text-2xl font-bold mb-6 min-h-[6rem] flex items-center">{currentQuestion.question}</h2>
            
            <div className="space-y-4">
                {currentQuestion.options.map((option, index) => {
                    const isSelected = selectedAnswer === option;
                    const isCorrect = option === currentQuestion.correctAnswer;
                    
                    let buttonClass = "btn w-full justify-start text-left h-auto py-3 text-base normal-case font-medium";
                    if(selectedAnswer) {
                        if(isCorrect) {
                            buttonClass += " bg-success text-success-content";
                        } else if (isSelected && !isCorrect) {
                            buttonClass += " bg-error text-error-content";
                        } else {
                             buttonClass += " bg-base-100/50 border-transparent text-base-content/70";
                        }
                    } else {
                        buttonClass += " bg-base-100/50 border-transparent hover:bg-primary hover:text-primary-content";
                    }

                    return (
                        <button 
                            key={index} 
                            onClick={() => handleAnswer(option)}
                            disabled={!!selectedAnswer}
                            className={buttonClass}
                        >
                            <span className="mr-4 font-bold">{String.fromCharCode(65 + index)}</span>
                            {option}
                        </button>
                    )
                })}
            </div>
        </div>
    </div>
  );
};

export default BrainBuzz;

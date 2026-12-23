import React, { useMemo, useState } from 'react';
import { CheckCircle2, HelpCircle, RotateCcw, X, XCircle } from 'lucide-react';
import { QUIZ_QUESTIONS } from '../../data/quizQuestions';
import { useGameStore } from '../../stores/useGameStore';
import { useProgressionStore } from '../../stores/useProgressionStore';
import type { QuizCategory, QuizDifficulty } from '../../types';

const CATEGORIES: Array<'All' | QuizCategory> = [
  'All',
  'Old Testament',
  'New Testament',
  'Bible Characters',
  'Bible History',
  'Scripture Knowledge',
  'Teachings of Jesus',
];

const DIFFICULTIES: Array<'All' | QuizDifficulty> = [
  'All',
  'Beginner',
  'Intermediate',
  'Scholar',
];

export const BibleQuizModal: React.FC = () => {
  const activePanel = useGameStore((s) => s.activePanel);
  const setActivePanel = useGameStore((s) => s.setActivePanel);
  const recordQuizAttempt = useProgressionStore((s) => s.recordQuizAttempt);
  const quizAttempts = useProgressionStore((s) => s.quizAttempts);

  const [category, setCategory] = useState<'All' | QuizCategory>('All');
  const [difficulty, setDifficulty] = useState<'All' | QuizDifficulty>('All');
  const [started, setStarted] = useState(false);
  const [index, setIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const filteredQuestions = useMemo(() => {
    const pool = QUIZ_QUESTIONS.filter((q) => {
      if (category !== 'All' && q.category !== category) return false;
      if (difficulty !== 'All' && q.difficulty !== difficulty) return false;
      return true;
    });
    return pool.slice(0, 8);
  }, [category, difficulty]);

  if (activePanel !== 'quiz') return null;

  const currentQuestion = filteredQuestions[index];

  const handleStart = () => {
    if (filteredQuestions.length === 0) return;
    setStarted(true);
    setIndex(0);
    setSelectedOption(null);
    setScore(0);
    setFinished(false);
  };

  const handleChooseOption = (optIdx: number) => {
    if (selectedOption !== null || !currentQuestion) return;
    setSelectedOption(optIdx);
    if (optIdx === currentQuestion.correctIndex) {
      setScore((s) => s + 1);
    }
  };

  const handleNext = () => {
    if (index + 1 < filteredQuestions.length) {
      setIndex((i) => i + 1);
      setSelectedOption(null);
    } else {
      setFinished(true);
      recordQuizAttempt({
        category,
        score,
        total: filteredQuestions.length,
      });
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/70 p-3 sm:p-6 backdrop-blur-xs">
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col border border-[#c9a252]/35 bg-[#17110d] text-[#f3ebd9] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#c9a252]/20 px-6 py-4">
          <div>
            <div className="text-[11px] uppercase tracking-[0.2em] text-[#c9a252]">
              Scripture Examination
            </div>
            <h2 className="font-serif-scripture text-2xl font-semibold">
              Bible Knowledge Quiz
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setActivePanel('none')}
            className="p-1.5 text-[#cbbba0] hover:text-[#f6efe2]"
            aria-label="Close Quiz"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {!started && (
            <div className="space-y-6">
              <p className="text-sm leading-relaxed text-[#cbbba0]">
                Test your understanding of Scripture across curated questions
                grounded in verified biblical passages.
              </p>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[#c9a252]">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) =>
                      setCategory(e.target.value as 'All' | QuizCategory)
                    }
                    className="mt-1.5 w-full border border-[#c9a252]/30 bg-[#130e0b] px-3 py-2 text-xs text-[#f3ebd9] outline-none"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[#c9a252]">
                    Difficulty
                  </label>
                  <select
                    value={difficulty}
                    onChange={(e) =>
                      setDifficulty(e.target.value as 'All' | QuizDifficulty)
                    }
                    className="mt-1.5 w-full border border-[#c9a252]/30 bg-[#130e0b] px-3 py-2 text-xs text-[#f3ebd9] outline-none"
                  >
                    {DIFFICULTIES.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-between border border-[#c9a252]/20 bg-[#1d1510] px-4 py-3 text-xs text-[#cbbba0]">
                <span>{filteredQuestions.length} verified questions ready</span>
                <button
                  type="button"
                  onClick={handleStart}
                  disabled={filteredQuestions.length === 0}
                  className="border border-[#c9a252] bg-[#c9a252]/20 px-4 py-2 font-medium text-[#fbf6ec] hover:bg-[#c9a252]/30 disabled:opacity-40"
                >
                  Begin Quiz
                </button>
              </div>

              {quizAttempts.length > 0 && (
                <div className="border-t border-[#c9a252]/15 pt-4">
                  <div className="text-[11px] uppercase tracking-wider text-[#c9a252]">
                    Recent Attempts
                  </div>
                  <div className="mt-2 space-y-1.5 text-xs text-[#cbbba0]">
                    {quizAttempts.slice(0, 4).map((a) => (
                      <div
                        key={a.id}
                        className="flex justify-between border border-[#c9a252]/12 px-3 py-2"
                      >
                        <span>{a.category}</span>
                        <span className="text-[#e1c685]">
                          {a.score} / {a.total} (
                          {Math.round((a.score / a.total) * 100)}%)
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {started && !finished && currentQuestion && (
            <div className="space-y-5">
              <div className="flex items-center justify-between text-xs text-[#b9a37d]">
                <span>
                  Question {index + 1} of {filteredQuestions.length} ·{' '}
                  {currentQuestion.category} ({currentQuestion.difficulty})
                </span>
                <span className="text-[#e1c685]">Score: {score}</span>
              </div>

              <h3 className="font-serif-scripture text-2xl leading-snug text-[#f6efe2]">
                {currentQuestion.question}
              </h3>

              <div className="space-y-2.5">
                {currentQuestion.options.map((opt, optIdx) => {
                  const answered = selectedOption !== null;
                  const isCorrect = optIdx === currentQuestion.correctIndex;
                  const isPicked = optIdx === selectedOption;

                  let rowClass =
                    'border-[#c9a252]/25 bg-[#1d1510]/80 hover:border-[#c9a252]/60';
                  if (answered) {
                    if (isCorrect) {
                      rowClass = 'border-[#7ba886] bg-[#36563f]/35 text-[#e4f3e7]';
                    } else if (isPicked) {
                      rowClass = 'border-red-400/60 bg-red-950/30 text-red-200';
                    } else {
                      rowClass = 'border-[#c9a252]/15 opacity-55';
                    }
                  }

                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={answered}
                      onClick={() => handleChooseOption(optIdx)}
                      className={`flex w-full items-center justify-between border px-4 py-3 text-left text-sm transition ${rowClass}`}
                    >
                      <span>{opt}</span>
                      {answered && isCorrect && (
                        <CheckCircle2 className="h-4 w-4 text-[#8ec198]" />
                      )}
                      {answered && isPicked && !isCorrect && (
                        <XCircle className="h-4 w-4 text-red-400" />
                      )}
                    </button>
                  );
                })}
              </div>

              {selectedOption !== null && (
                <div className="border border-[#c9a252]/30 bg-[#201711] p-4 text-xs leading-relaxed">
                  <div className="font-medium text-[#e1c685]">
                    Reference: {currentQuestion.reference}
                  </div>
                  <p className="mt-1 text-[#dfd3bc]">
                    {currentQuestion.explanation}
                  </p>
                  <div className="mt-4 flex justify-end">
                    <button
                      type="button"
                      onClick={handleNext}
                      className="border border-[#c9a252] bg-[#c9a252]/20 px-4 py-2 text-xs font-medium text-[#fbf6ec] hover:bg-[#c9a252]/30"
                    >
                      {index + 1 < filteredQuestions.length
                        ? 'Next Question'
                        : 'Complete Quiz'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {started && finished && (
            <div className="py-6 text-center space-y-4">
              <HelpCircle className="mx-auto h-10 w-10 text-[#c9a252]" />
              <h3 className="font-serif-scripture text-3xl font-semibold text-[#f6efe2]">
                Quiz Completed
              </h3>
              <p className="text-sm text-[#cbbba0]">
                You answered{' '}
                <strong className="text-[#e1c685]">
                  {score} of {filteredQuestions.length}
                </strong>{' '}
                correctly (
                {Math.round((score / filteredQuestions.length) * 100)}%).
              </p>

              <div className="flex justify-center gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setStarted(false)}
                  className="flex items-center gap-1.5 border border-[#c9a252]/40 px-4 py-2 text-xs text-[#f3ebd9] hover:bg-[#c9a252]/15"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Try Another Set
                </button>
                <button
                  type="button"
                  onClick={() => setActivePanel('none')}
                  className="border border-[#c9a252] bg-[#c9a252]/20 px-4 py-2 text-xs font-medium text-[#fbf6ec]"
                >
                  Return to Library
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

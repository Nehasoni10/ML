import { useState } from 'react';
import { ArrowRight, CheckCircle2, Flame, RotateCcw, XCircle } from 'lucide-react';
import { ALL_QUESTIONS, MODULES } from '../data/courseData';
import { CourseProgress, QuizQuestion } from '../types/course';

interface QuizSprintProps {
  progress: CourseProgress;
  onAnswerQuestion: (correct: boolean) => void;
  onFinishSprint: (score: number, bonusXp: number) => void;
  onSound: (kind: 'click' | 'correct' | 'wrong' | 'complete') => void;
}

function buildSprintDeck(): QuizQuestion[] {
  const copy = [...ALL_QUESTIONS];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, 10);
}

const MODULE_NAME_MAP = Object.fromEntries(MODULES.map((m) => [m.id, m.shortTitle]));

export function QuizSprint({
  progress,
  onAnswerQuestion,
  onFinishSprint,
  onSound,
}: QuizSprintProps) {
  const [phase, setPhase] = useState<'ready' | 'active' | 'done'>('ready');
  const [deck, setDeck] = useState<QuizQuestion[]>([]);
  const [idx, setIdx] = useState<number>(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState<number>(0);
  const [combo, setCombo] = useState<number>(0);
  const [maxCombo, setMaxCombo] = useState<number>(0);
  const [earnedXp, setEarnedXp] = useState<number>(0);

  const startSprint = () => {
    setDeck(buildSprintDeck());
    setIdx(0);
    setSelected(null);
    setScore(0);
    setCombo(0);
    setMaxCombo(0);
    setEarnedXp(0);
    setPhase('active');
    onSound('click');
  };

  const current = deck[idx];

  const handleSelect = (optIdx: number) => {
    if (selected !== null || !current) return;
    setSelected(optIdx);
    const ok = optIdx === current.correctIndex;
    onAnswerQuestion(ok);
    if (ok) {
      const nextCombo = combo + 1;
      const mult = nextCombo >= 5 ? 2 : nextCombo >= 3 ? 1.5 : 1;
      const pts = Math.round(20 * mult);
      setScore((s) => s + 1);
      setCombo(nextCombo);
      setMaxCombo((m) => Math.max(m, nextCombo));
      setEarnedXp((x) => x + pts);
      onSound('correct');
    } else {
      setCombo(0);
      onSound('wrong');
    }
  };

  const handleNext = () => {
    if (idx + 1 >= deck.length) {
      setPhase('done');
      onFinishSprint(score, earnedXp);
      onSound('complete');
    } else {
      setIdx((i) => i + 1);
      setSelected(null);
      onSound('click');
    }
  };

  const multiplier = combo >= 5 ? 2 : combo >= 3 ? 1.5 : 1;

  return (
    <div className="max-w-[1200px] mx-auto px-5 md:px-8 py-10 md:py-14 animate-soft-enter">
      <div className="max-w-2xl mx-auto">
        {phase === 'ready' && (
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-8 md:p-10">
            <div className="text-xs font-medium text-[#0284C7] mb-2">
              Mixed Review Challenge · 10 Questions
            </div>
            <h1 className="font-display text-3xl md:text-4xl font-bold tracking-[-0.025em] text-[#0F172A]">
              Quick Quiz Sprint
            </h1>
            <p className="mt-3 text-[15px] text-[#475569] leading-relaxed">
              Test your instincts across all five topics in a shuffled 10-question round. Chain consecutive correct answers to unlock <span className="font-mono font-semibold text-[#0F172A]">1.5×</span> and <span className="font-mono font-semibold text-[#0F172A]">2×</span> XP multipliers.
            </p>

            <div className="mt-7 pt-6 border-t border-[#E2E8F0] grid grid-cols-3 gap-4 text-left">
              <div>
                <div className="text-xs text-[#64748B]">Best Score</div>
                <div className="mt-1 font-mono text-2xl font-semibold text-[#0F172A] tabular-nums">
                  {progress.sprintBestScore}
                  <span className="text-sm text-[#64748B]">/10</span>
                </div>
              </div>
              <div>
                <div className="text-xs text-[#64748B]">Runs Played</div>
                <div className="mt-1 font-mono text-2xl font-semibold text-[#0F172A] tabular-nums">
                  {progress.sprintRuns}
                </div>
              </div>
              <div>
                <div className="text-xs text-[#64748B]">Best Streak</div>
                <div className="mt-1 font-mono text-2xl font-semibold text-[#D97706] tabular-nums">
                  {progress.bestStreak}
                </div>
              </div>
            </div>

            <div className="mt-8">
              <button
                type="button"
                onClick={startSprint}
                className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-medium text-white bg-[#0284C7] hover:bg-[#0369A1] rounded-lg transition-colors cursor-pointer"
              >
                Start Sprint
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {phase === 'active' && current && (
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748B] mb-4">
              <span>
                Question {idx + 1} of {deck.length}
                <span aria-hidden="true" className="mx-1.5">·</span>
                {MODULE_NAME_MAP[current.moduleId]}
              </span>
              <div className="flex items-center gap-3 font-mono tabular-nums">
                {combo >= 2 && (
                  <span className="inline-flex items-center gap-1 text-[#B45309] font-semibold">
                    <Flame className="w-3.5 h-3.5" />
                    {combo} streak ({multiplier}×)
                  </span>
                )}
                <span className="text-[#0F172A] font-semibold">+{earnedXp} XP</span>
              </div>
            </div>

            <div className="h-1.5 w-full bg-[#EEF2F6] rounded-full overflow-hidden mb-6">
              <div
                className="h-full bg-[#0284C7] transition-all duration-200"
                style={{ width: `${((idx + (selected !== null ? 1 : 0)) / deck.length) * 100}%` }}
              />
            </div>

            <h2 className="font-display text-xl font-semibold text-[#0F172A] leading-snug mb-6">
              {current.prompt}
            </h2>

            <div className="space-y-2.5">
              {current.options.map((opt, i) => {
                const isPicked = selected === i;
                const isRight = i === current.correctIndex;
                const show = selected !== null;

                let cls =
                  'bg-[#FAFBFD] border-[#E2E8F0] text-[#0F172A] hover:border-[#0284C7] hover:bg-[#F0F9FF]';
                if (show) {
                  if (isRight) cls = 'bg-[#ECFDF5] border-[#059669] text-[#065F46]';
                  else if (isPicked && !isRight) cls = 'bg-[#FEF2F2] border-[#DC2626] text-[#991B1B]';
                  else cls = 'bg-[#FAFBFD] border-[#E2E8F0] text-[#64748B]';
                }

                return (
                  <button
                    key={i}
                    type="button"
                    disabled={show}
                    onClick={() => handleSelect(i)}
                    className={`w-full text-left px-4 py-3.5 rounded-lg border text-sm font-medium transition-colors flex items-start gap-3 cursor-pointer disabled:cursor-default ${cls}`}
                  >
                    <span className="font-mono text-xs mt-0.5 opacity-75 shrink-0">
                      {String.fromCharCode(65 + i)}.
                    </span>
                    <span className="flex-1 leading-relaxed">{opt}</span>
                    {show && isRight && <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />}
                    {show && isPicked && !isRight && <XCircle className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5" />}
                  </button>
                );
              })}
            </div>

            {selected !== null && (
              <div className="mt-6 pt-5 border-t border-[#E2E8F0]">
                <div
                  className={`text-xs font-semibold mb-1 ${
                    selected === current.correctIndex ? 'text-[#059669]' : 'text-[#DC2626]'
                  }`}
                >
                  {selected === current.correctIndex ? 'Correct' : 'Incorrect'}
                </div>
                <p className="text-sm text-[#475569] leading-relaxed mb-4">
                  {current.explanation}
                </p>
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex items-center gap-2 px-5 py-2 text-sm font-medium text-white bg-[#0284C7] hover:bg-[#0369A1] rounded-lg transition-colors cursor-pointer"
                >
                  {idx + 1 >= deck.length ? 'View Summary' : 'Next Question'}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        )}

        {phase === 'done' && (
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-8 md:p-10 text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#ECFDF5] text-[#059669] mb-4">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h2 className="font-display text-3xl font-bold text-[#0F172A]">
              Sprint Finished — {score} / {deck.length}
            </h2>
            <p className="mt-2 text-sm text-[#475569]">
              You earned <span className="font-mono font-semibold text-[#0284C7]">{earnedXp} XP</span> with a best combo of <span className="font-mono font-semibold text-[#D97706]">{maxCombo}</span> consecutive answers.
            </p>

            <div className="mt-7 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={startSprint}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#0284C7] hover:bg-[#0369A1] rounded-lg transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Play Again
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

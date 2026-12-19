import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Volume2,
  VolumeX,
  XCircle,
} from 'lucide-react';
import { getNextModuleId, getQuestionsForModule } from '../data/courseData';
import { CourseProgress, ModuleId, ModuleInfo } from '../types/course';
import { BiasVarianceLab } from './labs/BiasVarianceLab';
import { DecisionTreeLab } from './labs/DecisionTreeLab';
import { GradientDescentLab } from './labs/GradientDescentLab';
import { KnnLab } from './labs/KnnLab';
import { LinearRegressionLab } from './labs/LinearRegressionLab';

interface ModuleWorkspaceProps {
  module: ModuleInfo;
  progress: CourseProgress;
  initialTab?: 'lab' | 'quiz';
  onBack: () => void;
  onOpenModule: (id: ModuleId) => void;
  onCompleteLab: (id: ModuleId) => void;
  onAnswerQuestion: (correct: boolean) => void;
  onFinishQuiz: (id: ModuleId, score: number, total: number) => void;
  onToggleSound: () => void;
  onSound: (kind: 'click' | 'correct' | 'wrong' | 'complete' | 'badge') => void;
}

export function ModuleWorkspace({
  module,
  progress,
  initialTab = 'lab',
  onBack,
  onOpenModule,
  onCompleteLab,
  onAnswerQuestion,
  onFinishQuiz,
  onToggleSound,
  onSound,
}: ModuleWorkspaceProps) {
  const [tab, setTab] = useState<'lab' | 'quiz'>(initialTab);
  const questions = useMemo(() => getQuestionsForModule(module.id), [module.id]);
  const [qIdx, setQIdx] = useState<number>(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState<number>(0);
  const [quizDone, setQuizDone] = useState<boolean>(false);

  const labDone = progress.completedLabs.includes(module.id);
  const bestQuiz = progress.quizBestScores[module.id];
  const nextId = getNextModuleId(module.id);
  const currentQ = questions[qIdx];

  const handleSelectOption = (idx: number) => {
    if (selected !== null || !currentQ) return;
    setSelected(idx);
    const isCorrect = idx === currentQ.correctIndex;
    onAnswerQuestion(isCorrect);
    if (isCorrect) {
      setQuizScore((s) => s + 1);
      onSound('correct');
    } else {
      onSound('wrong');
    }
  };

  const handleNextQuestion = () => {
    if (qIdx + 1 >= questions.length) {
      setQuizDone(true);
      onFinishQuiz(module.id, quizScore, questions.length);
      onSound('complete');
    } else {
      setQIdx((i) => i + 1);
      setSelected(null);
      onSound('click');
    }
  };

  const handleRetakeQuiz = () => {
    setQIdx(0);
    setSelected(null);
    setQuizScore(0);
    setQuizDone(false);
    onSound('click');
  };

  const renderLab = () => {
    const props = {
      completed: labDone,
      onComplete: () => onCompleteLab(module.id),
      onSound: (kind: 'click' | 'correct' | 'complete') => onSound(kind),
    };
    switch (module.id) {
      case 'linear-regression':
        return <LinearRegressionLab {...props} />;
      case 'gradient-descent':
        return <GradientDescentLab {...props} />;
      case 'knn':
        return <KnnLab {...props} />;
      case 'decision-trees':
        return <DecisionTreeLab {...props} />;
      case 'bias-variance':
        return <BiasVarianceLab {...props} />;
    }
  };

  return (
    <div className="max-w-[1200px] mx-auto px-5 md:px-8 py-8 md:py-10 animate-soft-enter">
      {/* Breadcrumb & sound toggle toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <button
          type="button"
          onClick={() => {
            onSound('click');
            onBack();
          }}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#475569] hover:text-[#0F172A] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Course Map
        </button>

        <div className="flex items-center gap-4 text-xs text-[#64748B]">
          <span>
            Module {module.index} of 05
            <span aria-hidden="true" className="mx-1.5">·</span>
            {module.estimatedMinutes} min
            {labDone && (
              <>
                <span aria-hidden="true" className="mx-1.5">·</span>
                <span className="text-[#059669] font-medium">Lab completed</span>
              </>
            )}
          </span>
          <button
            type="button"
            onClick={onToggleSound}
            aria-label={progress.soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#E2E8F0] bg-white text-[#475569] hover:text-[#0F172A] transition-colors cursor-pointer"
          >
            {progress.soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            <span>{progress.soundEnabled ? 'Sound on' : 'Muted'}</span>
          </button>
        </div>
      </div>

      {/* Module Header */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end pb-7 border-b border-[#E2E8F0] mb-7">
        <div className="lg:col-span-7">
          <div className="text-xs font-medium text-[#0284C7] mb-2">
            Module {module.index} · +{module.labXp} Lab XP · +{module.quizXp} Quiz XP
          </div>
          <h1 className="font-display text-3xl md:text-4xl font-bold tracking-[-0.025em] text-[#0F172A]">
            {module.title}
          </h1>
          <p className="mt-2.5 text-[15px] text-[#475569] leading-relaxed max-w-2xl">
            {module.summary}
          </p>
        </div>

        {/* Formula box */}
        <div className="lg:col-span-5 bg-white border border-[#E2E8F0] rounded-xl p-4">
          <div className="text-[11px] font-medium text-[#64748B] mb-1">Core Equation</div>
          <div className="font-mono text-sm font-semibold text-[#0F172A] break-words">
            {module.formula}
          </div>
          <p className="text-xs text-[#64748B] mt-1.5 leading-relaxed">
            {module.formulaCaption}
          </p>
        </div>
      </div>

      {/* Interactive Workspace Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div className="inline-flex items-center gap-1 p-1 bg-[#EEF2F6] rounded-lg">
          <button
            type="button"
            onClick={() => {
              setTab('lab');
              onSound('click');
            }}
            className={`px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              tab === 'lab' ? 'bg-white text-[#0F172A] shadow-sm' : 'text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            Interactive Lab
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('quiz');
              onSound('click');
            }}
            className={`px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              tab === 'quiz' ? 'bg-white text-[#0F172A] shadow-sm' : 'text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            Checkpoint Quiz ({bestQuiz !== undefined ? `${bestQuiz}/${questions.length}` : `${questions.length} Q`})
          </button>
        </div>

        {tab === 'lab' && labDone && (
          <button
            type="button"
            onClick={() => {
              setTab('quiz');
              onSound('click');
            }}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0284C7] hover:text-[#0369A1] cursor-pointer"
          >
            Take Checkpoint Quiz
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>

      {tab === 'lab' ? (
        <div className="space-y-8">
          {renderLab()}

          {/* Concise key takeaways row below lab */}
          <div className="pt-6 border-t border-[#E2E8F0]">
            <h2 className="font-display text-lg font-semibold text-[#0F172A] mb-4">
              Key Takeaways
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {module.keyTakeaways.map((point, idx) => (
                <div key={idx} className="text-sm leading-relaxed text-[#475569]">
                  <span className="font-mono text-xs font-semibold text-[#0284C7] mr-2">
                    0{idx + 1}.
                  </span>
                  {point}
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        /* Checkpoint Quiz */
        <div className="max-w-2xl mx-auto">
          {quizDone ? (
            <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 sm:p-8 text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#ECFDF5] text-[#059669] mb-4">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h2 className="font-display text-2xl font-bold text-[#0F172A]">
                Quiz Complete — {quizScore} / {questions.length}
              </h2>
              <p className="mt-2 text-sm text-[#475569]">
                {quizScore === questions.length
                  ? 'Perfect score. You have locked in the core intuition for this module.'
                  : 'Good run. Review the lab or try again anytime to push your best score to 3/3.'}
              </p>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handleRetakeQuiz}
                  className="px-4 py-2 text-sm font-medium text-[#0F172A] bg-[#EEF2F6] hover:bg-[#E2E8F0] rounded-lg transition-colors cursor-pointer"
                >
                  Retake Quiz
                </button>
                {nextId ? (
                  <button
                    type="button"
                    onClick={() => {
                      onSound('click');
                      onOpenModule(nextId);
                    }}
                    className="inline-flex items-center gap-2 px-5 py-2 text-sm font-medium text-white bg-[#0284C7] hover:bg-[#0369A1] rounded-lg transition-colors cursor-pointer"
                  >
                    Next Module
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      onSound('click');
                      onBack();
                    }}
                    className="px-5 py-2 text-sm font-medium text-white bg-[#0284C7] hover:bg-[#0369A1] rounded-lg transition-colors cursor-pointer"
                  >
                    Return to Course Map
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 sm:p-8">
              <div className="flex items-center justify-between text-xs text-[#64748B] mb-4">
                <span>
                  Question {qIdx + 1} of {questions.length} · {currentQ.difficulty}
                </span>
                <span className="font-mono tabular-nums text-[#0F172A]">
                  Score: {quizScore}/{questions.length}
                </span>
              </div>

              <div className="h-1.5 w-full bg-[#EEF2F6] rounded-full overflow-hidden mb-6">
                <div
                  className="h-full bg-[#0284C7] transition-all duration-200"
                  style={{ width: `${((qIdx + (selected !== null ? 1 : 0)) / questions.length) * 100}%` }}
                />
              </div>

              <h2 className="font-display text-xl font-semibold text-[#0F172A] leading-snug mb-6">
                {currentQ.prompt}
              </h2>

              <div className="space-y-2.5">
                {currentQ.options.map((opt, idx) => {
                  const isPicked = selected === idx;
                  const isRight = idx === currentQ.correctIndex;
                  const showResult = selected !== null;

                  let style =
                    'bg-[#FAFBFD] border-[#E2E8F0] text-[#0F172A] hover:border-[#0284C7] hover:bg-[#F0F9FF]';
                  if (showResult) {
                    if (isRight) {
                      style = 'bg-[#ECFDF5] border-[#059669] text-[#065F46]';
                    } else if (isPicked && !isRight) {
                      style = 'bg-[#FEF2F2] border-[#DC2626] text-[#991B1B]';
                    } else {
                      style = 'bg-[#FAFBFD] border-[#E2E8F0] text-[#64748B]';
                    }
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={showResult}
                      onClick={() => handleSelectOption(idx)}
                      className={`w-full text-left px-4 py-3.5 rounded-lg border text-sm font-medium transition-colors flex items-start gap-3 cursor-pointer disabled:cursor-default ${style}`}
                    >
                      <span className="font-mono text-xs mt-0.5 shrink-0 opacity-75">
                        {String.fromCharCode(65 + idx)}.
                      </span>
                      <span className="flex-1 leading-relaxed">{opt}</span>
                      {showResult && isRight && (
                        <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
                      )}
                      {showResult && isPicked && !isRight && (
                        <XCircle className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5" />
                      )}
                    </button>
                  );
                })}
              </div>

              {selected !== null && (
                <div className="mt-6 pt-5 border-t border-[#E2E8F0]">
                  <div
                    className={`text-xs font-semibold mb-1 ${
                      selected === currentQ.correctIndex ? 'text-[#059669]' : 'text-[#DC2626]'
                    }`}
                  >
                    {selected === currentQ.correctIndex ? 'Correct · +30 XP' : 'Not quite'}
                  </div>
                  <p className="text-sm text-[#475569] leading-relaxed mb-4">
                    {currentQ.explanation}
                  </p>
                  <button
                    type="button"
                    onClick={handleNextQuestion}
                    className="inline-flex items-center gap-2 px-5 py-2 text-sm font-medium text-white bg-[#0284C7] hover:bg-[#0369A1] rounded-lg transition-colors cursor-pointer"
                  >
                    {qIdx + 1 >= questions.length ? 'Finish Quiz' : 'Next Question'}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

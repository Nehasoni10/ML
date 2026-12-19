import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, Play } from 'lucide-react';
import { Header } from './components/Header';
import { BiasVarianceLab } from './components/labs/BiasVarianceLab';
import { DecisionTreeLab } from './components/labs/DecisionTreeLab';
import { GradientDescentLab } from './components/labs/GradientDescentLab';
import { KnnLab } from './components/labs/KnnLab';
import { LinearRegressionLab } from './components/labs/LinearRegressionLab';
import { ModuleWorkspace } from './components/ModuleWorkspace';
import { ProgressView } from './components/ProgressView';
import { QuizSprint } from './components/QuizSprint';
import { SafeImage } from './components/SafeImage';
import { ToastBanner } from './components/ToastBanner';
import { BADGES, HERO_IMAGE, MODULES } from './data/courseData';
import { CourseProgress, ModuleId, ToastItem, ViewRoute } from './types/course';
import { playSound } from './utils/sound';
import {
  getRankInfo,
  INITIAL_PROGRESS,
  loadProgress,
  saveProgress,
} from './utils/storage';

const LAB_BADGE_MAP: Record<ModuleId, string> = {
  'linear-regression': 'first-fit',
  'gradient-descent': 'valley-walker',
  knn: 'neighbor-scout',
  'decision-trees': 'tree-splitter',
  'bias-variance': 'curve-balancer',
};

export default function App() {
  const [progress, setProgress] = useState<CourseProgress>(() => loadProgress());
  const [view, setView] = useState<ViewRoute>('home');
  const [activeModuleId, setActiveModuleId] = useState<ModuleId>('linear-regression');
  const [playgroundId, setPlaygroundId] = useState<ModuleId>('linear-regression');
  const [toast, setToast] = useState<ToastItem | null>(null);
  const toastTimer = useRef<number | null>(null);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const showToast = useCallback((item: Omit<ToastItem, 'id'>) => {
    setToast({ ...item, id: Date.now() });
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => {
      setToast(null);
    }, 3200);
  }, []);

  const triggerSound = useCallback(
    (kind: 'click' | 'correct' | 'wrong' | 'complete' | 'badge') => {
      playSound(kind, progress.soundEnabled);
    },
    [progress.soundEnabled]
  );

  const nextRecommendedModule = useMemo(() => {
    const firstIncomplete = MODULES.find((m) => !progress.completedLabs.includes(m.id));
    if (firstIncomplete) return firstIncomplete;
    if (progress.lastModuleId) {
      return MODULES.find((m) => m.id === progress.lastModuleId) ?? MODULES[0];
    }
    return MODULES[0];
  }, [progress.completedLabs, progress.lastModuleId]);

  const rank = useMemo(() => getRankInfo(progress.xp), [progress.xp]);

  const openModule = useCallback(
    (id: ModuleId) => {
      setActiveModuleId(id);
      setView('module');
      setProgress((prev) => ({ ...prev, lastModuleId: id }));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  const handleNavigate = useCallback((nextView: ViewRoute) => {
    setView(nextView);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handlePrimaryAction = useCallback(() => {
    playSound('click', progress.soundEnabled);
    openModule(nextRecommendedModule.id);
  }, [nextRecommendedModule.id, openModule, progress.soundEnabled]);

  const handleCompleteLab = useCallback(
    (moduleId: ModuleId) => {
      const mod = MODULES.find((m) => m.id === moduleId);
      if (!mod) return;

      setProgress((prev) => {
        if (prev.completedLabs.includes(moduleId)) return prev;
        const completedLabs = [...prev.completedLabs, moduleId];
        const newBadges = [...prev.earnedBadges];
        const labBadge = LAB_BADGE_MAP[moduleId];
        let earnedBadgeTitle: string | null = null;

        if (!newBadges.includes(labBadge)) {
          newBadges.push(labBadge);
          earnedBadgeTitle = BADGES.find((b) => b.id === labBadge)?.title ?? null;
        }
        if (completedLabs.length === MODULES.length && !newBadges.includes('course-graduate')) {
          newBadges.push('course-graduate');
          earnedBadgeTitle = 'Core Graduate';
        }

        if (earnedBadgeTitle) {
          playSound('badge', prev.soundEnabled);
          showToast({
            title: `Badge unlocked: ${earnedBadgeTitle}`,
            subtitle: `+${mod.labXp} XP`,
            tone: 'badge',
          });
        } else {
          playSound('complete', prev.soundEnabled);
          showToast({
            title: `Lab completed`,
            subtitle: `+${mod.labXp} XP`,
            tone: 'success',
          });
        }

        return {
          ...prev,
          xp: prev.xp + mod.labXp,
          completedLabs,
          earnedBadges: newBadges,
        };
      });
    },
    [showToast]
  );

  const handleAnswerQuestion = useCallback((correct: boolean) => {
    setProgress((prev) => {
      const nextStreak = correct ? prev.streak + 1 : 0;
      return {
        ...prev,
        streak: nextStreak,
        bestStreak: Math.max(prev.bestStreak, nextStreak),
        totalQuestionsAnswered: prev.totalQuestionsAnswered + 1,
        totalQuestionsCorrect: prev.totalQuestionsCorrect + (correct ? 1 : 0),
        xp: prev.xp + (correct ? 30 : 0),
      };
    });
  }, []);

  const handleFinishQuiz = useCallback(
    (moduleId: ModuleId, score: number, total: number) => {
      setProgress((prev) => {
        const prevBest = prev.quizBestScores[moduleId] ?? -1;
        const improved = score > prevBest;
        const bonus = score === total && prevBest < total ? 30 : 0;
        if (bonus > 0) {
          showToast({
            title: 'Perfect quiz bonus',
            subtitle: `+${bonus} XP`,
            tone: 'xp',
          });
        }
        return {
          ...prev,
          xp: prev.xp + bonus,
          quizBestScores: improved
            ? { ...prev.quizBestScores, [moduleId]: score }
            : prev.quizBestScores,
        };
      });
    },
    [showToast]
  );

  const handleFinishSprint = useCallback(
    (score: number, bonusXp: number) => {
      setProgress((prev) => ({
        ...prev,
        sprintBestScore: Math.max(prev.sprintBestScore, score),
        sprintRuns: prev.sprintRuns + 1,
        xp: prev.xp + bonusXp,
      }));
      showToast({
        title: `Sprint complete: ${score}/10`,
        subtitle: `+${bonusXp} XP`,
        tone: 'xp',
      });
    },
    [showToast]
  );

  const handleToggleSound = useCallback(() => {
    setProgress((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }));
  }, []);

  const handleResetProgress = useCallback(() => {
    setProgress(INITIAL_PROGRESS);
    showToast({
      title: 'Progress cleared',
      subtitle: 'Starting fresh',
      tone: 'xp',
    });
  }, [showToast]);

  const activeModule = useMemo(
    () => MODULES.find((m) => m.id === activeModuleId) ?? MODULES[0],
    [activeModuleId]
  );

  const primaryLabel =
    progress.completedLabs.length === 0
      ? 'Start Course'
      : progress.completedLabs.length === MODULES.length
      ? 'Review Labs'
      : `Continue ${nextRecommendedModule.index}`;

  const renderPlaygroundLab = () => {
    const labProps = {
      completed: progress.completedLabs.includes(playgroundId),
      onComplete: () => handleCompleteLab(playgroundId),
      onSound: (kind: 'click' | 'correct' | 'complete') => triggerSound(kind),
    };
    switch (playgroundId) {
      case 'linear-regression':
        return <LinearRegressionLab {...labProps} />;
      case 'gradient-descent':
        return <GradientDescentLab {...labProps} />;
      case 'knn':
        return <KnnLab {...labProps} />;
      case 'decision-trees':
        return <DecisionTreeLab {...labProps} />;
      case 'bias-variance':
        return <BiasVarianceLab {...labProps} />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F8FB] text-[#0F172A]">
      <Header
        currentView={view}
        onNavigate={handleNavigate}
        onPrimaryAction={handlePrimaryAction}
        primaryLabel={primaryLabel}
      />

      <main className="flex-1">
        {view === 'home' && (
          <div className="max-w-[1200px] mx-auto px-5 md:px-8 pt-10 md:pt-14 pb-16 space-y-14">
            {/* Hero Split — Balanced 2-Column */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-center">
                <div className="text-xs font-medium text-[#0284C7] mb-3">
                  5 interactive modules · Self-paced foundations
                </div>
                <h1 className="font-display text-[clamp(2.25rem,4vw,3.45rem)] font-bold leading-[1.08] tracking-[-0.03em] text-[#0F172A]">
                  Learn machine learning by turning the knobs.
                </h1>
                <p className="mt-4 text-[16px] text-[#475569] leading-[1.65] max-w-[52ch]">
                  Master regression, gradient descent, nearest neighbors, decision trees, and overfitting through hands-on visual missions and quick checkpoint quizzes.
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={handlePrimaryAction}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#0284C7] hover:bg-[#0369A1] active:scale-[0.98] rounded-lg transition-all cursor-pointer whitespace-nowrap"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    {progress.completedLabs.length === 0
                      ? 'Start Module 01'
                      : `Open ${nextRecommendedModule.shortTitle}`}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      triggerSound('click');
                      handleNavigate('sprint');
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-[#0F172A] hover:text-[#0284C7] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Take Quick Quiz
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="w-full h-full min-h-[260px] rounded-xl overflow-hidden border border-[#E2E8F0] bg-white">
                  <SafeImage
                    src={HERO_IMAGE}
                    alt="Sculpted white mathematical loss surface intersected by translucent cobalt coordinate planes and spheres"
                    className="w-full h-full object-cover block"
                  />
                </div>
              </div>
            </section>

            {/* Full-Width 4-Column Learner Snapshot Row */}
            <section
              aria-label="Course progress snapshot"
              className="grid grid-cols-2 md:grid-cols-4 bg-white border border-[#E2E8F0] rounded-xl divide-y md:divide-y-0 md:divide-x divide-[#E2E8F0]"
            >
              <div className="p-5">
                <div className="text-xs text-[#64748B]">Current Rank</div>
                <div className="mt-1 font-display text-lg font-semibold text-[#0F172A]">
                  Level {rank.level} · {rank.title}
                </div>
              </div>
              <div className="p-5">
                <div className="text-xs text-[#64748B]">Total Experience</div>
                <div className="mt-1 font-mono text-2xl font-semibold text-[#0284C7] tabular-nums">
                  {progress.xp} XP
                </div>
              </div>
              <div className="p-5">
                <div className="text-xs text-[#64748B]">Labs Completed</div>
                <div className="mt-1 font-mono text-2xl font-semibold text-[#0F172A] tabular-nums">
                  {progress.completedLabs.length} / {MODULES.length}
                </div>
              </div>
              <div className="p-5">
                <div className="text-xs text-[#64748B]">Answer Streak</div>
                <div className="mt-1 font-mono text-2xl font-semibold text-[#D97706] tabular-nums">
                  {progress.streak}
                </div>
              </div>
            </section>

            {/* Course Path Grid */}
            <section>
              <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
                <div>
                  <h2 className="font-display text-2xl md:text-3xl font-bold tracking-[-0.02em] text-[#0F172A]">
                    Course Path
                  </h2>
                  <p className="text-sm text-[#475569] mt-1">
                    Each module pairs one interactive simulation mission with a 3-question checkpoint quiz.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleNavigate('playgrounds')}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0284C7] hover:text-[#0369A1] cursor-pointer whitespace-nowrap"
                >
                  Open all playgrounds
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {MODULES.map((mod) => {
                  const done = progress.completedLabs.includes(mod.id);
                  const best = progress.quizBestScores[mod.id];
                  return (
                    <button
                      key={mod.id}
                      type="button"
                      onClick={() => {
                        triggerSound('click');
                        openModule(mod.id);
                      }}
                      className="group text-left bg-white border border-[#E2E8F0] hover:border-[#94A3B8] rounded-xl overflow-hidden transition-all flex flex-col cursor-pointer"
                    >
                      <div className="aspect-[4/3] w-full bg-[#EEF2F6] overflow-hidden border-b border-[#E2E8F0]">
                        <SafeImage
                          src={mod.imagePath}
                          alt={mod.imageAlt}
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                      </div>

                      <div className="p-5 flex-1 flex flex-col">
                        <div className="flex items-center gap-2 text-xs text-[#64748B] mb-2">
                          <span className="font-mono font-medium text-[#0F172A]">
                            Module {mod.index}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{mod.estimatedMinutes} min</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">+{mod.labXp} XP</span>
                        </div>

                        <h3 className="font-display text-xl font-semibold text-[#0F172A] group-hover:text-[#0284C7] transition-colors">
                          {mod.title}
                        </h3>
                        <p className="mt-1.5 text-sm text-[#475569] leading-relaxed flex-1">
                          {mod.subtitle}
                        </p>

                        <div className="mt-5 pt-3.5 border-t border-[#E2E8F0] flex items-center justify-between text-xs font-medium">
                          {done ? (
                            <span className="inline-flex items-center gap-1.5 text-[#059669]">
                              <CheckCircle2 className="w-4 h-4 shrink-0" />
                              Lab done{best !== undefined ? ` · Quiz ${best}/3` : ''}
                            </span>
                          ) : (
                            <span className="text-[#0284C7]">Start mission</span>
                          )}
                          <ArrowRight className="w-4 h-4 text-[#64748B] group-hover:text-[#0284C7] group-hover:translate-x-0.5 transition-all" />
                        </div>
                      </div>
                    </button>
                  );
                })}

                {/* 6th slot: Quick Sprint Review Card */}
                <button
                  type="button"
                  onClick={() => {
                    triggerSound('click');
                    handleNavigate('sprint');
                  }}
                  className="group text-left bg-[#0F172A] text-white border border-[#0F172A] hover:bg-[#1E293B] rounded-xl p-6 flex flex-col justify-between transition-colors cursor-pointer"
                >
                  <div>
                    <div className="text-xs text-[#38BDF8] font-medium mb-3">
                      Bonus Challenge · 10 questions
                    </div>
                    <h3 className="font-display text-2xl font-bold leading-tight">
                      Mixed Review Sprint
                    </h3>
                    <p className="mt-2.5 text-sm text-slate-300 leading-relaxed">
                      Pull ten shuffled questions across all five topics and build consecutive answer streaks for up to 2× XP.
                    </p>
                  </div>

                  <div className="mt-8 pt-4 border-t border-white/15 flex items-center justify-between text-sm font-medium">
                    <span className="font-mono tabular-nums text-slate-200">
                      Best: {progress.sprintBestScore}/10
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-[#38BDF8]">
                      Launch Sprint
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                    </span>
                  </div>
                </button>
              </div>
            </section>
          </div>
        )}

        {view === 'playgrounds' && (
          <div className="max-w-[1200px] mx-auto px-5 md:px-8 py-10 md:py-12 animate-soft-enter">
            <div className="mb-7">
              <div className="text-xs font-medium text-[#0284C7] mb-1.5">
                Interactive Sandbox
              </div>
              <h1 className="font-display text-3xl font-bold tracking-[-0.025em] text-[#0F172A]">
                All ML Playgrounds
              </h1>
              <p className="mt-1.5 text-sm text-[#475569]">
                Switch freely between all five live mathematical simulations.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1 p-1 bg-[#EEF2F6] rounded-lg mb-7 w-fit max-w-full">
              {MODULES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setPlaygroundId(m.id);
                    triggerSound('click');
                  }}
                  className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    playgroundId === m.id
                      ? 'bg-white text-[#0F172A] shadow-sm'
                      : 'text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  {m.shortTitle}
                </button>
              ))}
            </div>

            {renderPlaygroundLab()}
          </div>
        )}

        {view === 'module' && (
          <ModuleWorkspace
            key={activeModule.id}
            module={activeModule}
            progress={progress}
            onBack={() => handleNavigate('home')}
            onOpenModule={openModule}
            onCompleteLab={handleCompleteLab}
            onAnswerQuestion={handleAnswerQuestion}
            onFinishQuiz={handleFinishQuiz}
            onToggleSound={handleToggleSound}
            onSound={triggerSound}
          />
        )}

        {view === 'sprint' && (
          <QuizSprint
            progress={progress}
            onAnswerQuestion={handleAnswerQuestion}
            onFinishSprint={handleFinishSprint}
            onSound={triggerSound}
          />
        )}

        {view === 'progress' && (
          <ProgressView
            progress={progress}
            onOpenModule={openModule}
            onResetProgress={handleResetProgress}
          />
        )}
      </main>

      <footer className="border-t border-[#E2E8F0] bg-white/60 mt-8">
        <div className="max-w-[1200px] mx-auto px-5 md:px-8 py-6 flex flex-wrap items-center justify-between gap-4 text-xs text-[#64748B]">
          <span className="font-display font-semibold text-[#0F172A] text-sm">
            Pattern Lab
          </span>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => handleNavigate('home')}
              className="hover:text-[#0F172A] transition-colors cursor-pointer"
            >
              Course Map
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('playgrounds')}
              className="hover:text-[#0F172A] transition-colors cursor-pointer"
            >
              Playgrounds
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('sprint')}
              className="hover:text-[#0F172A] transition-colors cursor-pointer"
            >
              Quick Quiz
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('progress')}
              className="hover:text-[#0F172A] transition-colors cursor-pointer"
            >
              Progress
            </button>
          </div>
          <span>Progress saves automatically in your browser</span>
        </div>
      </footer>

      <ToastBanner toast={toast} />
    </div>
  );
}

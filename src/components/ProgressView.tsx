import { useState } from 'react';
import {
  Activity,
  Award,
  CheckCircle2,
  Compass,
  GitBranch,
  RotateCcw,
  Ruler,
  TrendingDown,
} from 'lucide-react';
import { BADGES, MODULES } from '../data/courseData';
import { BadgeDef, CourseProgress, ModuleId } from '../types/course';
import { getRankInfo } from '../utils/storage';

interface ProgressViewProps {
  progress: CourseProgress;
  onOpenModule: (id: ModuleId) => void;
  onResetProgress: () => void;
}

function BadgeIcon({ icon, earned }: { icon: BadgeDef['icon']; earned: boolean }) {
  const cls = `w-5 h-5 ${earned ? 'text-[#0284C7]' : 'text-[#94A3B8]'}`;
  switch (icon) {
    case 'ruler':
      return <Ruler className={cls} />;
    case 'trending-down':
      return <TrendingDown className={cls} />;
    case 'compass':
      return <Compass className={cls} />;
    case 'git-branch':
      return <GitBranch className={cls} />;
    case 'activity':
      return <Activity className={cls} />;
    case 'award':
      return <Award className={`w-5 h-5 ${earned ? 'text-[#D97706]' : 'text-[#94A3B8]'}`} />;
  }
}

export function ProgressView({
  progress,
  onOpenModule,
  onResetProgress,
}: ProgressViewProps) {
  const [confirmReset, setConfirmReset] = useState(false);
  const rank = getRankInfo(progress.xp);
  const accuracy =
    progress.totalQuestionsAnswered > 0
      ? Math.round((progress.totalQuestionsCorrect / progress.totalQuestionsAnswered) * 100)
      : 0;

  return (
    <div className="max-w-[1200px] mx-auto px-5 md:px-8 py-10 md:py-12 animate-soft-enter space-y-10">
      {/* Header & Rank Bar */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 md:p-8">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-5">
          <div>
            <div className="text-xs font-medium text-[#0284C7] mb-1">
              Level {rank.level} · {rank.title}
            </div>
            <h1 className="font-display text-3xl font-bold tracking-[-0.025em] text-[#0F172A]">
              Your Learning Progress
            </h1>
          </div>
          <div className="font-mono text-2xl font-semibold text-[#0F172A] tabular-nums">
            {progress.xp} <span className="text-sm font-normal text-[#64748B]">XP total</span>
          </div>
        </div>

        <div className="h-2.5 w-full bg-[#EEF2F6] rounded-full overflow-hidden">
          <div
            className="h-full bg-[#0284C7] rounded-full transition-all duration-300"
            style={{ width: `${rank.progressPct}%` }}
          />
        </div>
        <div className="mt-2 flex items-center justify-between text-xs text-[#64748B] font-mono tabular-nums">
          <span>Level {rank.level} ({rank.currentMinXp} XP)</span>
          <span>
            {rank.nextLevelXp > rank.currentMinXp
              ? `Next level at ${rank.nextLevelXp} XP`
              : 'Max rank reached'}
          </span>
        </div>

        {/* Summary Stats */}
        <div className="mt-7 pt-6 border-t border-[#E2E8F0] grid grid-cols-2 md:grid-cols-4 gap-6">
          <div>
            <div className="text-xs text-[#64748B]">Labs Completed</div>
            <div className="mt-1 font-mono text-2xl font-semibold text-[#0F172A] tabular-nums">
              {progress.completedLabs.length} / {MODULES.length}
            </div>
          </div>
          <div>
            <div className="text-xs text-[#64748B]">Quiz Accuracy</div>
            <div className="mt-1 font-mono text-2xl font-semibold text-[#0F172A] tabular-nums">
              {accuracy}%
            </div>
          </div>
          <div>
            <div className="text-xs text-[#64748B]">Best Streak</div>
            <div className="mt-1 font-mono text-2xl font-semibold text-[#D97706] tabular-nums">
              {progress.bestStreak}
            </div>
          </div>
          <div>
            <div className="text-xs text-[#64748B]">Badges Earned</div>
            <div className="mt-1 font-mono text-2xl font-semibold text-[#059669] tabular-nums">
              {progress.earnedBadges.length} / {BADGES.length}
            </div>
          </div>
        </div>
      </div>

      {/* Mastery Badges */}
      <section>
        <h2 className="font-display text-xl font-semibold text-[#0F172A] mb-4">
          Mastery Badges
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {BADGES.map((badge) => {
            const earned = progress.earnedBadges.includes(badge.id);
            return (
              <div
                key={badge.id}
                className={`p-4 rounded-xl border transition-colors flex items-start gap-3.5 ${
                  earned
                    ? 'bg-white border-[#CBD5E1]'
                    : 'bg-[#FAFBFD] border-[#E2E8F0] opacity-75'
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                    earned ? 'bg-[#F0F9FF]' : 'bg-[#EEF2F6]'
                  }`}
                >
                  <BadgeIcon icon={badge.icon} earned={earned} />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#0F172A]">
                    <span className="truncate">{badge.title}</span>
                    {earned && (
                      <span className="text-[11px] font-medium text-[#059669] shrink-0">
                        Earned
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#64748B] mt-0.5 leading-relaxed">
                    {badge.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Module Breakdown Table */}
      <section>
        <h2 className="font-display text-xl font-semibold text-[#0F172A] mb-4">
          Curriculum Checklist
        </h2>
        <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#E2E8F0] text-xs font-medium text-[#64748B]">
                <th className="py-3 px-4">Module</th>
                <th className="py-3 px-4">Interactive Lab</th>
                <th className="py-3 px-4">Quiz Best</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {MODULES.map((mod) => {
                const labDone = progress.completedLabs.includes(mod.id);
                const best = progress.quizBestScores[mod.id];
                return (
                  <tr key={mod.id} className="hover:bg-[#FAFBFD] transition-colors">
                    <td className="py-3.5 px-4 font-medium text-[#0F172A]">
                      <span className="font-mono text-xs text-[#64748B] mr-2.5">{mod.index}</span>
                      {mod.title}
                    </td>
                    <td className="py-3.5 px-4 text-[#475569]">
                      {labDone ? (
                        <span className="inline-flex items-center gap-1.5 text-[#059669] font-medium">
                          <CheckCircle2 className="w-4 h-4 shrink-0" />
                          Completed
                        </span>
                      ) : (
                        <span className="text-[#64748B]">Not started</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 font-mono tabular-nums text-[#0F172A]">
                      {best !== undefined ? `${best} / 3` : '—'}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => onOpenModule(mod.id)}
                        className="text-xs font-medium text-[#0284C7] hover:text-[#0369A1] whitespace-nowrap cursor-pointer"
                      >
                        {labDone ? 'Revisit' : 'Open Lab'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Safe inline reset */}
      <div className="pt-4 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-4">
        <p className="text-xs text-[#64748B]">
          Progress is saved locally in your browser. Resetting clears XP, streaks, completed labs, and badges.
        </p>
        {confirmReset ? (
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-[#DC2626]">Clear all progress?</span>
            <button
              type="button"
              onClick={() => {
                onResetProgress();
                setConfirmReset(false);
              }}
              className="px-3 py-1.5 text-xs font-medium text-white bg-[#DC2626] hover:bg-[#B91C1C] rounded-lg cursor-pointer"
            >
              Confirm Reset
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="px-3 py-1.5 text-xs font-medium text-[#475569] bg-[#EEF2F6] hover:bg-[#E2E8F0] rounded-lg cursor-pointer"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#475569] hover:text-[#DC2626] border border-[#E2E8F0] bg-white rounded-lg transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Progress
          </button>
        )}
      </div>
    </div>
  );
}

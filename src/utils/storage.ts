import { CourseProgress } from '../types/course';

const STORAGE_KEY = 'pattern_lab_progress_v1';

export const INITIAL_PROGRESS: CourseProgress = {
  xp: 0,
  streak: 0,
  bestStreak: 0,
  completedLabs: [],
  quizBestScores: {},
  sprintBestScore: 0,
  sprintRuns: 0,
  totalQuestionsAnswered: 0,
  totalQuestionsCorrect: 0,
  earnedBadges: [],
  lastModuleId: null,
  soundEnabled: true,
};

export function loadProgress(): CourseProgress {
  if (typeof window === 'undefined') return INITIAL_PROGRESS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<CourseProgress>;
    return {
      xp: typeof parsed.xp === 'number' && Number.isFinite(parsed.xp) ? parsed.xp : 0,
      streak: typeof parsed.streak === 'number' ? parsed.streak : 0,
      bestStreak: typeof parsed.bestStreak === 'number' ? parsed.bestStreak : 0,
      completedLabs: Array.isArray(parsed.completedLabs) ? parsed.completedLabs : [],
      quizBestScores:
        parsed.quizBestScores && typeof parsed.quizBestScores === 'object'
          ? parsed.quizBestScores
          : {},
      sprintBestScore: typeof parsed.sprintBestScore === 'number' ? parsed.sprintBestScore : 0,
      sprintRuns: typeof parsed.sprintRuns === 'number' ? parsed.sprintRuns : 0,
      totalQuestionsAnswered:
        typeof parsed.totalQuestionsAnswered === 'number' ? parsed.totalQuestionsAnswered : 0,
      totalQuestionsCorrect:
        typeof parsed.totalQuestionsCorrect === 'number' ? parsed.totalQuestionsCorrect : 0,
      earnedBadges: Array.isArray(parsed.earnedBadges) ? parsed.earnedBadges : [],
      lastModuleId: parsed.lastModuleId ?? null,
      soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
    };
  } catch {
    return INITIAL_PROGRESS;
  }
}

export function saveProgress(progress: CourseProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota issues
  }
}

export interface RankInfo {
  level: number;
  title: string;
  currentMinXp: number;
  nextLevelXp: number;
  progressPct: number;
}

const RANKS = [
  { level: 1, title: 'Curious Novice', minXp: 0 },
  { level: 2, title: 'Data Observer', minXp: 150 },
  { level: 3, title: 'Pattern Analyst', minXp: 350 },
  { level: 4, title: 'Model Builder', minXp: 650 },
  { level: 5, title: 'Field Practitioner', minXp: 1000 },
  { level: 6, title: 'ML Architect', minXp: 1450 },
];

export function getRankInfo(xp: number): RankInfo {
  let idx = 0;
  for (let i = 0; i < RANKS.length; i++) {
    if (xp >= RANKS[i].minXp) idx = i;
  }
  const current = RANKS[idx];
  const next = RANKS[idx + 1];
  if (!next) {
    return {
      level: current.level,
      title: current.title,
      currentMinXp: current.minXp,
      nextLevelXp: current.minXp,
      progressPct: 100,
    };
  }
  const span = next.minXp - current.minXp;
  const pct = Math.min(100, Math.max(0, Math.round(((xp - current.minXp) / span) * 100)));
  return {
    level: current.level,
    title: current.title,
    currentMinXp: current.minXp,
    nextLevelXp: next.minXp,
    progressPct: pct,
  };
}

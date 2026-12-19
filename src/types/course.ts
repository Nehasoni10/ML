export type ModuleId =
  | 'linear-regression'
  | 'gradient-descent'
  | 'knn'
  | 'decision-trees'
  | 'bias-variance';

export type ViewRoute = 'home' | 'playgrounds' | 'module' | 'sprint' | 'progress';

export interface QuizQuestion {
  id: string;
  moduleId: ModuleId;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  difficulty: 'Core' | 'Applied';
}

export interface ModuleInfo {
  id: ModuleId;
  index: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  summary: string;
  formula: string;
  formulaCaption: string;
  keyTakeaways: string[];
  imagePath: string;
  imageAlt: string;
  estimatedMinutes: number;
  labXp: number;
  quizXp: number;
  missionSummary: string;
}

export interface BadgeDef {
  id: string;
  title: string;
  description: string;
  icon: 'ruler' | 'trending-down' | 'compass' | 'git-branch' | 'activity' | 'award';
}

export interface CourseProgress {
  xp: number;
  streak: number;
  bestStreak: number;
  completedLabs: ModuleId[];
  quizBestScores: Partial<Record<ModuleId, number>>; // 0 to 3
  sprintBestScore: number; // 0 to 10
  sprintRuns: number;
  totalQuestionsAnswered: number;
  totalQuestionsCorrect: number;
  earnedBadges: string[];
  lastModuleId: ModuleId | null;
  soundEnabled: boolean;
}

export interface ToastItem {
  id: number;
  title: string;
  subtitle?: string;
  tone: 'success' | 'xp' | 'badge';
}

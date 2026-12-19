// ---------- Linear Regression ----------

export interface Point2D {
  x: number;
  y: number;
}

export function computeOLS(points: Point2D[]): { m: number; b: number } {
  const n = points.length;
  if (n === 0) return { m: 0, b: 0 };
  const meanX = points.reduce((s, p) => s + p.x, 0) / n;
  const meanY = points.reduce((s, p) => s + p.y, 0) / n;
  let num = 0;
  let den = 0;
  for (const p of points) {
    const dx = p.x - meanX;
    num += dx * (p.y - meanY);
    den += dx * dx;
  }
  const m = den === 0 ? 0 : num / den;
  const b = meanY - m * meanX;
  return { m, b };
}

export function computeLinearMetrics(
  points: Point2D[],
  m: number,
  b: number
): { mse: number; rmse: number; r2: number } {
  const n = points.length;
  if (n === 0) return { mse: 0, rmse: 0, r2: 0 };
  const meanY = points.reduce((s, p) => s + p.y, 0) / n;
  let ssRes = 0;
  let ssTot = 0;
  for (const p of points) {
    const pred = m * p.x + b;
    const err = p.y - pred;
    ssRes += err * err;
    const dy = p.y - meanY;
    ssTot += dy * dy;
  }
  const mse = ssRes / n;
  const r2 = ssTot === 0 ? 1 : 1 - ssRes / ssTot;
  return { mse, rmse: Math.sqrt(mse), r2 };
}

// ---------- Gradient Descent ----------

export type TerrainId = 'bowl' | 'ravine' | 'local';

export interface TerrainDef {
  id: TerrainId;
  label: string;
  description: string;
  xMin: number;
  xMax: number;
  yMax: number;
  defaultStart: number;
  defaultLr: number;
  fn: (w: number) => number;
  grad: (w: number) => number;
  formula: string;
}

export const TERRAINS: Record<TerrainId, TerrainDef> = {
  bowl: {
    id: 'bowl',
    label: 'Convex Bowl',
    description: 'A smooth single valley where every downhill step leads to the unique global minimum.',
    xMin: -4,
    xMax: 4,
    yMax: 10,
    defaultStart: -3.2,
    defaultLr: 0.25,
    fn: (w) => 0.55 * w * w + 0.15,
    grad: (w) => 1.1 * w,
    formula: 'J(w) = 0.55w² + 0.15',
  },
  ravine: {
    id: 'ravine',
    label: 'Steep Ravine',
    description: 'Much steeper walls mean large learning rates overshoot wildly across the valley.',
    xMin: -3,
    xMax: 3,
    yMax: 18,
    defaultStart: 2.35,
    defaultLr: 0.14,
    fn: (w) => 2.2 * w * w + 0.12,
    grad: (w) => 4.4 * w,
    formula: 'J(w) = 2.2w² + 0.12',
  },
  local: {
    id: 'local',
    label: 'Local Minima',
    description: 'Two valleys exist — where you start decides whether you settle in the shallow dip or the true minimum.',
    xMin: -3.8,
    xMax: 3.8,
    yMax: 12,
    defaultStart: -3.0,
    defaultLr: 0.16,
    fn: (w) => 0.18 * w * w * w * w - 1.3 * w * w + 0.32 * w + 3.0,
    grad: (w) => 0.72 * w * w * w - 2.6 * w + 0.32,
    formula: 'J(w) = 0.18w⁴ − 1.3w² + 0.32w + 3',
  },
};

// ---------- KNN ----------

export interface LabeledPoint extends Point2D {
  label: 0 | 1; // 0 = Class A (circle), 1 = Class B (diamond / triangle)
}

export function classifyKNN(
  target: Point2D,
  data: LabeledPoint[],
  k: number
): {
  predicted: 0 | 1;
  votesA: number;
  votesB: number;
  neighbors: (LabeledPoint & { dist: number })[];
  radius: number;
} {
  const sorted = data
    .map((pt) => ({
      ...pt,
      dist: Math.hypot(pt.x - target.x, pt.y - target.y),
    }))
    .sort((a, b) => a.dist - b.dist);

  const clampedK = Math.max(1, Math.min(k, sorted.length));
  const neighbors = sorted.slice(0, clampedK);
  let votesA = 0;
  let votesB = 0;
  for (const nb of neighbors) {
    if (nb.label === 0) votesA++;
    else votesB++;
  }
  const predicted: 0 | 1 = votesA >= votesB ? 0 : 1;
  const radius = neighbors.length > 0 ? neighbors[neighbors.length - 1].dist : 0;
  return { predicted, votesA, votesB, neighbors, radius };
}

// ---------- Decision Tree Gini ----------

export function computeGini(points: LabeledPoint[]): number {
  const n = points.length;
  if (n === 0) return 0;
  let countA = 0;
  for (const p of points) {
    if (p.label === 0) countA++;
  }
  const pA = countA / n;
  const pB = 1 - pA;
  return 1 - (pA * pA + pB * pB);
}

export function getMajorityStats(points: LabeledPoint[]): {
  majority: 0 | 1;
  correct: number;
  total: number;
  countA: number;
  countB: number;
  gini: number;
} {
  let countA = 0;
  let countB = 0;
  for (const p of points) {
    if (p.label === 0) countA++;
    else countB++;
  }
  const total = points.length;
  const majority: 0 | 1 = countA >= countB ? 0 : 1;
  const correct = Math.max(countA, countB);
  const gini = computeGini(points);
  return { majority, correct, total, countA, countB, gini };
}

// ---------- Polynomial Regression (Bias-Variance Lab) ----------

export function trueSineFn(x: number): number {
  return Math.sin(x * Math.PI * 1.1) * 0.72 + 0.1 * Math.cos(x * Math.PI * 2.1);
}

// Seeded PRNG so resampling is reproducible and crisp
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function gaussianNoise(rand: () => number): number {
  const u1 = Math.max(1e-6, rand());
  const u2 = rand();
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}

export function generateSineDataset(
  seed: number,
  trainCount: number,
  valCount: number,
  noise: number
): { train: Point2D[]; val: Point2D[] } {
  const rand = mulberry32(seed);
  const train: Point2D[] = [];
  for (let i = 0; i < trainCount; i++) {
    const jitter = (rand() - 0.5) * (1.2 / Math.max(trainCount, 1));
    const base = -0.94 + (1.88 * i) / Math.max(1, trainCount - 1);
    const x = Math.max(-0.98, Math.min(0.98, base + jitter));
    const y = trueSineFn(x) + gaussianNoise(rand) * noise;
    train.push({ x, y });
  }
  const val: Point2D[] = [];
  for (let i = 0; i < valCount; i++) {
    const x = -0.94 + (1.88 * i) / Math.max(1, valCount - 1) + (rand() - 0.5) * 0.08;
    const cx = Math.max(-0.98, Math.min(0.98, x));
    const y = trueSineFn(cx) + gaussianNoise(rand) * noise;
    val.push({ x: cx, y });
  }
  return { train, val };
}

// Solve linear system A * c = b using Gaussian elimination with partial pivoting
function solveLinearSystem(A: number[][], b: number[]): number[] {
  const n = b.length;
  const M = A.map((row, i) => [...row, b[i]]);

  for (let i = 0; i < n; i++) {
    let maxRow = i;
    for (let k = i + 1; k < n; k++) {
      if (Math.abs(M[k][i]) > Math.abs(M[maxRow][i])) maxRow = k;
    }
    if (maxRow !== i) {
      const tmp = M[i];
      M[i] = M[maxRow];
      M[maxRow] = tmp;
    }
    const pivot = M[i][i];
    if (Math.abs(pivot) < 1e-12) continue;
    for (let j = i; j <= n; j++) M[i][j] /= pivot;
    for (let k = 0; k < n; k++) {
      if (k === i) continue;
      const factor = M[k][i];
      for (let j = i; j <= n; j++) M[k][j] -= factor * M[i][j];
    }
  }
  return M.map((row) => (Number.isFinite(row[n]) ? row[n] : 0));
}

export function fitPolynomial(points: Point2D[], degree: number): number[] {
  const m = degree + 1;
  // Tiny ridge term stabilizes high-degree inversion without destroying classic overfitting
  const lambda = 1e-7;
  const A: number[][] = Array.from({ length: m }, () => Array(m).fill(0));
  const b: number[] = Array(m).fill(0);

  for (const pt of points) {
    const powers: number[] = [1];
    for (let d = 1; d <= degree * 2; d++) {
      powers.push(powers[d - 1] * pt.x);
    }
    for (let r = 0; r < m; r++) {
      b[r] += powers[r] * pt.y;
      for (let c = 0; c < m; c++) {
        A[r][c] += powers[r + c];
      }
    }
  }
  for (let i = 1; i < m; i++) {
    A[i][i] += lambda;
  }
  return solveLinearSystem(A, b);
}

export function evalPolynomial(coeffs: number[], x: number): number {
  let y = 0;
  let xp = 1;
  for (let i = 0; i < coeffs.length; i++) {
    y += coeffs[i] * xp;
    xp *= x;
  }
  return y;
}

export function computePolyMSE(points: Point2D[], coeffs: number[]): number {
  if (points.length === 0) return 0;
  let sum = 0;
  for (const pt of points) {
    const err = evalPolynomial(coeffs, pt.x) - pt.y;
    sum += err * err;
  }
  return sum / points.length;
}

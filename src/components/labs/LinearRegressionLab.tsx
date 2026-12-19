import { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, RotateCcw, SlidersHorizontal, Wand2 } from 'lucide-react';
import { computeLinearMetrics, computeOLS, Point2D } from '../../utils/math';

interface LinearRegressionLabProps {
  completed: boolean;
  onComplete: () => void;
  onSound: (kind: 'click' | 'correct' | 'complete') => void;
}

type DatasetKey = 'housing' | 'study' | 'outlier';

interface DatasetDef {
  label: string;
  xLabel: string;
  yLabel: string;
  xUnit: string;
  yUnit: string;
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
  targetMse: number;
  initialM: number;
  initialB: number;
  mMin: number;
  mMax: number;
  bMin: number;
  bMax: number;
  mStep: number;
  bStep: number;
  points: Point2D[];
}

const DATASETS: Record<DatasetKey, DatasetDef> = {
  housing: {
    label: 'Home Prices',
    xLabel: 'Floor Area (100 sq ft)',
    yLabel: 'Price ($k)',
    xUnit: 'k ft²',
    yUnit: '$k',
    xMin: 6,
    xMax: 26,
    yMin: 120,
    yMax: 440,
    targetMse: 220,
    initialM: 4.5,
    initialB: 170,
    mMin: 0,
    mMax: 20,
    bMin: 0,
    bMax: 260,
    mStep: 0.25,
    bStep: 2,
    points: [
      { x: 8, y: 182 },
      { x: 9.5, y: 215 },
      { x: 11, y: 218 },
      { x: 12.2, y: 254 },
      { x: 13.8, y: 248 },
      { x: 15, y: 292 },
      { x: 16.5, y: 288 },
      { x: 18, y: 318 },
      { x: 19.6, y: 332 },
      { x: 21.2, y: 368 },
      { x: 23, y: 376 },
      { x: 24.4, y: 405 },
    ],
  },
  study: {
    label: 'Study Hours',
    xLabel: 'Hours Studied / Week',
    yLabel: 'Exam Score (%)',
    xUnit: 'hr',
    yUnit: '%',
    xMin: 0,
    xMax: 16,
    yMin: 30,
    yMax: 105,
    targetMse: 36,
    initialM: 1.2,
    initialB: 58,
    mMin: 0,
    mMax: 6,
    bMin: 20,
    bMax: 85,
    mStep: 0.1,
    bStep: 1,
    points: [
      { x: 1.5, y: 44 },
      { x: 2.8, y: 52 },
      { x: 4.0, y: 50 },
      { x: 5.5, y: 63 },
      { x: 6.8, y: 62 },
      { x: 8.2, y: 74 },
      { x: 9.5, y: 71 },
      { x: 10.8, y: 82 },
      { x: 12.0, y: 88 },
      { x: 13.5, y: 89 },
      { x: 14.6, y: 97 },
    ],
  },
  outlier: {
    label: 'With Outlier',
    xLabel: 'Floor Area (100 sq ft)',
    yLabel: 'Price ($k)',
    xUnit: 'k ft²',
    yUnit: '$k',
    xMin: 6,
    xMax: 26,
    yMin: 120,
    yMax: 440,
    targetMse: 1350,
    initialM: 5,
    initialB: 165,
    mMin: 0,
    mMax: 20,
    bMin: 0,
    bMax: 260,
    mStep: 0.25,
    bStep: 2,
    points: [
      { x: 8, y: 185 },
      { x: 9.5, y: 210 },
      { x: 11, y: 222 },
      { x: 12.5, y: 245 },
      { x: 14, y: 258 },
      { x: 15.5, y: 280 },
      { x: 17, y: 295 },
      { x: 18.8, y: 315 },
      { x: 20.5, y: 342 },
      { x: 22.8, y: 374 },
      { x: 11.4, y: 422 }, // Noticeable penthouse outlier
    ],
  },
};

const SVG_W = 640;
const SVG_H = 400;
const PAD = { top: 24, right: 28, bottom: 52, left: 58 };

export function LinearRegressionLab({
  completed,
  onComplete,
  onSound,
}: LinearRegressionLabProps) {
  const [datasetKey, setDatasetKey] = useState<DatasetKey>('housing');
  const ds = DATASETS[datasetKey];

  const [slope, setSlope] = useState<number>(ds.initialM);
  const [intercept, setIntercept] = useState<number>(ds.initialB);
  const [showResiduals, setShowResiduals] = useState<boolean>(true);
  const [showSquares, setShowSquares] = useState<boolean>(false);
  const [missionJustMet, setMissionJustMet] = useState<boolean>(false);
  const animRef = useRef<number | null>(null);

  const ols = useMemo(() => computeOLS(ds.points), [ds.points]);
  const metrics = useMemo(
    () => computeLinearMetrics(ds.points, slope, intercept),
    [ds.points, slope, intercept]
  );

  const meetsTarget = metrics.mse <= ds.targetMse;

  useEffect(() => {
    if (meetsTarget && !completed) {
      setMissionJustMet(true);
      onComplete();
    }
  }, [meetsTarget, completed, onComplete]);

  useEffect(() => {
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, []);

  const stopAnimation = () => {
    if (animRef.current) {
      cancelAnimationFrame(animRef.current);
      animRef.current = null;
    }
  };

  const handleSelectDataset = (key: DatasetKey) => {
    stopAnimation();
    const next = DATASETS[key];
    setDatasetKey(key);
    setSlope(next.initialM);
    setIntercept(next.initialB);
    onSound('click');
  };

  const handleReset = () => {
    stopAnimation();
    setSlope(ds.initialM);
    setIntercept(ds.initialB);
    onSound('click');
  };

  const handleAutoFit = () => {
    stopAnimation();
    onSound('click');
    const startM = slope;
    const startB = intercept;
    const endM = ols.m;
    const endB = ols.b;
    const duration = 520;
    const t0 = performance.now();

    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setSlope(Number((startM + (endM - startM) * eased).toFixed(2)));
      setIntercept(Number((startB + (endB - startB) * eased).toFixed(1)));
      if (p < 1) {
        animRef.current = requestAnimationFrame(step);
      } else {
        animRef.current = null;
      }
    };
    animRef.current = requestAnimationFrame(step);
  };

  const plotW = SVG_W - PAD.left - PAD.right;
  const plotH = SVG_H - PAD.top - PAD.bottom;

  const sx = (x: number) => PAD.left + ((x - ds.xMin) / (ds.xMax - ds.xMin)) * plotW;
  const sy = (y: number) => PAD.top + (1 - (y - ds.yMin) / (ds.yMax - ds.yMin)) * plotH;

  const xTicks = 5;
  const yTicks = 4;

  const lineX1 = ds.xMin;
  const lineY1 = slope * lineX1 + intercept;
  const lineX2 = ds.xMax;
  const lineY2 = slope * lineX2 + intercept;

  const progressRatio = Math.min(1, Math.max(0, ds.targetMse / Math.max(metrics.mse, 1)));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Interactive Stage */}
      <div className="lg:col-span-8 bg-white border border-[#E2E8F0] rounded-xl p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-1 p-1 bg-[#EEF2F6] rounded-lg">
            {(Object.keys(DATASETS) as DatasetKey[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => handleSelectDataset(key)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  datasetKey === key
                    ? 'bg-white text-[#0F172A] shadow-sm'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {DATASETS[key].label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-4 text-xs text-[#475569]">
            <label className="inline-flex items-center gap-1.5 cursor-pointer select-none whitespace-nowrap">
              <input
                type="checkbox"
                checked={showResiduals}
                onChange={(e) => setShowResiduals(e.target.checked)}
                className="accent-[#0284C7] w-3.5 h-3.5"
              />
              Error lines
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer select-none whitespace-nowrap">
              <input
                type="checkbox"
                checked={showSquares}
                onChange={(e) => setShowSquares(e.target.checked)}
                className="accent-[#D97706] w-3.5 h-3.5"
              />
              Squared areas
            </label>
          </div>
        </div>

        <div className="relative w-full aspect-[16/10] bg-[#FAFBFD] border border-[#E2E8F0] rounded-lg overflow-hidden">
          <svg
            viewBox={`0 0 ${SVG_W} ${SVG_H}`}
            className="w-full h-full block"
            role="img"
            aria-label="Interactive Linear Regression scatter plot showing data points, fitted line, and residuals"
          >
            <defs>
              <clipPath id="lr-plot-clip">
                <rect x={PAD.left} y={PAD.top} width={plotW} height={plotH} />
              </clipPath>
            </defs>

            {/* Grid lines */}
            {Array.from({ length: xTicks + 1 }).map((_, i) => {
              const xv = ds.xMin + ((ds.xMax - ds.xMin) * i) / xTicks;
              const px = sx(xv);
              return (
                <g key={`xg-${i}`}>
                  <line
                    x1={px}
                    y1={PAD.top}
                    x2={px}
                    y2={PAD.top + plotH}
                    stroke="#E2E8F0"
                    strokeWidth="1"
                  />
                  <text
                    x={px}
                    y={PAD.top + plotH + 18}
                    textAnchor="middle"
                    className="fill-[#64748B] font-mono text-[11px]"
                  >
                    {xv.toFixed(0)}
                  </text>
                </g>
              );
            })}

            {Array.from({ length: yTicks + 1 }).map((_, i) => {
              const yv = ds.yMin + ((ds.yMax - ds.yMin) * i) / yTicks;
              const py = sy(yv);
              return (
                <g key={`yg-${i}`}>
                  <line
                    x1={PAD.left}
                    y1={py}
                    x2={PAD.left + plotW}
                    y2={py}
                    stroke="#E2E8F0"
                    strokeWidth="1"
                  />
                  <text
                    x={PAD.left - 10}
                    y={py + 4}
                    textAnchor="end"
                    className="fill-[#64748B] font-mono text-[11px]"
                  >
                    {yv.toFixed(0)}
                  </text>
                </g>
              );
            })}

            {/* Axes labels */}
            <text
              x={PAD.left + plotW / 2}
              y={SVG_H - 10}
              textAnchor="middle"
              className="fill-[#475569] text-[12px] font-medium"
            >
              {ds.xLabel}
            </text>
            <text
              x={18}
              y={PAD.top + plotH / 2}
              textAnchor="middle"
              transform={`rotate(-90 18 ${PAD.top + plotH / 2})`}
              className="fill-[#475569] text-[12px] font-medium"
            >
              {ds.yLabel}
            </text>

            {/* Clipped data visuals */}
            <g clipPath="url(#lr-plot-clip)">
              {/* Squared Error boxes */}
              {showSquares &&
                ds.points.map((pt, i) => {
                  const pred = slope * pt.x + intercept;
                  const px = sx(pt.x);
                  const py = sy(pt.y);
                  const pyPred = sy(pred);
                  const side = Math.abs(pyPred - py);
                  const topY = Math.min(py, pyPred);
                  return (
                    <rect
                      key={`sq-${i}`}
                      x={px}
                      y={topY}
                      width={Math.min(side, 96)}
                      height={side}
                      fill="#D97706"
                      fillOpacity={0.11}
                      stroke="#D97706"
                      strokeOpacity={0.45}
                      strokeWidth="1"
                    />
                  );
                })}

              {/* Residual Lines */}
              {showResiduals &&
                ds.points.map((pt, i) => {
                  const pred = slope * pt.x + intercept;
                  const px = sx(pt.x);
                  return (
                    <line
                      key={`res-${i}`}
                      x1={px}
                      y1={sy(pt.y)}
                      x2={px}
                      y2={sy(pred)}
                      stroke="#DC2626"
                      strokeOpacity={0.55}
                      strokeWidth="1.5"
                      strokeDasharray="3 3"
                    />
                  );
                })}

              {/* Model Prediction Line */}
              <line
                x1={sx(lineX1)}
                y1={sy(lineY1)}
                x2={sx(lineX2)}
                y2={sy(lineY2)}
                stroke="#0284C7"
                strokeWidth="3"
                strokeLinecap="round"
              />

              {/* Data Points */}
              {ds.points.map((pt, i) => {
                const isOutlier = datasetKey === 'outlier' && i === ds.points.length - 1;
                return (
                  <g key={`pt-${i}`}>
                    <circle
                      cx={sx(pt.x)}
                      cy={sy(pt.y)}
                      r={isOutlier ? 7 : 5.5}
                      fill={isOutlier ? '#D97706' : '#0F172A'}
                      stroke="#FFFFFF"
                      strokeWidth="2"
                    />
                    {isOutlier && (
                      <text
                        x={sx(pt.x) + 12}
                        y={sy(pt.y) + 4}
                        className="fill-[#B45309] text-[11px] font-semibold"
                      >
                        Outlier
                      </text>
                    )}
                  </g>
                );
              })}
            </g>

            {/* Plot frame */}
            <rect
              x={PAD.left}
              y={PAD.top}
              width={plotW}
              height={plotH}
              fill="none"
              stroke="#CBD5E1"
              strokeWidth="1"
            />
          </svg>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748B]">
          <span className="font-mono tabular-nums text-[#0F172A]">
            ŷ = {slope.toFixed(2)}·x + {intercept.toFixed(1)}
          </span>
          <span>
            Optimal OLS: <span className="font-mono tabular-nums text-[#0F172A]">m = {ols.m.toFixed(2)}, b = {ols.b.toFixed(1)}</span>
          </span>
        </div>
      </div>

      {/* Right Control & Mission Deck */}
      <div className="lg:col-span-4 space-y-5">
        {/* Mission Status */}
        <div
          className={`p-4 rounded-xl border ${
            completed || meetsTarget
              ? 'bg-[#ECFDF5] border-[#A7F3D0]'
              : 'bg-white border-[#E2E8F0]'
          }`}
        >
          <div className="flex items-center gap-2 text-xs font-semibold text-[#0F172A] mb-1.5">
            {completed || meetsTarget ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0" />
                <span className="text-[#065F46]">
                  {missionJustMet ? 'Mission Complete (+120 XP)' : 'Mission Complete'}
                </span>
              </>
            ) : (
              <>
                <SlidersHorizontal className="w-4 h-4 text-[#0284C7] shrink-0" />
                <span>Lab Mission</span>
              </>
            )}
          </div>
          <p className="text-sm text-[#475569] leading-relaxed">
            Adjust slope and intercept until Mean Squared Error drops at or below{' '}
            <span className="font-mono font-semibold text-[#0F172A] tabular-nums">
              {ds.targetMse}
            </span>
            .
          </p>
          <div className="mt-3 h-1.5 w-full rounded-full bg-[#E2E8F0] overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-200 ${
                meetsTarget ? 'bg-[#059669]' : 'bg-[#0284C7]'
              }`}
              style={{ width: `${Math.round(progressRatio * 100)}%` }}
            />
          </div>
        </div>

        {/* Live Metrics */}
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 grid grid-cols-3 divide-x divide-[#E2E8F0]">
          <div className="pr-3">
            <div className="text-[11px] text-[#64748B] font-medium">MSE</div>
            <div
              className={`mt-0.5 font-mono text-lg font-semibold tabular-nums ${
                meetsTarget ? 'text-[#059669]' : 'text-[#0F172A]'
              }`}
            >
              {metrics.mse.toFixed(0)}
            </div>
          </div>
          <div className="px-3">
            <div className="text-[11px] text-[#64748B] font-medium">RMSE</div>
            <div className="mt-0.5 font-mono text-lg font-semibold tabular-nums text-[#0F172A]">
              {metrics.rmse.toFixed(1)}
            </div>
          </div>
          <div className="pl-3">
            <div className="text-[11px] text-[#64748B] font-medium">R² Fit</div>
            <div className="mt-0.5 font-mono text-lg font-semibold tabular-nums text-[#0F172A]">
              {metrics.r2.toFixed(2)}
            </div>
          </div>
        </div>

        {/* Parameter Controls */}
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 space-y-5">
          <div>
            <div className="flex items-center justify-between text-sm mb-2">
              <label htmlFor="lr-slope" className="font-medium text-[#0F172A]">
                Slope (m)
              </label>
              <span className="font-mono text-xs font-semibold text-[#0284C7] tabular-nums">
                {slope.toFixed(2)} {ds.yUnit}/{ds.xUnit}
              </span>
            </div>
            <input
              id="lr-slope"
              type="range"
              className="lab-slider"
              min={ds.mMin}
              max={ds.mMax}
              step={ds.mStep}
              value={slope}
              onChange={(e) => {
                stopAnimation();
                setSlope(parseFloat(e.target.value));
              }}
            />
          </div>

          <div>
            <div className="flex items-center justify-between text-sm mb-2">
              <label htmlFor="lr-intercept" className="font-medium text-[#0F172A]">
                Intercept (b)
              </label>
              <span className="font-mono text-xs font-semibold text-[#0284C7] tabular-nums">
                {intercept.toFixed(1)} {ds.yUnit}
              </span>
            </div>
            <input
              id="lr-intercept"
              type="range"
              className="lab-slider"
              min={ds.bMin}
              max={ds.bMax}
              step={ds.bStep}
              value={intercept}
              onChange={(e) => {
                stopAnimation();
                setIntercept(parseFloat(e.target.value));
              }}
            />
          </div>

          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              onClick={handleAutoFit}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#0284C7] hover:bg-[#0369A1] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <Wand2 className="w-4 h-4 shrink-0" />
              Auto-Fit OLS
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-sm font-medium text-[#475569] bg-[#EEF2F6] hover:bg-[#E2E8F0] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="w-4 h-4 shrink-0" />
              Reset
            </button>
          </div>
        </div>

        {/* Tip */}
        <p className="text-xs text-[#64748B] leading-relaxed px-1">
          Switch to <span className="font-medium text-[#0F172A]">With Outlier</span> and toggle{' '}
          <span className="font-medium text-[#0F172A]">Squared areas</span> to see why one extreme house pulls the best-fit line upward.
        </p>
      </div>
    </div>
  );
}

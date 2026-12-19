import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Compass, RotateCcw } from 'lucide-react';
import { classifyKNN, LabeledPoint, Point2D } from '../../utils/math';

interface KnnLabProps {
  completed: boolean;
  onComplete: () => void;
  onSound: (kind: 'click' | 'correct' | 'complete') => void;
}

const KNN_DATA: LabeledPoint[] = [
  // Class 0 — Cobalt Circle (Compact Commuter)
  { x: 1.5, y: 2.2, label: 0 },
  { x: 2.0, y: 3.1, label: 0 },
  { x: 2.4, y: 1.8, label: 0 },
  { x: 3.0, y: 2.7, label: 0 },
  { x: 3.3, y: 4.1, label: 0 },
  { x: 3.9, y: 2.4, label: 0 },
  { x: 4.1, y: 3.5, label: 0 },
  { x: 2.7, y: 4.9, label: 0 },
  { x: 4.6, y: 4.6, label: 0 },
  { x: 3.5, y: 1.4, label: 0 },
  { x: 4.8, y: 2.9, label: 0 },
  // One subtle noisy point in Amber's zone to make K=1 vs K=5 vivid
  { x: 6.8, y: 6.1, label: 0 },

  // Class 1 — Amber Diamond (Sport Touring)
  { x: 6.2, y: 7.4, label: 1 },
  { x: 7.1, y: 8.1, label: 1 },
  { x: 7.5, y: 6.8, label: 1 },
  { x: 8.2, y: 7.7, label: 1 },
  { x: 8.5, y: 6.1, label: 1 },
  { x: 6.4, y: 5.5, label: 1 },
  { x: 5.6, y: 6.8, label: 1 },
  { x: 7.8, y: 4.9, label: 1 },
  { x: 8.9, y: 4.5, label: 1 },
  { x: 5.9, y: 8.5, label: 1 },
  { x: 7.2, y: 3.9, label: 1 },
  // One subtle noisy point in Cobalt's zone
  { x: 3.1, y: 3.5, label: 1 },
];

const SVG_W = 600;
const SVG_H = 420;
const PAD = { top: 22, right: 24, bottom: 48, left: 52 };
const DOMAIN = 10;

export function KnnLab({ completed, onComplete, onSound }: KnnLabProps) {
  const [k, setK] = useState<number>(5);
  const [queryPt, setQueryPt] = useState<Point2D>({ x: 5.1, y: 5.1 });
  const [showBoundaries, setShowBoundaries] = useState<boolean>(true);
  const [showLinks, setShowLinks] = useState<boolean>(true);
  const [probes, setProbes] = useState<number>(0);
  const [missionJustMet, setMissionJustMet] = useState<boolean>(false);

  const result = useMemo(() => classifyKNN(queryPt, KNN_DATA, k), [queryPt, k]);

  useEffect(() => {
    if (probes >= 3 && !completed) {
      setMissionJustMet(true);
      onComplete();
    }
  }, [probes, completed, onComplete]);

  const plotW = SVG_W - PAD.left - PAD.right;
  const plotH = SVG_H - PAD.top - PAD.bottom;

  const sx = (x: number) => PAD.left + (x / DOMAIN) * plotW;
  const sy = (y: number) => PAD.top + (1 - y / DOMAIN) * plotH;

  const gridCells = useMemo(() => {
    if (!showBoundaries) return [];
    const cols = 30;
    const rows = 22;
    const cellW = plotW / cols;
    const cellH = plotH / rows;
    const out: { x: number; y: number; w: number; h: number; label: 0 | 1 }[] = [];
    for (let c = 0; c < cols; c++) {
      for (let r = 0; r < rows; r++) {
        const dx = ((c + 0.5) / cols) * DOMAIN;
        const dy = (1 - (r + 0.5) / rows) * DOMAIN;
        const res = classifyKNN({ x: dx, y: dy }, KNN_DATA, k);
        out.push({
          x: PAD.left + c * cellW,
          y: PAD.top + r * cellH,
          w: cellW + 0.4,
          h: cellH + 0.4,
          label: res.predicted,
        });
      }
    }
    return out;
  }, [k, showBoundaries, plotW, plotH]);

  const handlePlotClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const rx = ((e.clientX - rect.left) / rect.width) * SVG_W;
    const ry = ((e.clientY - rect.top) / rect.height) * SVG_H;
    const nx = Math.max(0.2, Math.min(9.8, ((rx - PAD.left) / plotW) * DOMAIN));
    const ny = Math.max(0.2, Math.min(9.8, (1 - (ry - PAD.top) / plotH) * DOMAIN));
    setQueryPt({ x: Number(nx.toFixed(1)), y: Number(ny.toFixed(1)) });
    setProbes((p) => p + 1);
    onSound('click');
  };

  const handleReset = () => {
    setK(5);
    setQueryPt({ x: 5.1, y: 5.1 });
    setShowBoundaries(true);
    setShowLinks(true);
    onSound('click');
  };

  const neighborSet = new Set(result.neighbors.map((n) => `${n.x},${n.y}`));

  const diamondPath = (cx: number, cy: number, r: number) =>
    `M ${cx} ${cy - r} L ${cx + r} ${cy} L ${cx} ${cy + r} L ${cx - r} ${cy} Z`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Interactive Stage */}
      <div className="lg:col-span-8 bg-white border border-[#E2E8F0] rounded-xl p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-4 text-xs text-[#475569]">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-[#0284C7] inline-block" aria-hidden="true" />
              Class A (Circle)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rotate-45 bg-[#D97706] inline-block" aria-hidden="true" />
              Class B (Diamond)
            </span>
          </div>

          <div className="flex items-center gap-4 text-xs text-[#475569]">
            <label className="inline-flex items-center gap-1.5 cursor-pointer select-none whitespace-nowrap">
              <input
                type="checkbox"
                checked={showBoundaries}
                onChange={(e) => setShowBoundaries(e.target.checked)}
                className="accent-[#0284C7] w-3.5 h-3.5"
              />
              Regions
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer select-none whitespace-nowrap">
              <input
                type="checkbox"
                checked={showLinks}
                onChange={(e) => setShowLinks(e.target.checked)}
                className="accent-[#0284C7] w-3.5 h-3.5"
              />
              Neighbor links
            </label>
          </div>
        </div>

        <div className="relative w-full aspect-[10/7] bg-[#FAFBFD] border border-[#E2E8F0] rounded-lg overflow-hidden">
          <svg
            viewBox={`0 0 ${SVG_W} ${SVG_H}`}
            className="w-full h-full block cursor-crosshair"
            onClick={handlePlotClick}
            role="img"
            aria-label="Interactive K-Nearest Neighbors scatter plot. Click anywhere to place a mystery point and inspect its nearest neighbors."
          >
            <defs>
              <clipPath id="knn-clip">
                <rect x={PAD.left} y={PAD.top} width={plotW} height={plotH} />
              </clipPath>
            </defs>

            {/* Decision Regions */}
            <g clipPath="url(#knn-clip)">
              {gridCells.map((cell, i) => (
                <rect
                  key={`c-${i}`}
                  x={cell.x}
                  y={cell.y}
                  width={cell.w}
                  height={cell.h}
                  fill={cell.label === 0 ? '#0284C7' : '#D97706'}
                  fillOpacity={0.11}
                />
              ))}

              {/* Grid lines */}
              {[2, 4, 6, 8].map((t) => (
                <g key={`gt-${t}`}>
                  <line x1={sx(t)} y1={PAD.top} x2={sx(t)} y2={PAD.top + plotH} stroke="#CBD5E1" strokeOpacity={0.4} strokeWidth="1" />
                  <line x1={PAD.left} y1={sy(t)} x2={PAD.left + plotW} y2={sy(t)} stroke="#CBD5E1" strokeOpacity={0.4} strokeWidth="1" />
                </g>
              ))}

              {/* Neighborhood radius ellipse */}
              {showLinks && (
                <ellipse
                  cx={sx(queryPt.x)}
                  cy={sy(queryPt.y)}
                  rx={(result.radius / DOMAIN) * plotW}
                  ry={(result.radius / DOMAIN) * plotH}
                  fill="#0F172A"
                  fillOpacity={0.04}
                  stroke="#0F172A"
                  strokeOpacity={0.35}
                  strokeWidth="1.25"
                  strokeDasharray="4 4"
                />
              )}

              {/* Distance links to K nearest neighbors */}
              {showLinks &&
                result.neighbors.map((nb, i) => (
                  <line
                    key={`ln-${i}`}
                    x1={sx(queryPt.x)}
                    y1={sy(queryPt.y)}
                    x2={sx(nb.x)}
                    y2={sy(nb.y)}
                    stroke={nb.label === 0 ? '#0284C7' : '#D97706'}
                    strokeWidth="1.6"
                    strokeOpacity={0.85}
                  />
                ))}

              {/* Labeled training points */}
              {KNN_DATA.map((pt, i) => {
                const isNb = neighborSet.has(`${pt.x},${pt.y}`);
                const cx = sx(pt.x);
                const cy = sy(pt.y);
                return pt.label === 0 ? (
                  <circle
                    key={`p-${i}`}
                    cx={cx}
                    cy={cy}
                    r={isNb ? 7.5 : 5.5}
                    fill="#0284C7"
                    stroke={isNb ? '#0F172A' : '#FFFFFF'}
                    strokeWidth={isNb ? 2.2 : 1.5}
                  />
                ) : (
                  <path
                    key={`p-${i}`}
                    d={diamondPath(cx, cy, isNb ? 8.5 : 6.5)}
                    fill="#D97706"
                    stroke={isNb ? '#0F172A' : '#FFFFFF'}
                    strokeWidth={isNb ? 2.2 : 1.5}
                  />
                );
              })}

              {/* Mystery Query Point */}
              <g>
                <circle
                  cx={sx(queryPt.x)}
                  cy={sy(queryPt.y)}
                  r={10}
                  fill="#FFFFFF"
                  stroke={result.predicted === 0 ? '#0284C7' : '#D97706'}
                  strokeWidth="3"
                />
                <circle
                  cx={sx(queryPt.x)}
                  cy={sy(queryPt.y)}
                  r={3}
                  fill="#0F172A"
                />
              </g>
            </g>

            {/* Ticks */}
            {[0, 2, 4, 6, 8, 10].map((t) => (
              <g key={`tk-${t}`}>
                <text x={sx(t)} y={PAD.top + plotH + 18} textAnchor="middle" className="fill-[#64748B] font-mono text-[11px]">
                  {t}
                </text>
                <text x={PAD.left - 10} y={sy(t) + 4} textAnchor="end" className="fill-[#64748B] font-mono text-[11px]">
                  {t}
                </text>
              </g>
            ))}
            <text x={PAD.left + plotW / 2} y={SVG_H - 10} textAnchor="middle" className="fill-[#475569] text-[12px] font-medium">
              Feature X (Engine Size)
            </text>
            <text
              x={18}
              y={PAD.top + plotH / 2}
              textAnchor="middle"
              transform={`rotate(-90 18 ${PAD.top + plotH / 2})`}
              className="fill-[#475569] text-[12px] font-medium"
            >
              Feature Y (Power Rating)
            </text>

            <rect x={PAD.left} y={PAD.top} width={plotW} height={plotH} fill="none" stroke="#CBD5E1" strokeWidth="1" />
          </svg>
        </div>

        <p className="mt-3 text-xs text-[#64748B]">
          Click anywhere on the grid to drop the mystery point. Notice the two stray noisy points — switch between <span className="font-mono text-[#0F172A]">K = 1</span> and <span className="font-mono text-[#0F172A]">K = 7</span> to see how regions smooth out.
        </p>
      </div>

      {/* Right Control Deck */}
      <div className="lg:col-span-4 space-y-5">
        {/* Mission Status */}
        <div
          className={`p-4 rounded-xl border ${
            completed || probes >= 3
              ? 'bg-[#ECFDF5] border-[#A7F3D0]'
              : 'bg-white border-[#E2E8F0]'
          }`}
        >
          <div className="flex items-center gap-2 text-xs font-semibold mb-1.5">
            {completed || probes >= 3 ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0" />
                <span className="text-[#065F46]">
                  {missionJustMet ? 'Mission Complete (+130 XP)' : 'Mission Complete'}
                </span>
              </>
            ) : (
              <>
                <Compass className="w-4 h-4 text-[#0284C7] shrink-0" />
                <span className="text-[#0F172A]">Lab Mission</span>
              </>
            )}
          </div>
          <p className="text-sm text-[#475569] leading-relaxed">
            Click on the map to classify at least <span className="font-mono font-semibold text-[#0F172A]">3</span> mystery points and inspect how K changes the vote.
          </p>
          <div className="mt-2.5 text-xs font-mono text-[#64748B] tabular-nums">
            Points tested: <span className="text-[#0F172A] font-semibold">{Math.min(3, probes)} / 3</span>
          </div>
        </div>

        {/* Live Prediction Result */}
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4">
          <div className="text-[11px] font-medium text-[#64748B] mb-1">
            Prediction at ({queryPt.x.toFixed(1)}, {queryPt.y.toFixed(1)})
          </div>
          <div
            className={`font-display text-2xl font-bold ${
              result.predicted === 0 ? 'text-[#0284C7]' : 'text-[#B45309]'
            }`}
          >
            {result.predicted === 0 ? 'Class A · Circle' : 'Class B · Diamond'}
          </div>
          <div className="mt-3 pt-3 border-t border-[#E2E8F0] grid grid-cols-2 gap-3 text-xs">
            <div>
              <span className="text-[#64748B]">Class A votes</span>
              <div className="font-mono text-base font-semibold text-[#0284C7] tabular-nums">
                {result.votesA} / {k}
              </div>
            </div>
            <div>
              <span className="text-[#64748B]">Class B votes</span>
              <div className="font-mono text-base font-semibold text-[#B45309] tabular-nums">
                {result.votesB} / {k}
              </div>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 space-y-5">
          <div>
            <div className="flex items-center justify-between text-sm mb-2">
              <label htmlFor="knn-k" className="font-medium text-[#0F172A]">
                Neighbors (K)
              </label>
              <span className="font-mono text-xs font-semibold text-[#0284C7] tabular-nums">
                K = {k} {k % 2 === 0 ? '(even)' : '(odd)'}
              </span>
            </div>
            <input
              id="knn-k"
              type="range"
              className="lab-slider"
              min={1}
              max={15}
              step={2}
              value={k}
              onChange={(e) => setK(parseInt(e.target.value, 10))}
            />
            <div className="flex justify-between text-[11px] text-[#64748B] mt-1">
              <span>1 (local / jagged)</span>
              <span>15 (smooth)</span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-medium text-[#475569] bg-[#EEF2F6] hover:bg-[#E2E8F0] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Reset Plot
          </button>
        </div>
      </div>
    </div>
  );
}

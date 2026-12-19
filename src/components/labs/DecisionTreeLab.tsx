import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, GitBranch, RotateCcw, Wand2 } from 'lucide-react';
import { getMajorityStats, LabeledPoint } from '../../utils/math';

interface DecisionTreeLabProps {
  completed: boolean;
  onComplete: () => void;
  onSound: (kind: 'click' | 'correct' | 'complete') => void;
}

// 0 = Apple (Cobalt Circle), 1 = Citrus (Amber Triangle)
const FRUIT_DATA: LabeledPoint[] = [
  // Low acidity, higher sweetness -> Apples
  { x: 5.5, y: 2.1, label: 0 },
  { x: 6.2, y: 1.8, label: 0 },
  { x: 6.8, y: 2.6, label: 0 },
  { x: 7.4, y: 3.1, label: 0 },
  { x: 7.9, y: 2.2, label: 0 },
  { x: 8.6, y: 2.9, label: 0 },
  { x: 6.1, y: 3.6, label: 0 },
  { x: 7.0, y: 3.9, label: 0 },
  { x: 8.3, y: 3.7, label: 0 },
  { x: 9.1, y: 2.5, label: 0 },
  { x: 5.8, y: 1.4, label: 0 },

  // Higher acidity or low sweetness -> Citrus
  { x: 2.1, y: 6.8, label: 1 },
  { x: 2.8, y: 7.9, label: 1 },
  { x: 3.4, y: 5.8, label: 1 },
  { x: 3.9, y: 7.1, label: 1 },
  { x: 4.3, y: 8.4, label: 1 },
  { x: 2.6, y: 3.2, label: 1 },
  { x: 3.1, y: 2.5, label: 1 },
  { x: 3.8, y: 3.8, label: 1 },
  { x: 6.6, y: 6.9, label: 1 },
  { x: 7.5, y: 7.6, label: 1 },
  { x: 8.2, y: 6.2, label: 1 },
  { x: 5.9, y: 5.9, label: 1 },
  { x: 4.2, y: 1.9, label: 1 },
];

const SVG_W = 600;
const SVG_H = 380;
const PAD = { top: 22, right: 24, bottom: 48, left: 52 };
const DOMAIN = 10;

export function DecisionTreeLab({
  completed,
  onComplete,
  onSound,
}: DecisionTreeLabProps) {
  const [split1Axis, setSplit1Axis] = useState<'x' | 'y'>('x');
  const [split1Val, setSplit1Val] = useState<number>(3.2);
  const [split2Side, setSplit2Side] = useState<'right' | 'left'>('right');
  const [split2Val, setSplit2Val] = useState<number>(7.2);
  const [missionJustMet, setMissionJustMet] = useState<boolean>(false);

  const stats = useMemo(() => {
    const leftPts = FRUIT_DATA.filter((p) => (split1Axis === 'x' ? p.x : p.y) <= split1Val);
    const rightPts = FRUIT_DATA.filter((p) => (split1Axis === 'x' ? p.x : p.y) > split1Val);

    const branchPts = split2Side === 'right' ? rightPts : leftPts;
    const pureSidePts = split2Side === 'right' ? leftPts : rightPts;

    const split2Axis: 'x' | 'y' = split1Axis === 'x' ? 'y' : 'x';
    const subLow = branchPts.filter((p) => (split2Axis === 'x' ? p.x : p.y) <= split2Val);
    const subHigh = branchPts.filter((p) => (split2Axis === 'x' ? p.x : p.y) > split2Val);

    const sPure = getMajorityStats(pureSidePts);
    const sLow = getMajorityStats(subLow);
    const sHigh = getMajorityStats(subHigh);

    const total = FRUIT_DATA.length;
    const weightedGini =
      (sPure.total / total) * sPure.gini +
      (sLow.total / total) * sLow.gini +
      (sHigh.total / total) * sHigh.gini;

    const totalCorrect = sPure.correct + sLow.correct + sHigh.correct;
    const accuracy = total > 0 ? totalCorrect / total : 0;

    return {
      split2Axis,
      sPure,
      sLow,
      sHigh,
      weightedGini,
      accuracy,
      rootGini: getMajorityStats(FRUIT_DATA).gini,
    };
  }, [split1Axis, split1Val, split2Side, split2Val]);

  const meetsTarget = stats.accuracy >= 0.9;

  useEffect(() => {
    if (meetsTarget && !completed) {
      setMissionJustMet(true);
      onComplete();
    }
  }, [meetsTarget, completed, onComplete]);

  const plotW = SVG_W - PAD.left - PAD.right;
  const plotH = SVG_H - PAD.top - PAD.bottom;

  const sx = (x: number) => PAD.left + (x / DOMAIN) * plotW;
  const sy = (y: number) => PAD.top + (1 - y / DOMAIN) * plotH;

  const trianglePath = (cx: number, cy: number, r: number) =>
    `M ${cx} ${cy - r} L ${cx + r * 0.95} ${cy + r * 0.78} L ${cx - r * 0.95} ${cy + r * 0.78} Z`;

  const handleAutoSplit = () => {
    setSplit1Axis('x');
    setSplit1Val(4.9);
    setSplit2Side('right');
    setSplit2Val(4.8);
    onSound('click');
  };

  const handleReset = () => {
    setSplit1Axis('x');
    setSplit1Val(3.2);
    setSplit2Side('right');
    setSplit2Val(7.2);
    onSound('click');
  };

  // Compute rectangle coordinates for the three leaves
  const leafRects = useMemo(() => {
    if (split1Axis === 'x') {
      const xS = sx(split1Val);
      const yS = sy(split2Val);
      if (split2Side === 'right') {
        return [
          { x: PAD.left, y: PAD.top, w: xS - PAD.left, h: plotH, maj: stats.sPure.majority, tag: 'Leaf 1' },
          { x: xS, y: yS, w: PAD.left + plotW - xS, h: PAD.top + plotH - yS, maj: stats.sLow.majority, tag: 'Leaf 2' },
          { x: xS, y: PAD.top, w: PAD.left + plotW - xS, h: yS - PAD.top, maj: stats.sHigh.majority, tag: 'Leaf 3' },
        ];
      }
      return [
        { x: xS, y: PAD.top, w: PAD.left + plotW - xS, h: plotH, maj: stats.sPure.majority, tag: 'Leaf 1' },
        { x: PAD.left, y: yS, w: xS - PAD.left, h: PAD.top + plotH - yS, maj: stats.sLow.majority, tag: 'Leaf 2' },
        { x: PAD.left, y: PAD.top, w: xS - PAD.left, h: yS - PAD.top, maj: stats.sHigh.majority, tag: 'Leaf 3' },
      ];
    }
    const yS = sy(split1Val);
    const xS = sx(split2Val);
    if (split2Side === 'right') {
      // > split1Val means higher Y (top half)
      return [
        { x: PAD.left, y: yS, w: plotW, h: PAD.top + plotH - yS, maj: stats.sPure.majority, tag: 'Leaf 1' },
        { x: PAD.left, y: PAD.top, w: xS - PAD.left, h: yS - PAD.top, maj: stats.sLow.majority, tag: 'Leaf 2' },
        { x: xS, y: PAD.top, w: PAD.left + plotW - xS, h: yS - PAD.top, maj: stats.sHigh.majority, tag: 'Leaf 3' },
      ];
    }
    return [
      { x: PAD.left, y: PAD.top, w: plotW, h: yS - PAD.top, maj: stats.sPure.majority, tag: 'Leaf 1' },
      { x: PAD.left, y: yS, w: xS - PAD.left, h: PAD.top + plotH - yS, maj: stats.sLow.majority, tag: 'Leaf 2' },
      { x: xS, y: yS, w: PAD.left + plotW - xS, h: PAD.top + plotH - yS, maj: stats.sHigh.majority, tag: 'Leaf 3' },
    ];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [split1Axis, split1Val, split2Side, split2Val, stats]);

  const axis1Label = split1Axis === 'x' ? 'Sweetness' : 'Acidity';
  const axis2Label = stats.split2Axis === 'x' ? 'Sweetness' : 'Acidity';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Interactive Stage */}
      <div className="lg:col-span-8 space-y-5">
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-4 text-xs text-[#475569]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-[#0284C7] inline-block" aria-hidden="true" />
                Apple (Circle)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
                  <path d="M 6 1 L 11 10.5 L 1 10.5 Z" fill="#D97706" />
                </svg>
                Citrus (Triangle)
              </span>
            </div>

            <div className="flex items-center gap-1 p-1 bg-[#EEF2F6] rounded-lg">
              <button
                type="button"
                onClick={() => {
                  setSplit1Axis('x');
                  onSound('click');
                }}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  split1Axis === 'x' ? 'bg-white text-[#0F172A] shadow-sm' : 'text-[#475569]'
                }`}
              >
                Split 1: Sweetness
              </button>
              <button
                type="button"
                onClick={() => {
                  setSplit1Axis('y');
                  onSound('click');
                }}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  split1Axis === 'y' ? 'bg-white text-[#0F172A] shadow-sm' : 'text-[#475569]'
                }`}
              >
                Split 1: Acidity
              </button>
            </div>
          </div>

          <div className="relative w-full aspect-[16/10] bg-[#FAFBFD] border border-[#E2E8F0] rounded-lg overflow-hidden">
            <svg
              viewBox={`0 0 ${SVG_W} ${SVG_H}`}
              className="w-full h-full block"
              role="img"
              aria-label="Interactive Decision Tree partitioning plot separating Apples and Citrus into three leaf boxes"
            >
              {/* Leaf shading */}
              {leafRects.map((rect, i) => (
                <rect
                  key={`lr-${i}`}
                  x={rect.x}
                  y={rect.y}
                  width={Math.max(0, rect.w)}
                  height={Math.max(0, rect.h)}
                  fill={rect.maj === 0 ? '#0284C7' : '#D97706'}
                  fillOpacity={0.11}
                />
              ))}

              {/* Subtle grid */}
              {[2, 4, 6, 8].map((t) => (
                <g key={`dg-${t}`}>
                  <line x1={sx(t)} y1={PAD.top} x2={sx(t)} y2={PAD.top + plotH} stroke="#CBD5E1" strokeOpacity={0.4} strokeWidth="1" />
                  <line x1={PAD.left} y1={sy(t)} x2={PAD.left + plotW} y2={sy(t)} stroke="#CBD5E1" strokeOpacity={0.4} strokeWidth="1" />
                </g>
              ))}

              {/* Split 1 line */}
              {split1Axis === 'x' ? (
                <line
                  x1={sx(split1Val)}
                  y1={PAD.top}
                  x2={sx(split1Val)}
                  y2={PAD.top + plotH}
                  stroke="#0F172A"
                  strokeWidth="2.5"
                />
              ) : (
                <line
                  x1={PAD.left}
                  y1={sy(split1Val)}
                  x2={PAD.left + plotW}
                  y2={sy(split1Val)}
                  stroke="#0F172A"
                  strokeWidth="2.5"
                />
              )}

              {/* Split 2 line (scoped strictly to the chosen branch) */}
              {split1Axis === 'x' ? (
                <line
                  x1={split2Side === 'right' ? sx(split1Val) : PAD.left}
                  y1={sy(split2Val)}
                  x2={split2Side === 'right' ? PAD.left + plotW : sx(split1Val)}
                  y2={sy(split2Val)}
                  stroke="#0F172A"
                  strokeWidth="2"
                  strokeDasharray="6 4"
                />
              ) : (
                <line
                  x1={sx(split2Val)}
                  y1={split2Side === 'right' ? PAD.top : sy(split1Val)}
                  x2={sx(split2Val)}
                  y2={split2Side === 'right' ? sy(split1Val) : PAD.top + plotH}
                  stroke="#0F172A"
                  strokeWidth="2"
                  strokeDasharray="6 4"
                />
              )}

              {/* Data points */}
              {FRUIT_DATA.map((pt, i) => {
                const cx = sx(pt.x);
                const cy = sy(pt.y);
                return pt.label === 0 ? (
                  <circle
                    key={`fp-${i}`}
                    cx={cx}
                    cy={cy}
                    r={6}
                    fill="#0284C7"
                    stroke="#FFFFFF"
                    strokeWidth="1.8"
                  />
                ) : (
                  <path
                    key={`fp-${i}`}
                    d={trianglePath(cx, cy, 7.2)}
                    fill="#D97706"
                    stroke="#FFFFFF"
                    strokeWidth="1.6"
                  />
                );
              })}

              {/* Ticks */}
              {[0, 2, 4, 6, 8, 10].map((t) => (
                <g key={`ftk-${t}`}>
                  <text x={sx(t)} y={PAD.top + plotH + 18} textAnchor="middle" className="fill-[#64748B] font-mono text-[11px]">
                    {t}
                  </text>
                  <text x={PAD.left - 10} y={sy(t) + 4} textAnchor="end" className="fill-[#64748B] font-mono text-[11px]">
                    {t}
                  </text>
                </g>
              ))}
              <text x={PAD.left + plotW / 2} y={SVG_H - 10} textAnchor="middle" className="fill-[#475569] text-[12px] font-medium">
                Sweetness
              </text>
              <text
                x={18}
                y={PAD.top + plotH / 2}
                textAnchor="middle"
                transform={`rotate(-90 18 ${PAD.top + plotH / 2})`}
                className="fill-[#475569] text-[12px] font-medium"
              >
                Acidity
              </text>
              <rect x={PAD.left} y={PAD.top} width={plotW} height={plotH} fill="none" stroke="#CBD5E1" strokeWidth="1" />
            </svg>
          </div>
        </div>

        {/* Live miniature tree diagram */}
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 sm:p-5">
          <div className="text-xs font-semibold text-[#0F172A] mb-3">Live Decision Tree Structure</div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="p-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
              <div className="font-mono text-[#64748B] mb-1">
                {axis1Label} {split2Side === 'right' ? '≤' : '>'} {split1Val.toFixed(1)}
              </div>
              <div className="font-semibold text-[#0F172A]">
                {stats.sPure.majority === 0 ? 'Predict Apple' : 'Predict Citrus'}
              </div>
              <div className="text-[#64748B] font-mono tabular-nums mt-1">
                {stats.sPure.countA}A / {stats.sPure.countB}C · Gini {stats.sPure.gini.toFixed(2)}
              </div>
            </div>
            <div className="p-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
              <div className="font-mono text-[#64748B] mb-1">
                {axis2Label} ≤ {split2Val.toFixed(1)}
              </div>
              <div className="font-semibold text-[#0F172A]">
                {stats.sLow.majority === 0 ? 'Predict Apple' : 'Predict Citrus'}
              </div>
              <div className="text-[#64748B] font-mono tabular-nums mt-1">
                {stats.sLow.countA}A / {stats.sLow.countB}C · Gini {stats.sLow.gini.toFixed(2)}
              </div>
            </div>
            <div className="p-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
              <div className="font-mono text-[#64748B] mb-1">
                {axis2Label} &gt; {split2Val.toFixed(1)}
              </div>
              <div className="font-semibold text-[#0F172A]">
                {stats.sHigh.majority === 0 ? 'Predict Apple' : 'Predict Citrus'}
              </div>
              <div className="text-[#64748B] font-mono tabular-nums mt-1">
                {stats.sHigh.countA}A / {stats.sHigh.countB}C · Gini {stats.sHigh.gini.toFixed(2)}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Control Deck */}
      <div className="lg:col-span-4 space-y-5">
        <div
          className={`p-4 rounded-xl border ${
            completed || meetsTarget
              ? 'bg-[#ECFDF5] border-[#A7F3D0]'
              : 'bg-white border-[#E2E8F0]'
          }`}
        >
          <div className="flex items-center gap-2 text-xs font-semibold mb-1.5">
            {completed || meetsTarget ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0" />
                <span className="text-[#065F46]">
                  {missionJustMet ? 'Mission Complete (+150 XP)' : 'Mission Complete'}
                </span>
              </>
            ) : (
              <>
                <GitBranch className="w-4 h-4 text-[#0284C7] shrink-0" />
                <span className="text-[#0F172A]">Lab Mission</span>
              </>
            )}
          </div>
          <p className="text-sm text-[#475569] leading-relaxed">
            Move both threshold splits to reach at least{' '}
            <span className="font-mono font-semibold text-[#0F172A]">90% purity</span>.
          </p>
        </div>

        {/* Live Metrics */}
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 grid grid-cols-3 divide-x divide-[#E2E8F0]">
          <div className="pr-3">
            <div className="text-[11px] text-[#64748B] font-medium">Purity</div>
            <div
              className={`mt-0.5 font-mono text-lg font-semibold tabular-nums ${
                meetsTarget ? 'text-[#059669]' : 'text-[#0F172A]'
              }`}
            >
              {Math.round(stats.accuracy * 100)}%
            </div>
          </div>
          <div className="px-3">
            <div className="text-[11px] text-[#64748B] font-medium">Gini</div>
            <div className="mt-0.5 font-mono text-lg font-semibold tabular-nums text-[#0F172A]">
              {stats.weightedGini.toFixed(2)}
            </div>
          </div>
          <div className="pl-3">
            <div className="text-[11px] text-[#64748B] font-medium">Gain</div>
            <div className="mt-0.5 font-mono text-lg font-semibold tabular-nums text-[#0284C7]">
              {(stats.rootGini - stats.weightedGini).toFixed(2)}
            </div>
          </div>
        </div>

        {/* Split Controls */}
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 space-y-5">
          <div>
            <div className="flex items-center justify-between text-sm mb-2">
              <label htmlFor="dt-s1" className="font-medium text-[#0F172A]">
                Split 1: {axis1Label}
              </label>
              <span className="font-mono text-xs font-semibold text-[#0284C7] tabular-nums">
                {split1Val.toFixed(1)}
              </span>
            </div>
            <input
              id="dt-s1"
              type="range"
              className="lab-slider"
              min={1.5}
              max={8.8}
              step={0.1}
              value={split1Val}
              onChange={(e) => setSplit1Val(parseFloat(e.target.value))}
            />
          </div>

          <div>
            <div className="flex items-center justify-between text-sm mb-2">
              <label htmlFor="dt-s2" className="font-medium text-[#0F172A]">
                Split 2: {axis2Label}
              </label>
              <span className="font-mono text-xs font-semibold text-[#0284C7] tabular-nums">
                {split2Val.toFixed(1)}
              </span>
            </div>
            <input
              id="dt-s2"
              type="range"
              className="lab-slider"
              min={1.5}
              max={8.8}
              step={0.1}
              value={split2Val}
              onChange={(e) => setSplit2Val(parseFloat(e.target.value))}
            />
          </div>

          <div>
            <div className="text-xs font-medium text-[#475569] mb-2">Apply Split 2 to</div>
            <div className="grid grid-cols-2 gap-1 p-1 bg-[#EEF2F6] rounded-lg">
              <button
                type="button"
                onClick={() => {
                  setSplit2Side('left');
                  onSound('click');
                }}
                className={`py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  split2Side === 'left' ? 'bg-white text-[#0F172A] shadow-sm' : 'text-[#475569]'
                }`}
              >
                {axis1Label} ≤ {split1Val.toFixed(1)}
              </button>
              <button
                type="button"
                onClick={() => {
                  setSplit2Side('right');
                  onSound('click');
                }}
                className={`py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  split2Side === 'right' ? 'bg-white text-[#0F172A] shadow-sm' : 'text-[#475569]'
                }`}
              >
                {axis1Label} &gt; {split1Val.toFixed(1)}
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              onClick={handleAutoSplit}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-[#0284C7] hover:bg-[#0369A1] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <Wand2 className="w-4 h-4" />
              Best Split
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-sm font-medium text-[#475569] bg-[#EEF2F6] hover:bg-[#E2E8F0] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Reset
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

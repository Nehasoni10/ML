import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Pause,
  Play,
  RotateCcw,
  StepForward,
  TrendingDown,
} from 'lucide-react';
import { TerrainId, TERRAINS } from '../../utils/math';

interface GradientDescentLabProps {
  completed: boolean;
  onComplete: () => void;
  onSound: (kind: 'click' | 'correct' | 'complete') => void;
}

interface TrailPoint {
  w: number;
  loss: number;
  grad: number;
}

const SVG_W = 640;
const SVG_H = 380;
const PAD = { top: 24, right: 24, bottom: 48, left: 54 };

export function GradientDescentLab({
  completed,
  onComplete,
  onSound,
}: GradientDescentLabProps) {
  const [terrainId, setTerrainId] = useState<TerrainId>('bowl');
  const terrain = TERRAINS[terrainId];

  const [lr, setLr] = useState<number>(terrain.defaultLr);
  const [startW, setStartW] = useState<number>(terrain.defaultStart);
  const [trail, setTrail] = useState<TrailPoint[]>(() => [
    {
      w: terrain.defaultStart,
      loss: terrain.fn(terrain.defaultStart),
      grad: terrain.grad(terrain.defaultStart),
    },
  ]);
  const [running, setRunning] = useState<boolean>(false);
  const [diverged, setDiverged] = useState<boolean>(false);
  const [missionJustMet, setMissionJustMet] = useState<boolean>(false);
  const timerRef = useRef<number | null>(null);

  const current = trail[trail.length - 1];
  const stepsTaken = trail.length - 1;
  const converged = !diverged && current.loss <= 0.5 && stepsTaken > 0;
  const isLocalTrap =
    terrainId === 'local' &&
    !diverged &&
    Math.abs(current.grad) < 0.08 &&
    current.loss > 0.5;

  const statusInfo = useMemo(() => {
    if (diverged) {
      return {
        label: 'Diverging — Learning rate too high',
        tone: 'text-[#DC2626]',
        bg: 'bg-[#FEF2F2] border-[#FECACA]',
        icon: 'warn' as const,
      };
    }
    if (converged) {
      return {
        label: stepsTaken <= 20 ? 'Converged within target' : 'Converged (over 20 steps)',
        tone: 'text-[#059669]',
        bg: 'bg-[#ECFDF5] border-[#A7F3D0]',
        icon: 'ok' as const,
      };
    }
    if (isLocalTrap) {
      return {
        label: 'Stuck in shallow local minimum',
        tone: 'text-[#B45309]',
        bg: 'bg-[#FFFBEB] border-[#FDE68A]',
        icon: 'warn' as const,
      };
    }
    if (stepsTaken >= 2 && Math.sign(current.grad) !== Math.sign(trail[trail.length - 2].grad)) {
      return {
        label: 'Overshooting across valley',
        tone: 'text-[#B45309]',
        bg: 'bg-[#FFFBEB] border-[#FDE68A]',
        icon: 'warn' as const,
      };
    }
    return {
      label: stepsTaken === 0 ? 'Ready to descend' : 'Descending slope',
      tone: 'text-[#0284C7]',
      bg: 'bg-white border-[#E2E8F0]',
      icon: 'desc' as const,
    };
  }, [diverged, converged, isLocalTrap, stepsTaken, current, trail]);

  const stopRun = () => {
    setRunning(false);
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => {
    if (converged && stepsTaken <= 20 && !completed) {
      setMissionJustMet(true);
      onComplete();
    }
  }, [converged, stepsTaken, completed, onComplete]);

  const takeOneStep = () => {
    setTrail((prev) => {
      const last = prev[prev.length - 1];
      const nextW = last.w - lr * last.grad;
      if (!Number.isFinite(nextW) || Math.abs(nextW) > terrain.xMax * 1.45) {
        setDiverged(true);
        stopRun();
        return prev;
      }
      const nextLoss = terrain.fn(nextW);
      if (nextLoss > terrain.yMax * 1.65) {
        setDiverged(true);
        stopRun();
        return prev;
      }
      const nextGrad = terrain.grad(nextW);
      const nextTrail = [...prev, { w: nextW, loss: nextLoss, grad: nextGrad }];
      if (prev.length >= 30 || (Math.abs(nextGrad) < 0.025 && nextLoss < 0.5)) {
        stopRun();
      }
      return nextTrail;
    });
  };

  useEffect(() => {
    if (!running) {
      if (timerRef.current) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
      return;
    }
    timerRef.current = window.setInterval(() => {
      takeOneStep();
    }, 340);
    return () => {
      if (timerRef.current) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, lr, terrainId]);

  const handleSelectTerrain = (id: TerrainId) => {
    stopRun();
    const t = TERRAINS[id];
    setTerrainId(id);
    setLr(t.defaultLr);
    setStartW(t.defaultStart);
    setDiverged(false);
    setTrail([{ w: t.defaultStart, loss: t.fn(t.defaultStart), grad: t.grad(t.defaultStart) }]);
    onSound('click');
  };

  const handleReset = (customStart?: number) => {
    stopRun();
    const w0 = customStart ?? startW;
    setStartW(w0);
    setDiverged(false);
    setTrail([{ w: w0, loss: terrain.fn(w0), grad: terrain.grad(w0) }]);
  };

  const plotW = SVG_W - PAD.left - PAD.right;
  const plotH = SVG_H - PAD.top - PAD.bottom;

  const sx = (w: number) => PAD.left + ((w - terrain.xMin) / (terrain.xMax - terrain.xMin)) * plotW;
  const sy = (loss: number) => PAD.top + (1 - loss / terrain.yMax) * plotH;

  const curvePath = useMemo(() => {
    const samples = 160;
    const parts: string[] = [];
    for (let i = 0; i <= samples; i++) {
      const w = terrain.xMin + ((terrain.xMax - terrain.xMin) * i) / samples;
      const loss = Math.min(terrain.yMax * 1.15, terrain.fn(w));
      parts.push(`${i === 0 ? 'M' : 'L'} ${sx(w).toFixed(1)} ${sy(loss).toFixed(1)}`);
    }
    return parts.join(' ');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [terrainId]);

  const handleCanvasClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * SVG_W;
    const clampedX = Math.max(PAD.left, Math.min(PAD.left + plotW, relX));
    const clickedW =
      terrain.xMin + ((clampedX - PAD.left) / plotW) * (terrain.xMax - terrain.xMin);
    handleReset(Number(clickedW.toFixed(2)));
    onSound('click');
  };

  // Tangent line around current point
  const tangDelta = 0.65;
  const tX1 = current.w - tangDelta;
  const tY1 = current.loss - current.grad * tangDelta;
  const tX2 = current.w + tangDelta;
  const tY2 = current.loss + current.grad * tangDelta;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Interactive Stage */}
      <div className="lg:col-span-8 bg-white border border-[#E2E8F0] rounded-xl p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-1 p-1 bg-[#EEF2F6] rounded-lg">
            {(Object.keys(TERRAINS) as TerrainId[]).map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => handleSelectTerrain(id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  terrainId === id
                    ? 'bg-white text-[#0F172A] shadow-sm'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {TERRAINS[id].label}
              </button>
            ))}
          </div>
          <span className="text-xs text-[#64748B]">Click anywhere on the curve to move starting weight</span>
        </div>

        <div className="relative w-full aspect-[16/9.5] bg-[#FAFBFD] border border-[#E2E8F0] rounded-lg overflow-hidden">
          <svg
            viewBox={`0 0 ${SVG_W} ${SVG_H}`}
            className="w-full h-full block cursor-crosshair"
            onClick={handleCanvasClick}
            role="img"
            aria-label="Interactive Gradient Descent loss curve showing current weight, tangent slope, and step trajectory"
          >
            <defs>
              <clipPath id="gd-clip">
                <rect x={PAD.left} y={PAD.top} width={plotW} height={plotH} />
              </clipPath>
            </defs>

            {/* Target threshold band Loss <= 0.50 */}
            <rect
              x={PAD.left}
              y={sy(0.5)}
              width={plotW}
              height={Math.max(0, sy(0) - sy(0.5))}
              fill="#059669"
              fillOpacity={0.09}
            />
            <line
              x1={PAD.left}
              y1={sy(0.5)}
              x2={PAD.left + plotW}
              y2={sy(0.5)}
              stroke="#059669"
              strokeWidth="1"
              strokeDasharray="4 4"
            />
            <text
              x={PAD.left + plotW - 6}
              y={sy(0.5) - 6}
              textAnchor="end"
              className="fill-[#059669] text-[10px] font-medium"
            >
              Goal: Loss &le; 0.50
            </text>

            {/* Grid ticks */}
            {[-3, -2, -1, 0, 1, 2, 3].map((w) => {
              if (w < terrain.xMin || w > terrain.xMax) return null;
              const px = sx(w);
              return (
                <g key={`wx-${w}`}>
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
                    {w}
                  </text>
                </g>
              );
            })}

            <text
              x={PAD.left + plotW / 2}
              y={SVG_H - 10}
              textAnchor="middle"
              className="fill-[#475569] text-[12px] font-medium"
            >
              Model Weight (w)
            </text>
            <text
              x={18}
              y={PAD.top + plotH / 2}
              textAnchor="middle"
              transform={`rotate(-90 18 ${PAD.top + plotH / 2})`}
              className="fill-[#475569] text-[12px] font-medium"
            >
              Loss J(w)
            </text>

            <g clipPath="url(#gd-clip)">
              {/* Loss Curve */}
              <path d={curvePath} fill="none" stroke="#0F172A" strokeWidth="2.5" />

              {/* Step Trail Path */}
              {trail.length > 1 && (
                <polyline
                  fill="none"
                  stroke="#0284C7"
                  strokeWidth="2"
                  strokeDasharray="4 3"
                  points={trail.map((p) => `${sx(p.w).toFixed(1)},${sy(p.loss).toFixed(1)}`).join(' ')}
                />
              )}

              {/* Historical step markers */}
              {trail.slice(0, -1).map((p, idx) => (
                <circle
                  key={`tr-${idx}`}
                  cx={sx(p.w)}
                  cy={sy(p.loss)}
                  r={3.5}
                  fill="#0284C7"
                  fillOpacity={0.55}
                />
              ))}

              {/* Local tangent slope line */}
              <line
                x1={sx(tX1)}
                y1={sy(tY1)}
                x2={sx(tX2)}
                y2={sy(tY2)}
                stroke="#D97706"
                strokeWidth="2"
                strokeLinecap="round"
              />

              {/* Active marble */}
              <circle
                cx={sx(current.w)}
                cy={sy(current.loss)}
                r={8}
                fill="#D97706"
                stroke="#FFFFFF"
                strokeWidth="2.5"
              />
            </g>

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
          <span className="font-mono text-[#0F172A]">{terrain.formula}</span>
          <span>{terrain.description}</span>
        </div>
      </div>

      {/* Right Control Deck */}
      <div className="lg:col-span-4 space-y-5">
        {/* Status Card */}
        <div className={`p-4 rounded-xl border ${statusInfo.bg}`}>
          <div className="flex items-center gap-2 text-xs font-semibold mb-1.5">
            {statusInfo.icon === 'ok' && <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0" />}
            {statusInfo.icon === 'warn' && <AlertTriangle className="w-4 h-4 text-[#D97706] shrink-0" />}
            {statusInfo.icon === 'desc' && <TrendingDown className="w-4 h-4 text-[#0284C7] shrink-0" />}
            <span className={statusInfo.tone}>
              {missionJustMet ? 'Mission Complete (+140 XP)' : statusInfo.label}
            </span>
          </div>
          <p className="text-sm text-[#475569] leading-relaxed">
            Reach <span className="font-mono font-semibold text-[#0F172A]">Loss &le; 0.50</span> within{' '}
            <span className="font-mono font-semibold text-[#0F172A]">20 steps</span> without diverging.
          </p>
        </div>

        {/* Live Telemetry */}
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 grid grid-cols-3 divide-x divide-[#E2E8F0]">
          <div className="pr-3">
            <div className="text-[11px] text-[#64748B] font-medium">Loss</div>
            <div
              className={`mt-0.5 font-mono text-lg font-semibold tabular-nums ${
                converged ? 'text-[#059669]' : diverged ? 'text-[#DC2626]' : 'text-[#0F172A]'
              }`}
            >
              {current.loss.toFixed(2)}
            </div>
          </div>
          <div className="px-3">
            <div className="text-[11px] text-[#64748B] font-medium">Slope</div>
            <div className="mt-0.5 font-mono text-lg font-semibold tabular-nums text-[#0F172A]">
              {current.grad.toFixed(2)}
            </div>
          </div>
          <div className="pl-3">
            <div className="text-[11px] text-[#64748B] font-medium">Steps</div>
            <div className="mt-0.5 font-mono text-lg font-semibold tabular-nums text-[#0F172A]">
              {stepsTaken}
              <span className="text-xs text-[#64748B]">/20</span>
            </div>
          </div>
        </div>

        {/* Sliders & Playback */}
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 space-y-5">
          <div>
            <div className="flex items-center justify-between text-sm mb-2">
              <label htmlFor="gd-lr" className="font-medium text-[#0F172A]">
                Learning Rate (α)
              </label>
              <span className="font-mono text-xs font-semibold text-[#0284C7] tabular-nums">
                {lr.toFixed(2)}
              </span>
            </div>
            <input
              id="gd-lr"
              type="range"
              className="lab-slider"
              min={0.02}
              max={1.8}
              step={0.02}
              value={lr}
              onChange={(e) => {
                stopRun();
                setLr(parseFloat(e.target.value));
              }}
            />
            <div className="flex justify-between text-[11px] text-[#64748B] mt-1">
              <span>Cautious (0.02)</span>
              <span>Bold (1.80)</span>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-sm mb-2">
              <label htmlFor="gd-start" className="font-medium text-[#0F172A]">
                Starting Weight (w₀)
              </label>
              <span className="font-mono text-xs font-semibold text-[#0F172A] tabular-nums">
                {startW.toFixed(2)}
              </span>
            </div>
            <input
              id="gd-start"
              type="range"
              className="lab-slider"
              min={terrain.xMin + 0.3}
              max={terrain.xMax - 0.3}
              step={0.1}
              value={startW}
              onChange={(e) => handleReset(parseFloat(e.target.value))}
            />
          </div>

          <div className="grid grid-cols-3 gap-2 pt-1">
            <button
              type="button"
              disabled={diverged}
              onClick={() => {
                onSound('click');
                setRunning((r) => !r);
              }}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-sm font-medium text-white bg-[#0284C7] hover:bg-[#0369A1] disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {running ? 'Pause' : 'Run'}
            </button>
            <button
              type="button"
              disabled={diverged}
              onClick={() => {
                stopRun();
                onSound('click');
                takeOneStep();
              }}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-sm font-medium text-[#0F172A] bg-[#EEF2F6] hover:bg-[#E2E8F0] disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <StepForward className="w-4 h-4" />
              Step
            </button>
            <button
              type="button"
              onClick={() => {
                onSound('click');
                handleReset();
              }}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-sm font-medium text-[#475569] bg-[#EEF2F6] hover:bg-[#E2E8F0] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Reset
            </button>
          </div>
        </div>

        <p className="text-xs text-[#64748B] leading-relaxed px-1">
          Try setting α above <span className="font-mono text-[#0F172A]">1.70</span> on the Convex Bowl to watch the marble climb out of control, or explore <span className="font-medium text-[#0F172A]">Local Minima</span> from the left vs. right side.
        </p>
      </div>
    </div>
  );
}

import { useEffect, useMemo, useState } from 'react';
import { Activity, CheckCircle2, Eye, EyeOff, RefreshCw } from 'lucide-react';
import {
  computePolyMSE,
  evalPolynomial,
  fitPolynomial,
  generateSineDataset,
  trueSineFn,
} from '../../utils/math';

interface BiasVarianceLabProps {
  completed: boolean;
  onComplete: () => void;
  onSound: (kind: 'click' | 'correct' | 'complete') => void;
}

const SVG_W = 640;
const SVG_H = 350;
const PAD = { top: 22, right: 24, bottom: 44, left: 48 };

const MINI_W = 340;
const MINI_H = 128;

export function BiasVarianceLab({
  completed,
  onComplete,
  onSound,
}: BiasVarianceLabProps) {
  const [degree, setDegree] = useState<number>(1);
  const [noise, setNoise] = useState<number>(0.22);
  const [sampleSize, setSampleSize] = useState<number>(13);
  const [seed, setSeed] = useState<number>(42);
  const [showVal, setShowVal] = useState<boolean>(false);
  const [showTrueWave, setShowTrueWave] = useState<boolean>(false);
  const [missionJustMet, setMissionJustMet] = useState<boolean>(false);

  const dataset = useMemo(
    () => generateSineDataset(seed, sampleSize, 14, noise),
    [seed, sampleSize, noise]
  );

  const coeffs = useMemo(
    () => fitPolynomial(dataset.train, degree),
    [dataset.train, degree]
  );

  const trainMse = useMemo(
    () => computePolyMSE(dataset.train, coeffs),
    [dataset.train, coeffs]
  );
  const valMse = useMemo(
    () => computePolyMSE(dataset.val, coeffs),
    [dataset.val, coeffs]
  );

  // Compute U-curve across degrees 1..10
  const curveData = useMemo(() => {
    const out: { deg: number; train: number; val: number }[] = [];
    for (let d = 1; d <= 10; d++) {
      const safeDeg = Math.min(d, dataset.train.length - 1);
      const c = fitPolynomial(dataset.train, safeDeg);
      out.push({
        deg: d,
        train: Math.min(1.5, computePolyMSE(dataset.train, c)),
        val: Math.min(1.5, computePolyMSE(dataset.val, c)),
      });
    }
    return out;
  }, [dataset]);

  const regime = useMemo(() => {
    if (degree <= 2) {
      return {
        label: 'Underfitting (High Bias)',
        tone: 'text-[#B45309]',
        desc: 'Too rigid to follow the curve — high error on both train and validation data.',
      };
    }
    if (degree >= 8 && valMse > trainMse * 1.9) {
      return {
        label: 'Overfitting (High Variance)',
        tone: 'text-[#DC2626]',
        desc: 'Memorizing noisy fluctuations — low training error, unreliable on new points.',
      };
    }
    return {
      label: 'Well-Balanced Fit',
      tone: 'text-[#059669]',
      desc: 'Flexible enough to capture the true wave without chasing random noise.',
    };
  }, [degree, valMse, trainMse]);

  const meetsTarget = showVal && valMse < 0.14;

  useEffect(() => {
    if (meetsTarget && !completed) {
      setMissionJustMet(true);
      onComplete();
    }
  }, [meetsTarget, completed, onComplete]);

  const plotW = SVG_W - PAD.left - PAD.right;
  const plotH = SVG_H - PAD.top - PAD.bottom;

  const sx = (x: number) => PAD.left + ((x + 1.05) / 2.1) * plotW;
  const sy = (y: number) => PAD.top + (1 - (y + 1.35) / 2.7) * plotH;

  const polyPath = useMemo(() => {
    const steps = 160;
    const pts: string[] = [];
    for (let i = 0; i <= steps; i++) {
      const x = -1.02 + (2.04 * i) / steps;
      const y = Math.max(-2.2, Math.min(2.2, evalPolynomial(coeffs, x)));
      pts.push(`${i === 0 ? 'M' : 'L'} ${sx(x).toFixed(1)} ${sy(y).toFixed(1)}`);
    }
    return pts.join(' ');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [coeffs]);

  const truePath = useMemo(() => {
    const steps = 120;
    const pts: string[] = [];
    for (let i = 0; i <= steps; i++) {
      const x = -1.02 + (2.04 * i) / steps;
      pts.push(`${i === 0 ? 'M' : 'L'} ${sx(x).toFixed(1)} ${sy(trueSineFn(x)).toFixed(1)}`);
    }
    return pts.join(' ');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Mini U-curve scales
  const mPad = { t: 10, r: 12, b: 22, l: 28 };
  const mw = MINI_W - mPad.l - mPad.r;
  const mh = MINI_H - mPad.t - mPad.b;
  const maxErr = Math.max(0.5, ...curveData.map((d) => Math.max(d.train, d.val)));
  const mx = (d: number) => mPad.l + ((d - 1) / 9) * mw;
  const my = (err: number) => mPad.t + (1 - Math.min(err, maxErr) / maxErr) * mh;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Interactive Stage */}
      <div className="lg:col-span-8 space-y-5">
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-4 text-xs text-[#475569]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#0F172A] inline-block" aria-hidden="true" />
                Training points
              </span>
              {showVal && (
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 border-2 border-[#D97706] bg-white inline-block" aria-hidden="true" />
                  Validation (unseen)
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowVal((v) => !v);
                  onSound('click');
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                  showVal
                    ? 'bg-[#FFFBEB] text-[#92400E] border-[#FDE68A]'
                    : 'bg-[#EEF2F6] text-[#0F172A] border-transparent hover:bg-[#E2E8F0]'
                }`}
              >
                {showVal ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                {showVal ? 'Hide Validation' : 'Reveal Validation'}
              </button>
              <label className="inline-flex items-center gap-1.5 text-xs text-[#475569] cursor-pointer select-none whitespace-nowrap pl-1">
                <input
                  type="checkbox"
                  checked={showTrueWave}
                  onChange={(e) => setShowTrueWave(e.target.checked)}
                  className="accent-[#059669] w-3.5 h-3.5"
                />
                True signal
              </label>
            </div>
          </div>

          <div className="relative w-full aspect-[16/9] bg-[#FAFBFD] border border-[#E2E8F0] rounded-lg overflow-hidden">
            <svg
              viewBox={`0 0 ${SVG_W} ${SVG_H}`}
              className="w-full h-full block"
              role="img"
              aria-label="Interactive Polynomial Regression plot demonstrating underfitting and overfitting"
            >
              <defs>
                <clipPath id="bv-clip">
                  <rect x={PAD.left} y={PAD.top} width={plotW} height={plotH} />
                </clipPath>
              </defs>

              {[-1, -0.5, 0, 0.5, 1].map((v) => (
                <g key={`bv-y-${v}`}>
                  <line x1={PAD.left} y1={sy(v)} x2={PAD.left + plotW} y2={sy(v)} stroke="#E2E8F0" strokeWidth="1" />
                  <text x={PAD.left - 8} y={sy(v) + 4} textAnchor="end" className="fill-[#64748B] font-mono text-[10px]">
                    {v.toFixed(1)}
                  </text>
                </g>
              ))}

              <g clipPath="url(#bv-clip)">
                {/* True underlying sine curve */}
                {showTrueWave && (
                  <path
                    d={truePath}
                    fill="none"
                    stroke="#059669"
                    strokeWidth="2"
                    strokeDasharray="6 4"
                    strokeOpacity={0.85}
                  />
                )}

                {/* Fitted polynomial */}
                <path
                  d={polyPath}
                  fill="none"
                  stroke="#0284C7"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                />

                {/* Training points */}
                {dataset.train.map((pt, i) => (
                  <circle
                    key={`tr-${i}`}
                    cx={sx(pt.x)}
                    cy={sy(pt.y)}
                    r={5}
                    fill="#0F172A"
                    stroke="#FFFFFF"
                    strokeWidth="1.5"
                  />
                ))}

                {/* Validation points (hollow squares for color-blind accessibility) */}
                {showVal &&
                  dataset.val.map((pt, i) => (
                    <rect
                      key={`vl-${i}`}
                      x={sx(pt.x) - 4.5}
                      y={sy(pt.y) - 4.5}
                      width={9}
                      height={9}
                      fill="#FFFFFF"
                      stroke="#D97706"
                      strokeWidth="2.2"
                    />
                  ))}
              </g>

              <text x={PAD.left + plotW / 2} y={SVG_H - 12} textAnchor="middle" className="fill-[#475569] text-[12px] font-medium">
                Input Feature (x)
              </text>
              <rect x={PAD.left} y={PAD.top} width={plotW} height={plotH} fill="none" stroke="#CBD5E1" strokeWidth="1" />
            </svg>
          </div>
        </div>

        {/* Mini Error vs Complexity U-curve */}
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="sm:w-52 shrink-0">
            <div className="text-xs font-semibold text-[#0F172A]">Error vs. Degree Curve</div>
            <p className="text-xs text-[#64748B] mt-1 leading-relaxed">
              Training error (blue) always falls as degree climbs, while validation error (amber) forms a U-shape.
            </p>
          </div>
          <div className="flex-1 bg-[#FAFBFD] border border-[#E2E8F0] rounded-lg p-1.5">
            <svg viewBox={`0 0 ${MINI_W} ${MINI_H}`} className="w-full h-28 block">
              <polyline
                fill="none"
                stroke="#0284C7"
                strokeWidth="2"
                points={curveData.map((d) => `${mx(d.deg).toFixed(1)},${my(d.train).toFixed(1)}`).join(' ')}
              />
              {showVal && (
                <polyline
                  fill="none"
                  stroke="#D97706"
                  strokeWidth="2"
                  points={curveData.map((d) => `${mx(d.deg).toFixed(1)},${my(d.val).toFixed(1)}`).join(' ')}
                />
              )}
              <line
                x1={mx(degree)}
                y1={mPad.t}
                x2={mx(degree)}
                y2={mPad.t + mh}
                stroke="#0F172A"
                strokeWidth="1.2"
                strokeDasharray="3 3"
              />
              {[1, 3, 5, 7, 10].map((d) => (
                <text key={`md-${d}`} x={mx(d)} y={MINI_H - 6} textAnchor="middle" className="fill-[#64748B] font-mono text-[9px]">
                  {d}
                </text>
              ))}
            </svg>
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
                  {missionJustMet ? 'Mission Complete (+160 XP)' : 'Mission Complete'}
                </span>
              </>
            ) : (
              <>
                <Activity className="w-4 h-4 text-[#0284C7] shrink-0" />
                <span className="text-[#0F172A]">Lab Mission</span>
              </>
            )}
          </div>
          <p className="text-sm text-[#475569] leading-relaxed">
            Click <span className="font-medium text-[#0F172A]">Reveal Validation</span> and pick a polynomial degree with Validation MSE below{' '}
            <span className="font-mono font-semibold text-[#0F172A]">0.14</span>.
          </p>
        </div>

        {/* Live Metrics */}
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4">
          <div className="grid grid-cols-2 divide-x divide-[#E2E8F0] mb-3">
            <div className="pr-3">
              <div className="text-[11px] text-[#64748B] font-medium">Train MSE</div>
              <div className="mt-0.5 font-mono text-xl font-semibold tabular-nums text-[#0284C7]">
                {trainMse.toFixed(3)}
              </div>
            </div>
            <div className="pl-3">
              <div className="text-[11px] text-[#64748B] font-medium">Validation MSE</div>
              <div
                className={`mt-0.5 font-mono text-xl font-semibold tabular-nums ${
                  !showVal
                    ? 'text-[#94A3B8]'
                    : valMse < 0.14
                    ? 'text-[#059669]'
                    : 'text-[#DC2626]'
                }`}
              >
                {showVal ? valMse.toFixed(3) : 'Hidden'}
              </div>
            </div>
          </div>
          <div className="pt-3 border-t border-[#E2E8F0]">
            <div className={`text-xs font-semibold ${regime.tone}`}>{regime.label}</div>
            <p className="text-xs text-[#64748B] mt-0.5 leading-relaxed">{regime.desc}</p>
          </div>
        </div>

        {/* Controls */}
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 space-y-5">
          <div>
            <div className="flex items-center justify-between text-sm mb-2">
              <label htmlFor="bv-deg" className="font-medium text-[#0F172A]">
                Polynomial Degree
              </label>
              <span className="font-mono text-xs font-semibold text-[#0284C7] tabular-nums">
                Degree {degree}
              </span>
            </div>
            <input
              id="bv-deg"
              type="range"
              className="lab-slider"
              min={1}
              max={10}
              step={1}
              value={degree}
              onChange={(e) => setDegree(parseInt(e.target.value, 10))}
            />
            <div className="flex justify-between text-[11px] text-[#64748B] mt-1">
              <span>1 (Line)</span>
              <span>10 (Wiggly)</span>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-sm mb-2">
              <label htmlFor="bv-noise" className="font-medium text-[#0F172A]">
                Data Noise
              </label>
              <span className="font-mono text-xs font-semibold text-[#0F172A] tabular-nums">
                σ = {noise.toFixed(2)}
              </span>
            </div>
            <input
              id="bv-noise"
              type="range"
              className="lab-slider"
              min={0.05}
              max={0.45}
              step={0.03}
              value={noise}
              onChange={(e) => setNoise(parseFloat(e.target.value))}
            />
          </div>

          <div>
            <div className="flex items-center justify-between text-sm mb-2">
              <label htmlFor="bv-samples" className="font-medium text-[#0F172A]">
                Training Samples
              </label>
              <span className="font-mono text-xs font-semibold text-[#0F172A] tabular-nums">
                {sampleSize} pts
              </span>
            </div>
            <input
              id="bv-samples"
              type="range"
              className="lab-slider"
              min={10}
              max={26}
              step={1}
              value={sampleSize}
              onChange={(e) => setSampleSize(parseInt(e.target.value, 10))}
            />
          </div>

          <button
            type="button"
            onClick={() => {
              setSeed((s) => s + 17);
              onSound('click');
            }}
            className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-medium text-[#475569] bg-[#EEF2F6] hover:bg-[#E2E8F0] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            Resample Dataset
          </button>
        </div>
      </div>
    </div>
  );
}

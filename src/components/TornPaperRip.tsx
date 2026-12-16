import React, { useEffect, useMemo, useState } from 'react';

export type TornPaperDirection = 'left-to-right' | 'right-to-left';
export type TornPaperTone = 'cream' | 'kraft' | 'white';

export interface TornPaperRipProps {
  fromSlot: React.ReactNode;
  toSlot: React.ReactNode;
  direction?: TornPaperDirection;
  tone?: TornPaperTone;
  roughness?: number;
  durationMs?: number;
  onComplete?: () => void;
  className?: string;
}

interface TearFrame {
  fromClip: string;
  rimClip: string;
  shadowTransform: string;
  fromTransform: string;
}

const RIM_COLORS: Record<TornPaperTone, string> = {
  cream: '#f6f1e7',
  kraft: '#d8c29c',
  white: '#fbfaf8',
};

const RESIST_T = 0.3;

function tearEase(p: number): number {
  const clamped = Math.max(0, Math.min(1, p));
  if (clamped < RESIST_T) {
    return 0.2 * Math.pow(clamped / RESIST_T, 2);
  }
  return 0.2 + 0.8 * (1 - Math.pow(1 - (clamped - RESIST_T) / (1 - RESIST_T), 3));
}

function buildDeterministicTearFrames(
  direction: TornPaperDirection,
  roughnessInput: number,
  steps = 24,
): TearFrame[] {
  const roughness = Math.min(90, Math.max(20, roughnessInput));
  const roughnessNorm = (roughness - 20) / 70;

  let state = 0x7a9e11cf;
  const rand = (): number => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 4294967296;
  };

  const valueNoise = (knots: number) => {
    const k: number[] = [];
    for (let i = 0; i <= knots; i += 1) {
      k.push(rand() * 2 - 1);
    }
    return (v: number): number => {
      const f = v * knots;
      const i = Math.min(knots - 1, Math.floor(f));
      const u = f - i;
      const smooth = u * u * (3 - 2 * u);
      return k[i]! + (k[i + 1]! - k[i]!) * smooth;
    };
  };

  const PX = 100 / 320;
  const ROWS = 64;
  const WANDER_PX = 14 + roughnessNorm * 22;
  const FIBRE_PX = 2 + roughnessNorm * 3.5;
  const DIAGONAL_PCT = 1.5 + roughnessNorm * 4.5;
  const RIM_MIN_PX = 6;
  const RIM_MAX_PX = 13;

  const wander = valueNoise(6);
  const coreWidth = valueNoise(14);
  const edge: Array<{ y: string; offset: number; rim: number }> = [];

  for (let r = 0; r <= ROWS; r += 1) {
    const v = r / ROWS;
    let rimPx = RIM_MIN_PX + (RIM_MAX_PX - RIM_MIN_PX) * (coreWidth(v) * 0.5 + 0.5);
    rimPx = Math.min(RIM_MAX_PX, Math.max(RIM_MIN_PX, rimPx + (rand() * 2 - 1) * FIBRE_PX));
    edge.push({
      y: `${(v * 100).toFixed(1)}%`,
      offset: (v - 0.5) * DIAGONAL_PCT + (wander(v) * WANDER_PX + (rand() * 2 - 1) * FIBRE_PX) * PX,
      rim: rimPx * PX,
    });
  }

  const maxOffset = edge.reduce((m, row) => Math.max(m, Math.abs(row.offset)), 0);
  const MARGIN = maxOffset + RIM_MAX_PX * PX + 1;
  const side = direction === 'left-to-right' ? 'right' : 'left';
  const START = side === 'right' ? -MARGIN : 100 + MARGIN;
  const END = side === 'right' ? 100 + MARGIN : -MARGIN;
  const CORNER_X = side === 'right' ? '100%' : '0%';
  const RIM_SIGN = side === 'right' ? -1 : 1;
  const LIFT_SIGN = -RIM_SIGN;

  const frames: TearFrame[] = [];
  for (let s = 0; s <= steps; s += 1) {
    const e = tearEase(s / steps);
    const bx = START + (END - START) * e;
    let fromPts = `${CORNER_X} 0%, ${CORNER_X} 100%`;
    let rimPts = fromPts;

    for (let i = ROWS; i >= 0; i -= 1) {
      const row = edge[i]!;
      const x = bx + row.offset;
      fromPts += `, ${x.toFixed(1)}% ${row.y}`;
      rimPts += `, ${(x + RIM_SIGN * row.rim).toFixed(1)}% ${row.y}`;
    }

    const tx = (LIFT_SIGN * 3 * e).toFixed(2);
    const rot = (LIFT_SIGN * 1.5 * e).toFixed(2);
    const sx = (LIFT_SIGN * (3 * e - 2.4)).toFixed(2);
    const sy = (3.5 * e + 2).toFixed(2);

    frames.push({
      fromClip: `polygon(${fromPts})`,
      rimClip: `polygon(${rimPts})`,
      fromTransform: `translate3d(${tx}%, 0, 0) rotate(${rot}deg)`,
      shadowTransform: `translate3d(${sx}px, ${sy}px, 0) rotate(${rot}deg)`,
    });
  }

  return frames;
}

export const TornPaperRip: React.FC<TornPaperRipProps> = ({
  fromSlot,
  toSlot,
  direction = 'left-to-right',
  tone = 'cream',
  roughness = 72,
  durationMs = 820,
  onComplete,
  className = '',
}) => {
  const frames = useMemo(
    () => buildDeterministicTearFrames(direction, roughness, 24),
    [direction, roughness],
  );
  const [stepIdx, setStepIdx] = useState(0);

  useEffect(() => {
    setStepIdx(0);
    const totalSteps = frames.length - 1;
    const intervalMs = Math.max(20, Math.round(durationMs / totalSteps));
    let current = 0;

    const timer = window.setInterval(() => {
      current += 1;
      if (current >= totalSteps) {
        window.clearInterval(timer);
        setStepIdx(totalSteps);
        onComplete?.();
        return;
      }
      setStepIdx(current);
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [frames, durationMs, onComplete]);

  const frame = frames[stepIdx] ?? frames[frames.length - 1]!;
  const cornerOrigin = direction === 'left-to-right' ? '100% 100%' : '0% 100%';
  const rimColor = RIM_COLORS[tone];

  return (
    <div
      data-component="torn-paper-rip"
      data-direction={direction}
      data-tone={tone}
      data-roughness={roughness}
      className={`relative overflow-visible select-none ${className}`}
    >
      <div data-slot="torn-paper-rip-to" className="relative z-0 w-full h-full">
        {toSlot}
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10"
        style={{
          transformOrigin: cornerOrigin,
          transform: frame.shadowTransform,
          clipPath: frame.rimClip,
          backgroundColor: 'rgba(0, 0, 0, 0.56)',
        }}
      />

      <div
        className="pointer-events-none absolute inset-0 z-20"
        style={{
          transformOrigin: cornerOrigin,
          transform: frame.fromTransform,
        }}
      >
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            clipPath: frame.rimClip,
            background: `linear-gradient(180deg, ${rimColor} 0%, #e4d8c0 100%)`,
          }}
        />
        <div
          data-slot="torn-paper-rip-from"
          className="relative w-full h-full"
          style={{ clipPath: frame.fromClip }}
        >
          {fromSlot}
        </div>
      </div>
    </div>
  );
};

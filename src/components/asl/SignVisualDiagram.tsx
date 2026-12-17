import React from 'react';
import { Eye, Hand, MoveRight, RotateCw, ShieldAlert } from 'lucide-react';
import type { HandshapeId, MovementPattern, VerifiedSign } from '@/src/types/signova';

interface SignVisualDiagramProps {
  sign: VerifiedSign;
  compact?: boolean;
  showDetails?: boolean;
  className?: string;
}

interface FingerConfig {
  thumb: 'side' | 'across' | 'out' | 'pinch_index' | 'pinch_middle' | 'pinch_ring' | 'pinch_pinky' | 'tuck';
  index: 'up' | 'curl' | 'hook' | 'side' | 'down' | 'curve' | 'cross';
  middle: 'up' | 'curl' | 'side' | 'down' | 'curve' | 'cross' | 'forward';
  ring: 'up' | 'curl' | 'curve' | 'down';
  pinky: 'up' | 'curl' | 'curve' | 'down';
  spread?: boolean;
}

const HANDSHAPE_CONFIGS: Record<HandshapeId, FingerConfig> = {
  asl_a: { thumb: 'side', index: 'curl', middle: 'curl', ring: 'curl', pinky: 'curl' },
  asl_b: { thumb: 'across', index: 'up', middle: 'up', ring: 'up', pinky: 'up' },
  asl_c: { thumb: 'out', index: 'curve', middle: 'curve', ring: 'curve', pinky: 'curve' },
  asl_d: { thumb: 'pinch_middle', index: 'up', middle: 'curve', ring: 'curve', pinky: 'curve' },
  asl_e: { thumb: 'across', index: 'curve', middle: 'curve', ring: 'curve', pinky: 'curve' },
  asl_f: { thumb: 'pinch_index', index: 'curve', middle: 'up', ring: 'up', pinky: 'up', spread: true },
  asl_g: { thumb: 'out', index: 'side', middle: 'curl', ring: 'curl', pinky: 'curl' },
  asl_h: { thumb: 'across', index: 'side', middle: 'side', ring: 'curl', pinky: 'curl' },
  asl_i: { thumb: 'across', index: 'curl', middle: 'curl', ring: 'curl', pinky: 'up' },
  asl_j: { thumb: 'across', index: 'curl', middle: 'curl', ring: 'curl', pinky: 'up' },
  asl_k: { thumb: 'tuck', index: 'up', middle: 'forward', ring: 'curl', pinky: 'curl', spread: true },
  asl_l: { thumb: 'out', index: 'up', middle: 'curl', ring: 'curl', pinky: 'curl' },
  asl_m: { thumb: 'tuck', index: 'curve', middle: 'curve', ring: 'curve', pinky: 'curl' },
  asl_n: { thumb: 'tuck', index: 'curve', middle: 'curve', ring: 'curl', pinky: 'curl' },
  asl_o: { thumb: 'pinch_index', index: 'curve', middle: 'curve', ring: 'curve', pinky: 'curve' },
  asl_p: { thumb: 'tuck', index: 'down', middle: 'down', ring: 'curl', pinky: 'curl' },
  asl_q: { thumb: 'down' as unknown as 'out', index: 'down', middle: 'curl', ring: 'curl', pinky: 'curl' },
  asl_r: { thumb: 'across', index: 'up', middle: 'cross', ring: 'curl', pinky: 'curl' },
  asl_s: { thumb: 'across', index: 'curl', middle: 'curl', ring: 'curl', pinky: 'curl' },
  asl_t: { thumb: 'tuck', index: 'curl', middle: 'curl', ring: 'curl', pinky: 'curl' },
  asl_u: { thumb: 'across', index: 'up', middle: 'up', ring: 'curl', pinky: 'curl' },
  asl_v: { thumb: 'across', index: 'up', middle: 'up', ring: 'curl', pinky: 'curl', spread: true },
  asl_w: { thumb: 'pinch_pinky', index: 'up', middle: 'up', ring: 'up', pinky: 'curl', spread: true },
  asl_x: { thumb: 'across', index: 'hook', middle: 'curl', ring: 'curl', pinky: 'curl' },
  asl_y: { thumb: 'out', index: 'curl', middle: 'curl', ring: 'curl', pinky: 'up' },
  asl_z: { thumb: 'across', index: 'up', middle: 'curl', ring: 'curl', pinky: 'curl' },
  open_5: { thumb: 'out', index: 'up', middle: 'up', ring: 'up', pinky: 'up', spread: true },
  flat_b: { thumb: 'side', index: 'up', middle: 'up', ring: 'up', pinky: 'up' },
  point_1: { thumb: 'across', index: 'up', middle: 'curl', ring: 'curl', pinky: 'curl' },
  ily: { thumb: 'out', index: 'up', middle: 'curl', ring: 'curl', pinky: 'up' },
  claw_5: { thumb: 'out', index: 'curve', middle: 'curve', ring: 'curve', pinky: 'curve', spread: true },
  bent_v: { thumb: 'across', index: 'hook', middle: 'curve', ring: 'curl', pinky: 'curl' },
  flat_o: { thumb: 'pinch_index', index: 'curve', middle: 'curve', ring: 'curve', pinky: 'curve' },
  num_3: { thumb: 'out', index: 'up', middle: 'up', ring: 'curl', pinky: 'curl', spread: true },
  num_6: { thumb: 'pinch_pinky', index: 'up', middle: 'up', ring: 'up', pinky: 'curve', spread: true },
  num_7: { thumb: 'pinch_ring', index: 'up', middle: 'up', ring: 'curve', pinky: 'up', spread: true },
  num_8: { thumb: 'pinch_middle', index: 'up', middle: 'curve', ring: 'up', pinky: 'up', spread: true },
  num_9: { thumb: 'pinch_index', index: 'curve', middle: 'up', ring: 'up', pinky: 'up', spread: true },
};

function renderMotionOverlay(pattern: MovementPattern) {
  switch (pattern) {
    case 'static':
      return null;
    case 'wave_side':
      return (
        <g className="animate-motion-cue" stroke="#D97706" strokeWidth="2.5" fill="none" strokeLinecap="round">
          <path d="M98 32 Q112 24 120 34" />
          <path d="M115 30 L121 35 L114 37" />
          <path d="M22 34 Q10 24 4 34" />
        </g>
      );
    case 'forward_chin':
      return (
        <g className="animate-motion-cue" stroke="#059669" strokeWidth="2.5" fill="none" strokeLinecap="round">
          <path d="M88 46 Q106 46 116 58" />
          <path d="M110 58 L117 59 L116 51" />
        </g>
      );
    case 'circle_chest':
      return (
        <g className="animate-motion-cue" stroke="#059669" strokeWidth="2.5" fill="none" strokeLinecap="round">
          <path d="M36 22 A24 24 0 1 1 28 54" strokeDasharray="4 3" />
          <path d="M25 48 L27 56 L35 53" />
        </g>
      );
    case 'arc_trace':
      return (
        <g className="animate-motion-cue" stroke="#D97706" strokeWidth="2.5" fill="none" strokeLinecap="round">
          <path d="M92 38 Q112 64 84 88" strokeDasharray="4 3" />
          <path d="M90 84 L83 89 L86 81" />
        </g>
      );
    case 'zigzag_trace':
      return (
        <g className="animate-motion-cue" stroke="#D97706" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M86 24 L112 24 L86 48 L112 48" />
          <path d="M107 44 L113 48 L107 52" />
        </g>
      );
    case 'upward_lift':
      return (
        <g className="animate-motion-cue" stroke="#059669" strokeWidth="2.5" fill="none" strokeLinecap="round">
          <path d="M106 72 L106 30" />
          <path d="M100 37 L106 29 L112 37" />
        </g>
      );
    case 'downward_drop':
      return (
        <g className="animate-motion-cue" stroke="#F06449" strokeWidth="2.5" fill="none" strokeLinecap="round">
          <path d="M106 30 L106 72" />
          <path d="M100 65 L106 73 L112 65" />
        </g>
      );
    case 'shake_side':
      return (
        <g className="animate-motion-cue" stroke="#D97706" strokeWidth="2.5" fill="none" strokeLinecap="round">
          <path d="M14 48 L6 48 M106 48 L114 48" />
          <path d="M10 44 L5 48 L10 52" />
          <path d="M110 44 L115 48 L110 52" />
        </g>
      );
    case 'double_tap':
      return (
        <g className="animate-motion-cue" stroke="#059669" strokeWidth="2.2" fill="none" strokeLinecap="round">
          <circle cx="96" cy="40" r="5" />
          <circle cx="96" cy="40" r="10" strokeOpacity="0.45" />
        </g>
      );
    case 'nod_wrist':
    case 'twist_wrist':
    case 'cross_chest':
      return (
        <g className="animate-motion-cue" stroke="#059669" strokeWidth="2.5" fill="none" strokeLinecap="round">
          <path d="M96 34 Q112 46 98 62" />
          <path d="M104 60 L97 63 L98 55" />
        </g>
      );
  }
}

export const HandshapeSvg: React.FC<{
  handshapeId: HandshapeId;
  handCount?: 1 | 2;
  movementPattern?: MovementPattern;
  palmOrientation?: VerifiedSign['palmOrientation'];
  size?: number;
}> = ({
  handshapeId,
  handCount = 1,
  movementPattern = 'static',
  palmOrientation = 'outward',
  size = 136,
}) => {
  const cfg = HANDSHAPE_CONFIGS[handshapeId] ?? HANDSHAPE_CONFIGS.open_5;
  const isInward = palmOrientation === 'inward';
  const skinFill = isInward ? '#EBD8C3' : '#F7E7D5';
  const palmShade = isInward ? '#DEC4AA' : '#ECD4BC';
  const strokeColor = '#181A18';

  const spreadOffset = cfg.spread ? 4 : 0;

  const drawFinger = (
    baseX: number,
    length: number,
    state: string,
    tilt: number = 0,
    shiftX: number = 0
  ) => {
    if (state === 'up') {
      return (
        <g transform={`translate(${baseX + shiftX}, 54) rotate(${tilt})`}>
          <rect
            x="-5"
            y={-length}
            width="10"
            height={length + 4}
            rx="5"
            fill={skinFill}
            stroke={strokeColor}
            strokeWidth="2"
          />
          <line x1="-2.5" y1={-length * 0.45} x2="2.5" y2={-length * 0.45} stroke={strokeColor} strokeOpacity="0.3" strokeWidth="1.4" />
        </g>
      );
    }
    if (state === 'forward') {
      return (
        <g transform={`translate(${baseX + shiftX}, 54) rotate(${tilt + 24})`}>
          <rect
            x="-5"
            y={-length * 0.85}
            width="10"
            height={length * 0.9}
            rx="5"
            fill={skinFill}
            stroke={strokeColor}
            strokeWidth="2"
          />
        </g>
      );
    }
    if (state === 'cross') {
      return (
        <g transform={`translate(${baseX - 7}, 54) rotate(-14)`}>
          <rect
            x="-5"
            y={-length + 3}
            width="10"
            height={length}
            rx="5"
            fill={skinFill}
            stroke={strokeColor}
            strokeWidth="2"
          />
        </g>
      );
    }
    if (state === 'side') {
      return (
        <g transform={`translate(74, ${baseX - 2}) rotate(90)`}>
          <rect
            x="-5"
            y={-length * 0.85}
            width="10"
            height={length * 0.88}
            rx="5"
            fill={skinFill}
            stroke={strokeColor}
            strokeWidth="2"
          />
        </g>
      );
    }
    if (state === 'down') {
      return (
        <g transform={`translate(${baseX + shiftX}, 84) rotate(180)`}>
          <rect
            x="-5"
            y={-length * 0.85}
            width="10"
            height={length * 0.88}
            rx="5"
            fill={skinFill}
            stroke={strokeColor}
            strokeWidth="2"
          />
        </g>
      );
    }
    if (state === 'hook') {
      return (
        <path
          d={`M${baseX - 4} 56 L${baseX - 4} 36 Q${baseX + 4} 28 ${baseX + 10} 38`}
          fill="none"
          stroke={strokeColor}
          strokeWidth="9"
          strokeLinecap="round"
        />
      );
    }
    if (state === 'curve') {
      return (
        <g transform={`translate(${baseX + shiftX}, 56)`}>
          <path
            d="M-4 0 C-4 -18, 6 -22, 11 -12"
            fill="none"
            stroke={strokeColor}
            strokeWidth="9.5"
            strokeLinecap="round"
          />
          <path
            d="M-4 0 C-4 -18, 6 -22, 11 -12"
            fill="none"
            stroke={skinFill}
            strokeWidth="5.8"
            strokeLinecap="round"
          />
        </g>
      );
    }
    // curled into palm
    return (
      <rect
        x={baseX - 5.5}
        y={52}
        width="11"
        height="14"
        rx="5"
        fill={palmShade}
        stroke={strokeColor}
        strokeWidth="2"
      />
    );
  };

  const renderSingleHand = (offsetX = 0, opacity = 1, scale = 1) => (
    <g transform={`translate(${offsetX}, 0) scale(${scale})`} opacity={opacity}>
      {/* Wrist & forearm base */}
      <rect x="48" y="88" width="24" height="22" rx="8" fill={palmShade} stroke={strokeColor} strokeWidth="2" />

      {/* Palm */}
      <rect x="37" y="52" width="46" height="40" rx="16" fill={skinFill} stroke={strokeColor} strokeWidth="2.2" />

      {/* Subtle palm crease to show outward vs inward */}
      {!isInward ? (
        <path d="M46 72 Q60 67 74 74" stroke={strokeColor} strokeOpacity="0.18" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      ) : (
        <path d="M48 64 L72 64 M48 74 L72 74" stroke={strokeColor} strokeOpacity="0.14" strokeWidth="1.6" strokeLinecap="round" />
      )}

      {/* Pinky, Ring, Middle, Index */}
      {drawFinger(76, 26, cfg.pinky, spreadOffset ? 9 : 2, spreadOffset)}
      {drawFinger(65, 33, cfg.ring, spreadOffset ? 3 : 0, spreadOffset * 0.4)}
      {drawFinger(54, 37, cfg.middle, spreadOffset ? -3 : 0, -spreadOffset * 0.3)}
      {drawFinger(43, 34, cfg.index, spreadOffset ? -9 : 0, -spreadOffset)}

      {/* Hook highlight overlay for X */}
      {cfg.index === 'hook' && (
        <path
          d="M39 56 L39 36 Q47 28 53 38"
          fill="none"
          stroke={skinFill}
          strokeWidth="5.2"
          strokeLinecap="round"
        />
      )}

      {/* Thumb variations */}
      {cfg.thumb === 'out' && (
        <g transform="translate(36, 76) rotate(-52)">
          <rect x="-5" y="-24" width="10" height="26" rx="5" fill={skinFill} stroke={strokeColor} strokeWidth="2" />
        </g>
      )}
      {cfg.thumb === 'side' && (
        <g transform="translate(34, 68) rotate(-8)">
          <rect x="-4.5" y="-20" width="9" height="22" rx="4.5" fill={skinFill} stroke={strokeColor} strokeWidth="2" />
        </g>
      )}
      {cfg.thumb === 'across' && (
        <rect x="38" y="64" width="28" height="9" rx="4.5" fill={skinFill} stroke={strokeColor} strokeWidth="2" />
      )}
      {cfg.thumb === 'tuck' && (
        <rect x="40" y="60" width="18" height="9" rx="4.5" fill={palmShade} stroke={strokeColor} strokeWidth="2" />
      )}
      {(cfg.thumb === 'pinch_index' ||
        cfg.thumb === 'pinch_middle' ||
        cfg.thumb === 'pinch_ring' ||
        cfg.thumb === 'pinch_pinky') && (
        <g>
          <path
            d={
              cfg.thumb === 'pinch_pinky'
                ? 'M37 74 Q58 70 74 56'
                : cfg.thumb === 'pinch_ring'
                  ? 'M37 74 Q52 70 64 56'
                  : cfg.thumb === 'pinch_middle'
                    ? 'M37 74 Q48 68 54 55'
                    : 'M37 74 Q42 62 46 51'
            }
            fill="none"
            stroke={strokeColor}
            strokeWidth="8.5"
            strokeLinecap="round"
          />
          <path
            d={
              cfg.thumb === 'pinch_pinky'
                ? 'M37 74 Q58 70 74 56'
                : cfg.thumb === 'pinch_ring'
                  ? 'M37 74 Q52 70 64 56'
                  : cfg.thumb === 'pinch_middle'
                    ? 'M37 74 Q48 68 54 55'
                    : 'M37 74 Q42 62 46 51'
            }
            fill="none"
            stroke={skinFill}
            strokeWidth="4.8"
            strokeLinecap="round"
          />
        </g>
      )}
    </g>
  );

  return (
    <svg
      viewBox="0 0 124 118"
      width={size}
      height={size}
      role="img"
      aria-label={`ASL handshape diagram (${handshapeId})`}
      className="select-none shrink-0"
    >
      {handCount === 2 && renderSingleHand(-14, 0.55, 0.92)}
      {renderSingleHand(handCount === 2 ? 10 : 0, 1, 1)}
      {renderMotionOverlay(movementPattern)}
    </svg>
  );
};

export const SignVisualDiagram: React.FC<SignVisualDiagramProps> = ({
  sign,
  compact = false,
  showDetails = true,
  className = '',
}) => {
  return (
    <div
      className={`rounded-2xl bg-[var(--signova-surface)] border border-[var(--signova-border)] p-4 sm:p-5 ${className}`}
    >
      <div className={`flex ${compact ? 'flex-row items-center gap-4' : 'flex-col sm:flex-row items-center gap-5'}`}>
        {/* Handshape & Motion SVG Canvas */}
        <div className="relative flex flex-col items-center justify-center rounded-2xl bg-[var(--signova-card)] border border-[var(--signova-border)] p-3 shrink-0">
          <HandshapeSvg
            handshapeId={sign.handshapeId}
            handCount={sign.handCount}
            movementPattern={sign.movementPattern}
            palmOrientation={sign.palmOrientation}
            size={compact ? 104 : 140}
          />
          <span className="mt-1 text-[11px] font-mono-num text-[var(--signova-muted)]">
            {sign.handCount === 2 ? 'Two-hand sign' : 'One-hand sign'} · Palm {sign.palmOrientation}
          </span>
        </div>

        {/* Linguistic Breakdown */}
        {showDetails && (
          <div className="flex-1 space-y-2.5 text-left w-full">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <span className="font-mono-num text-xs font-semibold text-[var(--signova-primary)] tracking-wide">
                  ASL GLOSS: {sign.gloss}
                </span>
                <h3 className="font-display text-xl font-bold mt-0.5">{sign.english}</h3>
              </div>
              <span className="text-xs text-[var(--signova-muted)]">
                Unit {sign.unitNumber}
              </span>
            </div>

            <p className="text-sm leading-relaxed text-[var(--signova-text)]">{sign.explanation}</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-xs">
              <div className="flex items-start gap-2 text-[var(--signova-muted)]">
                <Hand className="w-3.5 h-3.5 text-[var(--signova-primary)] mt-0.5 shrink-0" />
                <span>
                  <strong className="text-[var(--signova-text)]">Location:</strong> {sign.location}
                </span>
              </div>
              <div className="flex items-start gap-2 text-[var(--signova-muted)]">
                <MoveRight className="w-3.5 h-3.5 text-[var(--signova-ochre)] mt-0.5 shrink-0" />
                <span>
                  <strong className="text-[var(--signova-text)]">Movement:</strong> {sign.movement}
                </span>
              </div>
              <div className="flex items-start gap-2 text-[var(--signova-muted)]">
                <RotateCw className="w-3.5 h-3.5 text-[var(--signova-primary)] mt-0.5 shrink-0" />
                <span>
                  <strong className="text-[var(--signova-text)]">Palm:</strong> {sign.palmOrientation}
                </span>
              </div>
              <div className="flex items-start gap-2 text-[var(--signova-muted)]">
                <Eye className="w-3.5 h-3.5 text-[var(--signova-coral)] mt-0.5 shrink-0" />
                <span>
                  <strong className="text-[var(--signova-text)]">Facial Cue (NMM):</strong>{' '}
                  {sign.nonManualMarkers}
                </span>
              </div>
            </div>

            {sign.grammarNote && (
              <p className="text-xs text-[var(--signova-muted)] pt-1 border-t border-[var(--signova-border)]">
                <strong className="text-[var(--signova-text)]">Grammar note:</strong> {sign.grammarNote}
              </p>
            )}

            {sign.verificationStatus === 'educator_review_pending' && (
              <div className="flex items-center gap-1.5 text-xs text-[var(--signova-ochre)] pt-1">
                <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                <span>
                  Reference guide — multi-sign studio video demonstration awaiting Deaf educator verification.
                </span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

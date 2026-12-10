import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { COUPLE_META, LOVE_LETTER } from '../../config/christmasConfig';

export type WaxLetterStage = 'sealed' | 'opening' | 'opened' | 'folding';
export type OrigamiFoldStep =
  | 'none'
  | 'fold-corners'
  | 'fold-half'
  | 'fold-wings'
  | 'bank-launch'
  | 'fly-away';

export interface UnifiedWaxLetterProps {
  stage: WaxLetterStage;
  isMobile?: boolean;
  staticMode?: boolean;
  onOpenSeal?: () => void;
  onFlightComplete?: () => void;
  onFoldStageChange?: (label: string) => void;
}

const FOLD_LABELS: Record<Exclude<OrigamiFoldStep, 'none'>, string> = {
  'fold-corners': 'Gấp hai góc đầu thư vào sống giữa...',
  'fold-half': 'Gấp đôi thân thư tạo nếp sống dọc...',
  'fold-wings': 'Mở hai cánh máy bay cân xứng...',
  'bank-launch': 'Lấy đà hướng mũi về cây thông 2026...',
  'fly-away': 'Lá thư đang bay thẳng sang cây thông 2026!',
};

const WAX_PARTICLES = Array.from({ length: 12 }, (_, idx) => {
  const angle = (idx / 12) * Math.PI * 2;
  const dist = 36 + (idx % 3) * 18;
  return {
    id: idx,
    dx: Math.round(Math.cos(angle) * dist),
    dy: Math.round(Math.sin(angle) * dist),
    size: idx % 2 === 0 ? 7 : 5,
    color: idx % 3 === 0 ? '#D43B54' : '#F4D08A',
  };
});

export const UnifiedWaxLetter: React.FC<UnifiedWaxLetterProps> = ({
  stage,
  isMobile = false,
  staticMode = false,
  onOpenSeal,
  onFlightComplete,
  onFoldStageChange,
}) => {
  const compact = isMobile;
  const W = compact ? 306 : 432;
  const H = compact ? 352 : 444;
  const S = W / 2;
  const K = Math.round(S * 0.22);
  const Yc = Number(((K * S) / H).toFixed(2));
  const envW = compact ? 324 : 468;
  const envH = compact ? 210 : 292;
  const stageW = Math.max(W, envW);
  const stageH = compact ? 392 : 492;
  const sealedEnvTop = Math.round((stageH - envH) / 2);
  const envLowerDelta = compact ? 74 : 104;

  const fitHostRef = useRef<HTMLDivElement | null>(null);
  const [fitScale, setFitScale] = useState(1);

  useEffect(() => {
    if (staticMode) {
      setFitScale(1);
      return;
    }
    const computeScale = () => {
      const host = fitHostRef.current;
      const availW = host?.clientWidth || window.innerWidth - 24;
      const vh = window.innerHeight;
      const availH = compact
        ? Math.max(290, vh - 265)
        : Math.max(330, vh - 245);
      const next = Math.min(1, availW / stageW, availH / stageH);
      setFitScale(Number(Math.max(0.62, next).toFixed(3)));
    };

    computeScale();
    const ro = new ResizeObserver(computeScale);
    if (fitHostRef.current) ro.observe(fitHostRef.current);
    window.addEventListener('resize', computeScale);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', computeScale);
    };
  }, [staticMode, compact, stageW, stageH]);

  const [openPhase, setOpenPhase] = useState<'idle' | 'crack' | 'pull' | 'settle'>(
    stage === 'opened' || stage === 'folding' ? 'settle' : 'idle'
  );
  const [flapBehind, setFlapBehind] = useState<boolean>(
    stage === 'opened' || stage === 'folding'
  );
  const [letterInFront, setLetterInFront] = useState<boolean>(
    stage === 'opened' || stage === 'folding'
  );
  const [foldStep, setFoldStep] = useState<OrigamiFoldStep>('none');

  const onFlightCompleteRef = useRef(onFlightComplete);
  onFlightCompleteRef.current = onFlightComplete;
  const onFoldStageChangeRef = useRef(onFoldStageChange);
  onFoldStageChangeRef.current = onFoldStageChange;

  // Drive the physically layered envelope opening sequence
  useEffect(() => {
    if (stage === 'sealed') {
      setOpenPhase('idle');
      setFlapBehind(false);
      setLetterInFront(false);
      return;
    }

    if (stage === 'opened' || stage === 'folding') {
      setOpenPhase('settle');
      setFlapBehind(true);
      setLetterInFront(true);
      return;
    }

    // stage === 'opening'
    setOpenPhase('crack');
    setFlapBehind(false);
    setLetterInFront(false);

    const tFlap = window.setTimeout(() => setFlapBehind(true), 380);
    const tPull = window.setTimeout(() => setOpenPhase('pull'), 400);
    const tFront = window.setTimeout(() => setLetterInFront(true), 920);
    const tSettle = window.setTimeout(() => setOpenPhase('settle'), 920);

    return () => {
      window.clearTimeout(tFlap);
      window.clearTimeout(tPull);
      window.clearTimeout(tFront);
      window.clearTimeout(tSettle);
    };
  }, [stage]);

  // Drive the sequential 3D kinematic origami fold on THIS EXACT love letter
  useEffect(() => {
    if (stage !== 'folding') {
      setFoldStep('none');
      return;
    }

    // Brief 0deg settle frame so every 3D hinge interpolates smoothly from flat stationery
    setFoldStep('none');
    onFoldStageChangeRef.current?.(FOLD_LABELS['fold-corners']);

    const t1 = window.setTimeout(() => {
      setFoldStep('fold-corners');
      onFoldStageChangeRef.current?.(FOLD_LABELS['fold-corners']);
    }, 90);

    const t2 = window.setTimeout(() => {
      setFoldStep('fold-half');
      onFoldStageChangeRef.current?.(FOLD_LABELS['fold-half']);
    }, 980);

    const t3 = window.setTimeout(() => {
      setFoldStep('fold-wings');
      onFoldStageChangeRef.current?.(FOLD_LABELS['fold-wings']);
    }, 1860);

    const t4 = window.setTimeout(() => {
      setFoldStep('bank-launch');
      onFoldStageChangeRef.current?.(FOLD_LABELS['bank-launch']);
    }, 2760);

    const t5 = window.setTimeout(() => {
      setFoldStep('fly-away');
      onFoldStageChangeRef.current?.(FOLD_LABELS['fly-away']);
    }, 3360);

    const t6 = window.setTimeout(() => {
      onFlightCompleteRef.current?.();
    }, 4560);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearTimeout(t4);
      window.clearTimeout(t5);
      window.clearTimeout(t6);
    };
  }, [stage]);

  const isSealed = stage === 'sealed';
  const isOpening = stage === 'opening';
  const isOpened = stage === 'opened';
  const isFolding = stage === 'folding';

  const flapOpen = isOpening || isOpened || isFolding;
  const letterVisible =
    isOpened || isFolding || (isOpening && (openPhase === 'pull' || openPhase === 'settle'));
  const envelopeLowered = isOpened || (isOpening && openPhase === 'settle');
  const envelopeDismissed = isFolding;

  const cornersFolded =
    foldStep === 'fold-corners' ||
    foldStep === 'fold-half' ||
    foldStep === 'fold-wings' ||
    foldStep === 'bank-launch' ||
    foldStep === 'fly-away';
  const centerFolded =
    foldStep === 'fold-half' ||
    foldStep === 'fold-wings' ||
    foldStep === 'bank-launch' ||
    foldStep === 'fly-away';
  const wingsSpread =
    foldStep === 'fold-wings' ||
    foldStep === 'bank-launch' ||
    foldStep === 'fly-away';
  const isFlightPose = foldStep === 'bank-launch' || foldStep === 'fly-away';
  const isFlying = foldStep === 'fly-away';

  // Shared parchment content rendered identically in opened + corner flaps + wing halves
  const renderParchmentFace = (faded = false) => (
    <div
      className="relative w-full h-full overflow-hidden rounded-[14px] border border-[#DFCCA3] flex flex-col justify-between"
      style={{
        width: W,
        height: H,
        background:
          'linear-gradient(158deg, #FCF6EA 0%, #F5E9D1 56%, #EAD7B0 100%)',
        padding: compact ? '14px 16px' : '22px 26px',
      }}
    >
      {/* Subtle gold inner frame */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-[9px] rounded-[9px] border border-[#C6A253]/45"
      />
      {/* Warm paper sheen */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-35"
        style={{
          background:
            'radial-gradient(circle at 22% 14%, rgba(255,255,255,0.75) 0%, transparent 55%)',
        }}
      />

      <div className={`relative z-10 flex flex-col ${faded ? 'opacity-85' : 'opacity-100'}`}>
        <div className="flex items-center justify-between gap-2 mb-[6px]">
          <span className="text-[9.5px] sm:text-[10px] uppercase tracking-[0.18em] text-[#8E5B4C] font-bold">
            {LOVE_LETTER.eyebrow}
          </span>
          <span className="text-[10px] text-[#9E7866] font-medium">
            {LOVE_LETTER.date}
          </span>
        </div>

        <div
          className={`font-script text-[#5C1A26] mb-[6px] ${
            compact ? 'text-[21px] leading-[1.15]' : 'text-[27px] leading-[1.15]'
          }`}
        >
          {LOVE_LETTER.salutation}
        </div>

        <div
          className={`text-[#4A342B] space-y-[6px] ${
            compact ? 'text-[10.8px] leading-[1.44]' : 'text-[13.5px] leading-[1.58]'
          }`}
        >
          <p>{LOVE_LETTER.paragraphs[0]}</p>
          <p>{LOVE_LETTER.paragraphs[1]}</p>
          <p>{LOVE_LETTER.paragraphs[2]}</p>
        </div>
      </div>

      <div className="relative z-10 flex items-center justify-between border-t border-[#C8AA6E]/35 pt-[8px] mt-[6px]">
        <div
          className={`font-script text-[#8E1C32] ${
            compact ? 'text-[16px]' : 'text-[21px]'
          }`}
        >
          — {LOVE_LETTER.signature}
        </div>
        <span
          aria-hidden
          className="h-[20px] w-[20px] rounded-full bg-gradient-to-br from-[#A61B29] to-[#6B0F1A] border border-[#F2C777]/70 shadow-sm flex items-center justify-center text-[9px] text-[#FCE7A2]"
        >
          ♥
        </span>
      </div>
    </div>
  );

  const poly = (pts: [number, number][]) =>
    `polygon(${pts.map(([x, y]) => `${x}px ${y}px`).join(', ')})`;

  const mirrorPoly = (pts: [number, number][]) =>
    `polygon(${pts.map(([x, y]) => `${S - x}px ${y}px`).join(', ')})`;

  const renderPaperPanel = (
    pts: [number, number][],
    side: 'left' | 'right',
    options?: { backGradient?: string; backZ?: number }
  ) => {
    const backGrad =
      options?.backGradient ??
      (side === 'left'
        ? 'linear-gradient(145deg, #F3E6C8 0%, #E3CD9E 65%, #D3B984 100%)'
        : 'linear-gradient(215deg, #F8EED6 0%, #E8D5AB 65%, #D7BF8D 100%)');
    const backZ = options?.backZ ?? 0.45;

    return (
      <>
        <div
          className="absolute inset-0 overflow-hidden"
          style={{
            backfaceVisibility: 'hidden',
            transform: 'translateZ(0.3px)',
            clipPath: poly(pts),
          }}
        >
          <div
            className="absolute top-0"
            style={{ left: side === 'left' ? 0 : -S, width: W, height: H }}
          >
            {renderParchmentFace(false)}
          </div>
        </div>
        <div
          className="absolute inset-0"
          style={{
            backfaceVisibility: 'hidden',
            transform: `rotateY(180deg) translateZ(${backZ}px)`,
            clipPath: mirrorPoly(pts),
            background: backGrad,
            boxShadow: 'inset 0 0 0 1px rgba(132, 95, 42, 0.18)',
          }}
        />
      </>
    );
  };

  // Envelope target Y & opacity
  const envTargetY = envelopeDismissed
    ? envLowerDelta + 90
    : envelopeLowered
      ? envLowerDelta
      : 0;
  const envTargetScale = envelopeDismissed ? 0.85 : envelopeLowered ? 0.91 : 1;
  const envTargetOpacity = envelopeDismissed ? 0 : envelopeLowered ? 0.58 : 1;

  const envAnimTarget = {
    y: envTargetY,
    scale: envTargetScale,
    opacity: envTargetOpacity,
  };
  const envTransition = {
    duration: envelopeDismissed ? 0.45 : 0.56,
    ease: [0.22, 1, 0.36, 1] as const,
  };

  // Letter target position inside stage (single continuous motion!)
  const letterPullStartY = sealedEnvTop + 26;
  const letterPeekY = Math.max(8, sealedEnvTop - (compact ? 68 : 96));
  const letterReadTop = compact ? 6 : 10;

  let letterAnimTarget: {
    y: number;
    x: number;
    scale: number;
    opacity: number;
    rotateX: number;
    rotateY: number;
    rotateZ: number;
  };

  if (!letterVisible) {
    letterAnimTarget = {
      x: 0,
      y: letterPullStartY - letterReadTop,
      scale: 0.88,
      opacity: 0,
      rotateX: 0,
      rotateY: 0,
      rotateZ: 0,
    };
  } else if (isOpening && openPhase === 'pull') {
    letterAnimTarget = {
      x: 0,
      y: letterPeekY - letterReadTop,
      scale: 0.93,
      opacity: 1,
      rotateX: 0,
      rotateY: 0,
      rotateZ: 0,
    };
  } else if (!isFolding) {
    letterAnimTarget = {
      x: 0,
      y: 0,
      scale: 1,
      opacity: 1,
      rotateX: 0,
      rotateY: 0,
      rotateZ: 0,
    };
  } else if (foldStep === 'fly-away') {
    letterAnimTarget = {
      x: compact ? 270 : 520,
      y: compact ? -340 : -430,
      scale: 0.14,
      opacity: 0,
      rotateX: 32,
      rotateY: -16,
      rotateZ: compact ? 42 : 50,
    };
  } else if (foldStep === 'bank-launch') {
    letterAnimTarget = {
      x: -12,
      y: 12,
      scale: 0.78,
      opacity: 1,
      rotateX: 40,
      rotateY: -14,
      rotateZ: compact ? 38 : 46,
    };
  } else if (foldStep === 'fold-wings') {
    letterAnimTarget = {
      x: 0,
      y: -4,
      scale: 0.85,
      opacity: 1,
      rotateX: 34,
      rotateY: 0,
      rotateZ: 0,
    };
  } else if (foldStep === 'fold-half') {
    letterAnimTarget = {
      x: 0,
      y: -2,
      scale: 0.91,
      opacity: 1,
      rotateX: 22,
      rotateY: 0,
      rotateZ: 0,
    };
  } else if (foldStep === 'fold-corners') {
    letterAnimTarget = {
      x: 0,
      y: 0,
      scale: 0.96,
      opacity: 1,
      rotateX: 12,
      rotateY: 0,
      rotateZ: 0,
    };
  } else {
    // Brief 0deg settle before first corner crease
    letterAnimTarget = {
      x: 0,
      y: 0,
      scale: 1,
      opacity: 1,
      rotateX: 4,
      rotateY: 0,
      rotateZ: 0,
    };
  }

  return (
    <div
      ref={fitHostRef}
      className="w-full flex justify-center overflow-visible"
      style={{ height: Math.round(stageH * fitScale) }}
    >
      <div
        className="relative flex items-center justify-center select-none overflow-visible shrink-0"
        style={{
          width: stageW,
          height: stageH,
          transform: fitScale < 0.995 ? `scale(${fitScale})` : undefined,
          transformOrigin: 'top center',
          perspective: '1500px',
          perspectiveOrigin: '50% 45%',
        }}
      >
      {/* Viewport-wide glowing stardust trail during fly-away */}
      <AnimatePresence>
        {isFlying && (
          <svg
            aria-hidden
            viewBox="0 0 800 500"
            className="pointer-events-none fixed inset-0 w-full h-full z-40"
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient id="unifiedPlaneTrail" x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#F5D77E" stopOpacity="0" />
                <stop offset="35%" stopColor="#FCE7A2" stopOpacity="0.72" />
                <stop offset="100%" stopColor="#FFF8E1" stopOpacity="0.98" />
              </linearGradient>
            </defs>
            <motion.path
              d="M 380 285 Q 500 230 640 95 T 830 -35"
              fill="none"
              stroke="url(#unifiedPlaneTrail)"
              strokeWidth="4"
              strokeDasharray="8 8"
              strokeLinecap="round"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: [0, 1, 0.2] }}
              transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
            />
          </svg>
        )}
      </AnimatePresence>

      {/* ── LAYER 1 (z-10): Envelope Back Wall & Deep Burgundy Interior ── */}
      <motion.div
        aria-hidden={envelopeDismissed}
        initial={false}
        animate={envAnimTarget}
        transition={envTransition}
        className="pointer-events-none absolute"
        style={{
          left: Math.round((stageW - envW) / 2),
          top: sealedEnvTop,
          width: envW,
          height: envH,
          zIndex: 10,
        }}
      >
        <div
          className="absolute inset-0 rounded-[14px] border-[1.5px] border-[#D9A44E]"
          style={{
            background:
              'linear-gradient(155deg, #470B18 0%, #300710 60%, #1F040A 100%)',
            boxShadow: isSealed
              ? '0 26px 68px rgba(0, 0, 0, 0.62), 0 0 44px rgba(244, 208, 138, 0.16)'
              : '0 20px 50px rgba(0, 0, 0, 0.52)',
          }}
        >
          <div className="absolute inset-x-[12px] top-[6px] h-[2px] rounded-full bg-[#F4D08A]/25" />
        </div>
      </motion.div>

      {/* ── LAYER 2 (z-40 -> z-12 at 380ms): 3D Top Triangular Flap with Champagne-Cream Lining ── */}
      <motion.div
        aria-hidden={envelopeDismissed}
        initial={false}
        animate={envAnimTarget}
        transition={envTransition}
        className="pointer-events-none absolute overflow-visible"
        style={{
          left: Math.round((stageW - envW) / 2),
          top: sealedEnvTop,
          width: envW,
          height: envH,
          zIndex: flapBehind ? 12 : 40,
        }}
      >
        <motion.div
          initial={false}
          animate={{ rotateX: flapOpen ? 180 : 0 }}
          transition={{
            duration: staticMode ? 0 : 0.68,
            delay: isOpening ? 0.12 : 0,
            ease: [0.22, 1, 0.36, 1],
          }}
          style={{
            transformOrigin: 'top center',
            transformStyle: 'preserve-3d',
          }}
          className="pointer-events-none absolute top-0 left-0 right-0 h-[56%]"
        >
          {/* Outer Velvet Face */}
          <div
            className="absolute inset-0"
            style={{ backfaceVisibility: 'hidden' }}
          >
            <svg
              className="w-full h-full drop-shadow-[0_10px_18px_rgba(0,0,0,0.45)]"
              viewBox="0 0 476 168"
              preserveAspectRatio="none"
              fill="none"
            >
              <path
                d="M8 2L238 164L468 2H8Z"
                fill="#7D182C"
                stroke="#D9A44E"
                strokeWidth="2"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          {/* Inner Champagne-Cream Lined Face (Vertically mirrored so tip points UP once rotated 180deg) */}
          <div
            className="absolute inset-0"
            style={{
              transform: 'rotateX(180deg)',
              backfaceVisibility: 'hidden',
            }}
          >
            <svg
              className="w-full h-full"
              viewBox="0 0 476 168"
              preserveAspectRatio="none"
              fill="none"
            >
              <path
                d="M8 166L238 4L468 166H8Z"
                fill="#EFE1C4"
                stroke="#D9A44E"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <path
                d="M40 158L238 22L436 158"
                stroke="#C6A253"
                strokeOpacity="0.45"
                strokeWidth="1.2"
              />
            </svg>
          </div>
        </motion.div>
      </motion.div>

      {/* ── LAYER 3 (z-20 -> z-45): THE ONE ACTUAL LOVE LETTER (Emerges between Layers 1/2 and Layer 4) ── */}
      <motion.div
        initial={false}
        animate={letterAnimTarget}
        transition={{
          duration: isFlying
            ? 1.18
            : isFolding
              ? 0.78
              : isOpening && openPhase === 'pull'
                ? 0.48
                : 0.52,
          ease: isFlying ? [0.16, 1, 0.3, 1] : [0.22, 1, 0.36, 1],
          opacity: { duration: isFlying ? 1.18 : 0.12, ease: 'easeOut' },
        }}
        className={`absolute ${
          letterVisible && !isFolding ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
        style={{
          left: Math.round((stageW - W) / 2),
          top: letterReadTop,
          width: W,
          height: H,
          transformStyle: 'preserve-3d',
          visibility: letterVisible ? 'visible' : 'hidden',
          zIndex: letterInFront ? 45 : 20,
        }}
      >
        {!isFolding ? (
          /* A. FLAT STATIONERY SHEET (Stays clipped inside front pocket during crack/pull, full sheet when settled) */
          <div
            className="absolute inset-0 shadow-[0_24px_65px_rgba(0,0,0,0.62)] rounded-[14px]"
            style={{
              clipPath:
                isOpening && openPhase === 'crack'
                  ? 'inset(0px 0px 180px 0px round 14px)'
                  : isOpening && openPhase === 'pull'
                    ? `inset(0px 0px ${compact ? 86 : 76}px 0px round 14px)`
                    : 'inset(0px 0px 0px 0px round 14px)',
              transition: staticMode
                ? undefined
                : 'clip-path 0.44s cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            {renderParchmentFace(false)}
          </div>
        ) : (
          /* B. SINGLE CONTINUOUS KINEMATIC ORIGAMI HINGE TREE (100% of this letter folds in place) */
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{ transformStyle: 'preserve-3d' }}
          >
            {/* Subtle Center Spine Valley Crease Line */}
            <div
              className="pointer-events-none absolute top-0 bottom-0 w-[3px] z-30"
              style={{
                left: Math.round(S - 1.5),
                transform: 'translateZ(2px)',
                opacity: cornersFolded ? 0.9 : 0.35,
                transition: 'opacity 0.45s ease-out',
                background:
                  'linear-gradient(90deg, rgba(112,77,36,0.22) 0%, rgba(255,252,240,0.72) 50%, rgba(112,77,36,0.28) 100%)',
              }}
            />

            {/* LEFT HALF (Parented at center spine x = S, folding upward toward viewer) */}
            <div
              className="absolute top-0 bottom-0 left-0"
              style={{
                width: S,
                transformOrigin: 'right center',
                transformStyle: 'preserve-3d',
                transform: `rotateY(${centerFolded ? 76 : 0}deg)`,
                transition: 'transform 0.78s cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            >
              {/* 1L. Left Fuselage Keel */}
              {renderPaperPanel([[S, 0], [S, H], [S - K, H]], 'left')}

              {/* 2L-inner. Nose corner sliver resting on Keel wall */}
              <div
                className="absolute inset-0"
                style={{
                  transformOrigin: '100% 0%',
                  transformStyle: 'preserve-3d',
                  transform: `rotate3d(-1, 1, 0, ${cornersFolded ? 174 : 0}deg)`,
                  transition: 'transform 0.76s cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              >
                {renderPaperPanel([[0, 0], [S, 0], [0, Yc]], 'left', { backZ: 1.2 })}
              </div>

              {/* 3L. Left Outer Wing (unfolds outward -68deg from +76deg Keel -> +8deg V-dihedral) */}
              <div
                className="absolute inset-0"
                style={{
                  transformOrigin: '100% 0%',
                  transformStyle: 'preserve-3d',
                  transform: `rotate3d(${-K}, ${H}, 0, ${wingsSpread ? -68 : 0}deg)`,
                  transition: 'transform 0.76s cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              >
                {renderPaperPanel([[S, 0], [S - K, H], [0, H], [0, S]], 'left')}

                {/* 2L-outer. Top-Left folded corner flap resting seamlessly on Wing deck */}
                <div
                  className="absolute inset-0"
                  style={{
                    transformOrigin: '100% 0%',
                    transformStyle: 'preserve-3d',
                    transform: `rotate3d(-1, 1, 0, ${cornersFolded ? 174 : 0}deg)`,
                    transition: 'transform 0.76s cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                >
                  {renderPaperPanel([[0, Yc], [S, 0], [0, S]], 'left', { backZ: 1.2 })}
                </div>
              </div>
            </div>

            {/* RIGHT HALF (Parented at center spine x = 0, folding upward toward viewer) */}
            <div
              className="absolute top-0 bottom-0 right-0"
              style={{
                width: S,
                transformOrigin: 'left center',
                transformStyle: 'preserve-3d',
                transform: `rotateY(${centerFolded ? -76 : 0}deg)`,
                transition: 'transform 0.78s cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            >
              {/* 1R. Right Fuselage Keel */}
              {renderPaperPanel([[0, 0], [K, H], [0, H]], 'right')}

              {/* 2R-inner. Nose corner sliver resting on Keel wall */}
              <div
                className="absolute inset-0"
                style={{
                  transformOrigin: '0% 0%',
                  transformStyle: 'preserve-3d',
                  transform: `rotate3d(-1, -1, 0, ${cornersFolded ? 174 : 0}deg)`,
                  transition: 'transform 0.76s cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              >
                {renderPaperPanel([[0, 0], [S, 0], [S, Yc]], 'right', { backZ: 1.2 })}
              </div>

              {/* 3R. Right Outer Wing (unfolds outward +68deg from -76deg Keel -> -8deg V-dihedral) */}
              <div
                className="absolute inset-0"
                style={{
                  transformOrigin: '0% 0%',
                  transformStyle: 'preserve-3d',
                  transform: `rotate3d(${K}, ${H}, 0, ${wingsSpread ? 68 : 0}deg)`,
                  transition: 'transform 0.76s cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              >
                {renderPaperPanel([[0, 0], [S, S], [S, H], [K, H]], 'right')}

                {/* 2R-outer. Top-Right folded corner flap resting seamlessly on Wing deck */}
                <div
                  className="absolute inset-0"
                  style={{
                    transformOrigin: '0% 0%',
                    transformStyle: 'preserve-3d',
                    transform: `rotate3d(-1, -1, 0, ${cornersFolded ? 174 : 0}deg)`,
                    transition: 'transform 0.76s cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                >
                  {renderPaperPanel([[0, 0], [S, Yc], [S, S]], 'right', { backZ: 1.2 })}
                </div>
              </div>
            </div>

            {/* Subtle Warm Nose Glint on Takeoff */}
            {isFlightPose && (
              <motion.div
                initial={{ opacity: 0, scale: 0.45 }}
                animate={{ opacity: [0, 0.95, 0.7], scale: [0.45, 1.25, 0.95] }}
                transition={{ duration: 0.45, ease: 'easeOut' }}
                className="pointer-events-none absolute -top-2.5 h-6 w-6 rounded-full bg-[#FFE99C] blur-[3px] shadow-[0_0_20px_6px_rgba(244,208,138,0.75)]"
                style={{ left: Math.round(S - 12), transform: 'translateZ(6px)' }}
              />
            )}
          </div>
        )}
      </motion.div>

      {/* ── LAYER 4 (z-30 -> z-15 once settled): Front Burgundy V-Pocket + 4-Sided Gold Border ── */}
      <motion.div
        aria-hidden={envelopeDismissed}
        initial={false}
        animate={envAnimTarget}
        transition={envTransition}
        className="pointer-events-none absolute rounded-[14px] overflow-hidden"
        style={{
          left: Math.round((stageW - envW) / 2),
          top: sealedEnvTop,
          width: envW,
          height: envH,
          zIndex: letterInFront ? 15 : 30,
        }}
      >
        <svg
          className="w-full h-full"
          viewBox="0 0 476 298"
          preserveAspectRatio="none"
          fill="none"
        >
          {/* Left Fold */}
          <path
            d="M0 4L238 168L0 298V4Z"
            fill="#5E1221"
            stroke="#C99B58"
            strokeOpacity="0.42"
            strokeWidth="1.2"
          />
          {/* Right Fold */}
          <path
            d="M476 4L238 168L476 298V4Z"
            fill="#520F1C"
            stroke="#C99B58"
            strokeOpacity="0.42"
            strokeWidth="1.2"
          />
          {/* Bottom Overlapping Fold */}
          <path
            d="M0 298L190 134C216 116 260 116 286 134L476 298H0Z"
            fill="#691425"
            stroke="#C99B58"
            strokeOpacity="0.68"
            strokeWidth="1.5"
          />
        </svg>
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-[14px] border-x-[1.5px] border-b-[1.5px] border-t-0 border-[#D9A44E]"
        />
      </motion.div>

      {/* ── LAYER 5 (z-50): Interactive Wax Seal & Address Label + Crack Burst ── */}
      {(isSealed || (isOpening && openPhase === 'crack')) && (
        <motion.div
          initial={false}
          animate={envAnimTarget}
          transition={envTransition}
          className="pointer-events-none absolute overflow-visible"
          style={{
            left: Math.round((stageW - envW) / 2),
            top: sealedEnvTop,
            width: envW,
            height: envH,
            zIndex: 50,
          }}
        >
          {isSealed && (
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <div className="text-[10px] tracking-[0.22em] uppercase text-[#FFE8B8]/85 font-semibold mb-[16px] -mt-[10px]">
                GỬI RIÊNG ANH
              </div>

              <div className="relative flex items-center justify-center">
                {!staticMode && (
                  <motion.span
                    aria-hidden="true"
                    animate={{ scale: [1, 1.32, 1.42], opacity: [0.65, 0.25, 0] }}
                    transition={{ duration: 1.9, repeat: Infinity, ease: 'easeOut' }}
                    className={`pointer-events-none absolute rounded-full border-2 border-[#F4D08A] ${
                      compact ? 'w-[74px] h-[74px]' : 'w-[94px] h-[94px]'
                    }`}
                  />
                )}
                <motion.button
                  type="button"
                  onClick={!staticMode ? onOpenSeal : undefined}
                  disabled={staticMode}
                  aria-label="Chạm dấu sáp đỏ để mở bức thư"
                  whileHover={staticMode ? undefined : { scale: 1.07 }}
                  whileTap={staticMode ? undefined : { scale: 0.94 }}
                  className={`pointer-events-auto cursor-pointer relative rounded-full border-[2.5px] border-[#F4D08A] flex items-center justify-center transition-shadow disabled:cursor-default ${
                    compact ? 'w-[74px] h-[74px]' : 'w-[94px] h-[94px]'
                  }`}
                  style={{
                    background:
                      'radial-gradient(circle at 35% 32%, #D43B54 0%, #9E1F34 56%, #660F1E 100%)',
                    boxShadow: '0 0 42px rgba(244, 208, 138, 0.5)',
                  }}
                >
                  <div
                    className={`rounded-full border border-[#F4D08A]/80 flex items-center justify-center ${
                      compact ? 'w-[58px] h-[58px]' : 'w-[74px] h-[74px]'
                    }`}
                  >
                    <span
                      className={`font-serif italic font-semibold text-[#FFF2CF] ${
                        compact ? 'text-[16px]' : 'text-[21px]'
                      }`}
                    >
                      {COUPLE_META.sealInitials}
                    </span>
                  </div>
                </motion.button>
              </div>
            </div>
          )}

          {isOpening && openPhase === 'crack' && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <motion.div
                initial={{ scale: 1, opacity: 1, rotate: 0 }}
                animate={{ scale: [1, 1.24, 0.15], opacity: [1, 1, 0], rotate: 24 }}
                transition={{ duration: 0.38, ease: 'easeOut' }}
                className={`rounded-full border-[2.5px] border-[#F4D08A] flex items-center justify-center ${
                  compact ? 'w-[74px] h-[74px]' : 'w-[94px] h-[94px]'
                }`}
                style={{
                  background:
                    'radial-gradient(circle at 35% 32%, #D43B54 0%, #9E1F34 56%, #660F1E 100%)',
                }}
              >
                <span className="font-serif italic font-semibold text-[#FFF2CF]">
                  {COUPLE_META.sealInitials}
                </span>
              </motion.div>

              {WAX_PARTICLES.map((p) => (
                <motion.span
                  key={p.id}
                  initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
                  animate={{ x: p.dx, y: p.dy, scale: 0.1, opacity: 0 }}
                  transition={{ duration: 0.55, ease: 'easeOut' }}
                  className="absolute rounded-full"
                  style={{
                    width: p.size,
                    height: p.size,
                    backgroundColor: p.color,
                    boxShadow: `0 0 8px ${p.color}`,
                  }}
                />
              ))}
            </div>
          )}
        </motion.div>
      )}
      </div>
    </div>
  );
};

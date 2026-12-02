import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { COUPLE_META, LOVE_LETTER } from '../../config/christmasConfig';

export type WaxLetterStage = 'sealed' | 'opening' | 'opened' | 'folding';
export type OrigamiFoldStep =
  | 'none'
  | 'crease'
  | 'fold-corners'
  | 'fold-wings'
  | 'spread-pitch'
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
  crease: 'Vuốt nếp gấp dọc giữa chính lá thư này...',
  'fold-corners': 'Gấp hai góc đầu thư tạo mũi nhọn...',
  'fold-wings': 'Gấp thu hai cánh giấy thành máy bay...',
  'spread-pitch': 'Mở sải cánh & lấy đà phóng tới cây thông...',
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
  const sPct = ((S / H) * 100).toFixed(2);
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

    const tFlap = window.setTimeout(() => setFlapBehind(true), 400);
    const tPull = window.setTimeout(() => setOpenPhase('pull'), 440);
    const tFront = window.setTimeout(() => setLetterInFront(true), 920);
    const tSettle = window.setTimeout(() => setOpenPhase('settle'), 920);

    return () => {
      window.clearTimeout(tFlap);
      window.clearTimeout(tPull);
      window.clearTimeout(tFront);
      window.clearTimeout(tSettle);
    };
  }, [stage]);

  // Drive the in-place 3D origami folding sequence on the SAME opened letter
  useEffect(() => {
    if (stage !== 'folding') {
      setFoldStep('none');
      return;
    }

    setFoldStep('crease');
    onFoldStageChangeRef.current?.(FOLD_LABELS.crease);

    const t1 = window.setTimeout(() => {
      setFoldStep('fold-corners');
      onFoldStageChangeRef.current?.(FOLD_LABELS['fold-corners']);
    }, 550);

    const t2 = window.setTimeout(() => {
      setFoldStep('fold-wings');
      onFoldStageChangeRef.current?.(FOLD_LABELS['fold-wings']);
    }, 1480);

    const t3 = window.setTimeout(() => {
      setFoldStep('spread-pitch');
      onFoldStageChangeRef.current?.(FOLD_LABELS['spread-pitch']);
    }, 2350);

    const t4 = window.setTimeout(() => {
      setFoldStep('fly-away');
      onFoldStageChangeRef.current?.(FOLD_LABELS['fly-away']);
    }, 2900);

    const t5 = window.setTimeout(() => {
      onFlightCompleteRef.current?.();
    }, 4120);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearTimeout(t4);
      window.clearTimeout(t5);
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
    foldStep === 'fold-wings' ||
    foldStep === 'spread-pitch' ||
    foldStep === 'fly-away';
  const wingsFolded =
    foldStep === 'fold-wings' ||
    foldStep === 'spread-pitch' ||
    foldStep === 'fly-away';
  const isFlightPose = foldStep === 'spread-pitch' || foldStep === 'fly-away';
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

  // Diagonal folded corner inset patch shown on fuselage wings when folded into dart
  const renderFoldedNoseCreaseHighlight = () => (
    <div
      aria-hidden
      className="pointer-events-none absolute top-0 left-0 right-0"
      style={{ height: S }}
    >
      <svg
        width={W}
        height={S}
        viewBox={`0 0 ${W} ${S}`}
        className="w-full h-full"
        fill="none"
      >
        <polygon
          points={`${S},0 ${S},${S} 0,${S}`}
          fill="url(#wingBackL)"
          fillOpacity="0.92"
        />
        <polygon
          points={`${S},0 ${W},${S} ${S},${S}`}
          fill="url(#wingBackR)"
          fillOpacity="0.92"
        />
        <line
          x1={S}
          y1={0}
          x2={S}
          y2={S}
          stroke="#B58E49"
          strokeOpacity="0.55"
          strokeWidth="1.5"
        />
        <line
          x1={S}
          y1={0}
          x2={0}
          y2={S}
          stroke="#C8A25B"
          strokeOpacity="0.45"
          strokeWidth="1.2"
        />
        <line
          x1={S}
          y1={0}
          x2={W}
          y2={S}
          stroke="#C8A25B"
          strokeOpacity="0.45"
          strokeWidth="1.2"
        />
        <defs>
          <linearGradient id="wingBackL" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#EFE0BE" />
            <stop offset="100%" stopColor="#DFCA9C" />
          </linearGradient>
          <linearGradient id="wingBackR" x1="1" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F5E9CE" />
            <stop offset="100%" stopColor="#E4D1A5" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );

  // Envelope target Y & opacity
  const envTargetY = envelopeDismissed
    ? envLowerDelta + 90
    : envelopeLowered
      ? envLowerDelta
      : 0;
  const envTargetScale = envelopeDismissed ? 0.85 : envelopeLowered ? 0.91 : 1;
  const envTargetOpacity = envelopeDismissed ? 0 : envelopeLowered ? 0.58 : 1;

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
    rotateZ: number;
  };

  if (!letterVisible) {
    letterAnimTarget = {
      x: 0,
      y: letterPullStartY - letterReadTop,
      scale: 0.88,
      opacity: 0,
      rotateX: 0,
      rotateZ: 0,
    };
  } else if (isOpening && openPhase === 'pull') {
    letterAnimTarget = {
      x: 0,
      y: letterPeekY - letterReadTop,
      scale: 0.93,
      opacity: 1,
      rotateX: 0,
      rotateZ: 0,
    };
  } else if (!isFolding) {
    letterAnimTarget = {
      x: 0,
      y: 0,
      scale: 1,
      opacity: 1,
      rotateX: 0,
      rotateZ: 0,
    };
  } else if (foldStep === 'fly-away') {
    letterAnimTarget = {
      x: compact ? 240 : 480,
      y: compact ? -340 : -430,
      scale: 0.16,
      opacity: 0,
      rotateX: 34,
      rotateZ: 24,
    };
  } else if (foldStep === 'spread-pitch') {
    letterAnimTarget = {
      x: -16,
      y: 8,
      scale: 0.78,
      opacity: 1,
      rotateX: 48,
      rotateZ: -28,
    };
  } else if (foldStep === 'fold-wings') {
    letterAnimTarget = {
      x: 0,
      y: -6,
      scale: 0.89,
      opacity: 1,
      rotateX: 24,
      rotateZ: 0,
    };
  } else if (foldStep === 'fold-corners') {
    letterAnimTarget = {
      x: 0,
      y: -2,
      scale: 0.95,
      opacity: 1,
      rotateX: 14,
      rotateZ: 0,
    };
  } else {
    // crease
    letterAnimTarget = {
      x: 0,
      y: 0,
      scale: 0.97,
      opacity: 1,
      rotateX: 10,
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

      {/* ── PHYSICAL BURGUNDY ENVELOPE CRADLE (Layers 1, 2, 4, 5) ── */}
      <motion.div
        aria-hidden={envelopeDismissed}
        initial={false}
        animate={{
          y: envTargetY,
          scale: envTargetScale,
          opacity: envTargetOpacity,
        }}
        transition={{
          duration: envelopeDismissed ? 0.45 : 0.56,
          ease: [0.22, 1, 0.36, 1],
        }}
        onClick={isSealed && !staticMode ? onOpenSeal : undefined}
        className={`absolute overflow-visible ${
          isSealed && !staticMode ? 'cursor-pointer group' : 'pointer-events-none'
        }`}
        style={{
          left: Math.round((stageW - envW) / 2),
          top: sealedEnvTop,
          width: envW,
          height: envH,
          transformStyle: 'preserve-3d',
          zIndex: 10,
        }}
      >
        {/* Layer 1 (z-10): Envelope Back Wall + Deep Burgundy Interior */}
        <div
          className="absolute inset-0 rounded-[20px] border-[1.5px] border-[#D9A44E] transition-transform duration-300 group-hover:scale-[1.012]"
          style={{
            background:
              'linear-gradient(155deg, #470B18 0%, #300710 60%, #1F040A 100%)',
            boxShadow: isSealed
              ? '0 26px 68px rgba(0, 0, 0, 0.62), 0 0 44px rgba(244, 208, 138, 0.16)'
              : '0 20px 50px rgba(0, 0, 0, 0.52)',
            zIndex: 10,
          }}
        >
          {/* Subtle gold inner top pocket rim */}
          <div className="absolute inset-x-[12px] top-[6px] h-[2px] rounded-full bg-[#F4D08A]/25" />
        </div>

        {/* Layer 2 (z-40 -> drops to z-10 at 400ms): 3D Top Triangular Flap with Real Cream Inner Lining */}
        <motion.div
          initial={false}
          animate={{ rotateX: flapOpen ? 176 : 0 }}
          transition={{
            duration: staticMode ? 0 : 0.68,
            delay: isOpening ? 0.12 : 0,
            ease: [0.22, 1, 0.36, 1],
          }}
          style={{
            transformOrigin: 'top center',
            transformStyle: 'preserve-3d',
            zIndex: flapBehind ? 10 : 40,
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
                d="M2 2L238 164L474 2H2Z"
                fill="#7D182C"
                stroke="#D9A44E"
                strokeWidth="2"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          {/* Inner Champagne-Cream Lined Face (Visible once flap flips past 90deg!) */}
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
                d="M2 2L238 164L474 2H2Z"
                fill="#EFE1C4"
                stroke="#D9A44E"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <path
                d="M34 10L238 144L442 10"
                stroke="#C6A253"
                strokeOpacity="0.45"
                strokeWidth="1.2"
              />
            </svg>
          </div>
        </motion.div>

        {/* Layer 4 (z-30): Front Burgundy V-Pocket (Masks rising letter naturally!) */}
        <div
          className="pointer-events-none absolute inset-0 rounded-[20px] overflow-hidden"
          style={{ zIndex: 30 }}
        >
          <svg
            className="w-full h-full"
            viewBox="0 0 476 298"
            preserveAspectRatio="none"
            fill="none"
          >
            {/* Left Fold */}
            <path d="M0 10L238 168L0 298V10Z" fill="#5E1221" />
            {/* Right Fold */}
            <path d="M476 10L238 168L476 298V10Z" fill="#520F1C" />
            {/* Bottom Overlapping Fold */}
            <path
              d="M0 298L190 134C216 116 260 116 286 134L476 298H0Z"
              fill="#691425"
              stroke="#C99B58"
              strokeOpacity="0.65"
              strokeWidth="1.5"
            />
          </svg>
        </div>

        {/* Layer 5 (z-50): Interactive Wax Seal & Address Label (Disappears permanently on click!) */}
        {isSealed && (
          <div
            className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center"
            style={{ zIndex: 50 }}
          >
            <div className="text-[10px] tracking-[0.22em] uppercase text-[#FFE8B8]/85 font-semibold mb-[14px] -mt-[14px]">
              GỬI RIÊNG ANH NGƯỜI YÊU
            </div>

            <motion.div
              whileHover={staticMode ? undefined : { scale: 1.07 }}
              whileTap={staticMode ? undefined : { scale: 0.95 }}
              className={`rounded-full border-[2.5px] border-[#F4D08A] flex items-center justify-center transition-shadow ${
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
            </motion.div>

            <div className="mt-[12px] text-[11px] text-[#FAD4DC] font-medium">
              (Chạm dấu sáp đỏ để tự tay rút lá thư ra)
            </div>
          </div>
        )}

        {/* Cracking Wax Seal Pop + Gold Burst Particles during Opening */}
        {isOpening && openPhase === 'crack' && (
          <div
            className="pointer-events-none absolute inset-0 flex items-center justify-center"
            style={{ zIndex: 50 }}
          >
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

      {/* ── LAYER 3: THE ONE ACTUAL LOVE LETTER (Never unmounted: sealed -> opening -> opened -> folding!) ── */}
      <motion.div
        initial={false}
        animate={letterAnimTarget}
        transition={{
          duration: isFlying
            ? 1.18
            : isFolding
              ? 0.72
              : isOpening && openPhase === 'pull'
                ? 0.46
                : 0.52,
          ease: isFlying ? [0.16, 1, 0.3, 1] : [0.22, 1, 0.36, 1],
        }}
        className={`absolute ${
          letterVisible ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
        style={{
          left: Math.round((stageW - W) / 2),
          top: letterReadTop,
          width: W,
          height: H,
          transformStyle: 'preserve-3d',
          zIndex: letterInFront ? 45 : 20,
        }}
      >
        {/* A. FLAT / CORNER-FOLDING LETTER (Visible before wings fold outward) */}
        <motion.div
          initial={false}
          animate={{ opacity: wingsFolded ? 0 : 1 }}
          transition={{ duration: 0.14 }}
          className="absolute inset-0"
          style={{
            transformStyle: 'preserve-3d',
            pointerEvents: wingsFolded ? 'none' : 'auto',
          }}
        >
          {/* Main Letter Sheet (Clips inside envelope pocket while emerging, then clips 45deg corners when folding) */}
          <div
            className="absolute inset-0 shadow-[0_24px_65px_rgba(0,0,0,0.62)] rounded-[14px]"
            style={{
              clipPath: cornersFolded
                ? `polygon(50% 0%, 100% ${sPct}%, 100% 100%, 0% 100%, 0% ${sPct}%)`
                : isOpening && openPhase === 'crack'
                  ? 'polygon(50% 0%, 100% 0%, 100% 56%, 0% 56%, 0% 0%)'
                  : isOpening && openPhase === 'pull'
                    ? 'polygon(50% 0%, 100% 0%, 100% 80%, 0% 80%, 0% 0%)'
                    : 'polygon(50% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 0%)',
              transition: staticMode
                ? undefined
                : 'clip-path 0.44s cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            {renderParchmentFace(false)}

            {/* Center Valley Crease Shading */}
            <motion.div
              aria-hidden
              initial={false}
              animate={{ opacity: isFolding ? 0.95 : 0 }}
              transition={{ duration: 0.35 }}
              className="pointer-events-none absolute top-0 bottom-0 w-[4px] z-20"
              style={{
                left: Math.round(W / 2 - 2),
                background:
                  'linear-gradient(90deg, rgba(112,77,36,0.28) 0%, rgba(255,252,240,0.75) 50%, rgba(112,77,36,0.34) 100%)',
              }}
            />
          </div>

          {/* Top-Left 45deg Corner Flap (Actually carries the top-left corner of THIS letter!) */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{
              transformOrigin: `${S}px 0px`,
              transformStyle: 'preserve-3d',
              transform: cornersFolded
                ? 'rotate3d(-1, 1, 0, 178deg)'
                : 'rotate3d(-1, 1, 0, 0deg)',
              transition: 'transform 0.78s cubic-bezier(0.22, 1, 0.36, 1)',
              opacity: isFolding && !wingsFolded ? 1 : 0,
            }}
          >
            {/* Front corner of written letter */}
            <div
              className="absolute inset-0"
              style={{
                backfaceVisibility: 'hidden',
                transform: 'translateZ(0.6px)',
                clipPath: `polygon(0% 0%, 50% 0%, 0% ${sPct}%)`,
              }}
            >
              {renderParchmentFace(false)}
            </div>
            {/* Shaded parchment back visible once folded inward */}
            <div
              className="absolute inset-0"
              style={{
                transform: 'translateZ(-0.6px)',
                clipPath: `polygon(0% 0%, 50% 0%, 0% ${sPct}%)`,
                background:
                  'linear-gradient(135deg, #F4E7CA 0%, #E4D0A4 65%, #D3BA87 100%)',
                boxShadow: 'inset -6px 6px 18px rgba(82, 54, 22, 0.25)',
              }}
            />
          </div>

          {/* Top-Right 45deg Corner Flap (Actually carries the top-right corner of THIS letter!) */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{
              transformOrigin: `${S}px 0px`,
              transformStyle: 'preserve-3d',
              transform: cornersFolded
                ? 'rotate3d(-1, -1, 0, 178deg)'
                : 'rotate3d(-1, -1, 0, 0deg)',
              transition: 'transform 0.78s cubic-bezier(0.22, 1, 0.36, 1)',
              opacity: isFolding && !wingsFolded ? 1 : 0,
            }}
          >
            {/* Front corner of written letter */}
            <div
              className="absolute inset-0"
              style={{
                backfaceVisibility: 'hidden',
                transform: 'translateZ(0.6px)',
                clipPath: `polygon(50% 0%, 100% 0%, 100% ${sPct}%)`,
              }}
            >
              {renderParchmentFace(false)}
            </div>
            {/* Shaded parchment back visible once folded inward */}
            <div
              className="absolute inset-0"
              style={{
                transform: 'translateZ(-0.6px)',
                clipPath: `polygon(50% 0%, 100% 0%, 100% ${sPct}%)`,
                background:
                  'linear-gradient(225deg, #FAF0D8 0%, #E8D5AB 65%, #D7BF8D 100%)',
                boxShadow: 'inset 6px 6px 18px rgba(82, 54, 22, 0.22)',
              }}
            />
          </div>
        </motion.div>

        {/* B. 3D DART AIRPLANE FUSELAGE + SPLAYED WINGS (Seamless morph of THAT EXACT LETTER!) */}
        <motion.div
          aria-hidden
          initial={false}
          animate={{ opacity: wingsFolded ? 1 : 0 }}
          transition={{ duration: 0.14 }}
          className="pointer-events-none absolute inset-0"
          style={{ transformStyle: 'preserve-3d' }}
        >
          {/* Left Center Spine Keel Half */}
          <motion.div
            initial={false}
            animate={{ rotateY: wingsFolded ? 62 : 0 }}
            transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
            style={{
              transformOrigin: 'right center',
              transformStyle: 'preserve-3d',
            }}
            className="absolute top-0 bottom-0 left-0 w-1/2"
          >
            {/* Inner Fuselage Wall showing actual written letter text */}
            <div
              className="absolute inset-0 overflow-hidden"
              style={{
                clipPath: 'polygon(100% 0%, 100% 100%, 52% 100%)',
                boxShadow: 'inset -6px 0 18px rgba(72,46,18,0.32)',
              }}
            >
              <div className="absolute top-0 left-0" style={{ width: W, height: H }}>
                {renderParchmentFace(true)}
                {renderFoldedNoseCreaseHighlight()}
              </div>
            </div>

            {/* Left Swept Outer Wing hinged cleanly along exact diagonal crease (100%,0% -> 52%,100%) */}
            <div
              style={{
                transformOrigin: '100% 0%',
                transformStyle: 'preserve-3d',
                transform: isFlightPose
                  ? `rotate3d(${(-0.48 * S).toFixed(2)}, ${H}, 0, -108deg)`
                  : wingsFolded
                    ? `rotate3d(${(-0.48 * S).toFixed(2)}, ${H}, 0, -94deg)`
                    : `rotate3d(${(-0.48 * S).toFixed(2)}, ${H}, 0, 0deg)`,
                transition: 'transform 0.72s cubic-bezier(0.22, 1, 0.36, 1)',
              }}
              className="absolute inset-0"
            >
              <div
                className="absolute inset-0 overflow-hidden"
                style={{
                  clipPath: `polygon(100% 0%, 52% 100%, 4% 88%, 0% ${sPct}%)`,
                  boxShadow: '-8px 14px 24px rgba(32,18,6,0.34)',
                }}
              >
                <div className="absolute top-0 left-0" style={{ width: W, height: H }}>
                  {renderParchmentFace(false)}
                  {renderFoldedNoseCreaseHighlight()}
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right Center Spine Keel Half */}
          <motion.div
            initial={false}
            animate={{ rotateY: wingsFolded ? -62 : 0 }}
            transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
            style={{
              transformOrigin: 'left center',
              transformStyle: 'preserve-3d',
            }}
            className="absolute top-0 bottom-0 right-0 w-1/2"
          >
            {/* Inner Fuselage Wall showing actual written letter text */}
            <div
              className="absolute inset-0 overflow-hidden"
              style={{
                clipPath: 'polygon(0% 0%, 48% 100%, 0% 100%)',
                boxShadow: 'inset 6px 0 18px rgba(72,46,18,0.28)',
              }}
            >
              <div
                className="absolute top-0"
                style={{ left: -S, width: W, height: H }}
              >
                {renderParchmentFace(true)}
                {renderFoldedNoseCreaseHighlight()}
              </div>
            </div>

            {/* Right Swept Outer Wing hinged cleanly along exact diagonal crease (0%,0% -> 48%,100%) */}
            <div
              style={{
                transformOrigin: '0% 0%',
                transformStyle: 'preserve-3d',
                transform: isFlightPose
                  ? `rotate3d(${(0.48 * S).toFixed(2)}, ${H}, 0, 108deg)`
                  : wingsFolded
                    ? `rotate3d(${(0.48 * S).toFixed(2)}, ${H}, 0, 94deg)`
                    : `rotate3d(${(0.48 * S).toFixed(2)}, ${H}, 0, 0deg)`,
                transition: 'transform 0.72s cubic-bezier(0.22, 1, 0.36, 1)',
              }}
              className="absolute inset-0"
            >
              <div
                className="absolute inset-0 overflow-hidden"
                style={{
                  clipPath: `polygon(0% 0%, 100% ${sPct}%, 96% 88%, 48% 100%)`,
                  boxShadow: '8px 14px 24px rgba(32,18,6,0.3)',
                }}
              >
                <div
                  className="absolute top-0"
                  style={{ left: -S, width: W, height: H }}
                >
                  {renderParchmentFace(false)}
                  {renderFoldedNoseCreaseHighlight()}
                </div>
              </div>
            </div>
          </motion.div>

          {/* Golden Stardust Nose Cone Sparkle on Takeoff */}
          {isFlightPose && (
            <motion.div
              initial={{ opacity: 0, scale: 0.4 }}
              animate={{ opacity: [0, 1, 0.75], scale: [0.4, 1.4, 1] }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
              className="pointer-events-none absolute -top-3 h-8 w-8 rounded-full bg-[#FFE99C] blur-[3px] shadow-[0_0_26px_9px_rgba(245,196,108,0.88)]"
              style={{ left: Math.round(W / 2 - 16) }}
            />
          )}
        </motion.div>
      </motion.div>
      </div>
    </div>
  );
};

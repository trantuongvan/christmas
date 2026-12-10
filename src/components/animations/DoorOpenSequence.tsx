import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BrassSecurityChain,
  CabinDoorFrame,
  CabinDoorLeaf,
} from './CabinDoorVisual';

export type DoorStage = 'expanding' | 'unchaining' | 'swinging' | 'waiting' | 'entering';

interface DoorOpenSequenceProps {
  isMobile?: boolean;
  staticMode?: boolean;
  showDeviceChrome?: boolean;
  hasPreviewBar?: boolean;
  onEnterHouse?: () => void;
}

const STAGE_CAPTIONS: Record<DoorStage, string> = {
  expanding: 'Đang bước lại gần cửa gỗ...',
  unchaining: 'Tháo chốt xích & vặn tay nắm...',
  swinging: 'Cánh cửa từ từ hé mở...',
  waiting: 'Em đang đợi ở ngưỡng cửa',
  entering: 'Đang bước vào nhà...',
};

export const DoorOpenSequence: React.FC<DoorOpenSequenceProps> = ({
  isMobile = false,
  staticMode = false,
  showDeviceChrome = false,
  hasPreviewBar = false,
  onEnterHouse,
}) => {
  const [stage, setStage] = useState<DoorStage>(staticMode ? 'waiting' : 'expanding');
  const onEnterRef = useRef(onEnterHouse);
  onEnterRef.current = onEnterHouse;
  const enterTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (enterTimerRef.current !== null) {
        window.clearTimeout(enterTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (staticMode) {
      setStage('waiting');
      return;
    }

    setStage('expanding');
    const t1 = window.setTimeout(() => setStage('unchaining'), 850);
    const t2 = window.setTimeout(() => setStage('swinging'), 1700);
    const t3 = window.setTimeout(() => setStage('waiting'), 3450);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [staticMode]);

  const handleEnterClick = () => {
    if (staticMode || stage === 'entering') return;
    setStage('entering');
    if (enterTimerRef.current !== null) {
      window.clearTimeout(enterTimerRef.current);
    }
    enterTimerRef.current = window.setTimeout(() => {
      onEnterRef.current?.();
    }, 620);
  };

  const isUnchained = stage === 'unchaining' || stage === 'swinging' || stage === 'waiting' || stage === 'entering';
  const isDoorSwung = stage === 'swinging' || stage === 'waiting' || stage === 'entering';
  const isWaitingOrEntering = stage === 'waiting' || stage === 'entering';

  const containerSizeClass = staticMode
    ? 'flex-1 min-h-0 py-2 overflow-hidden'
    : showDeviceChrome
      ? 'flex-1 min-h-0 py-2 overflow-y-auto overflow-x-hidden'
      : `flex-1 min-h-0 pt-2 ${hasPreviewBar ? 'pb-[84px]' : 'pb-6'} overflow-y-auto overflow-x-hidden`;

  const doorFrameSizeClass = staticMode
    ? isMobile
      ? 'w-[244px] h-[332px]'
      : 'w-[306px] h-[412px]'
    : isMobile
      ? 'w-[clamp(200px,56vw,252px)] h-[clamp(270px,45dvh,342px)]'
      : 'w-[clamp(230px,28vw,306px)] h-[clamp(305px,49dvh,412px)]';

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{
        opacity: 1,
        scale: stage === 'entering' ? 1.16 : 1,
      }}
      transition={{ duration: stage === 'entering' ? 0.62 : 0.45, ease: [0.22, 1, 0.36, 1] }}
      className={`relative z-20 w-full flex flex-col items-center justify-center px-4 ${containerSizeClass} select-none`}
    >
      {/* Volumetric cabin floor amber wash that expands smoothly with the door */}
      <motion.div
        aria-hidden
        initial={{ opacity: 0, scale: 0.65 }}
        animate={{
          opacity: isDoorSwung ? (stage === 'entering' ? 0.95 : 0.72) : isUnchained ? 0.24 : 0,
          scale: isDoorSwung ? 1.15 : 0.75,
        }}
        transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 68% 58% at 50% 48%, rgba(245, 196, 108, 0.30) 0%, rgba(217, 119, 6, 0.14) 45%, rgba(8, 12, 22, 0) 78%)',
        }}
      />

      {/* Top narrative status pill */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative z-30 mb-3 sm:mb-4 inline-flex items-center gap-2 rounded-full border border-[#E5C158]/35 bg-[#0E131D]/85 backdrop-blur-md px-3.5 py-1.5 shadow-[0_10px_28px_rgba(0,0,0,0.45)] max-w-full"
      >
        <span
          className={`h-2 w-2 rounded-full shrink-0 transition-colors duration-500 ${
            isWaitingOrEntering ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]' : 'bg-[#F0CF70] animate-pulse'
          }`}
        />
        <span className="text-[11px] sm:text-xs font-medium tracking-wide text-[#F6E8C6] text-center">
          {STAGE_CAPTIONS[stage]}
        </span>
      </motion.div>

      {/* Main Architectural Cabin Doorway Stage */}
      <motion.div
        initial={{ scale: staticMode ? 1 : 0.68, y: staticMode ? 0 : 28, opacity: staticMode ? 1 : 0.65 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        transition={{ duration: staticMode ? 0 : 0.85, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-20 flex flex-col items-center"
      >
        <CabinDoorFrame className={doorFrameSizeClass}>
          {/* 1. FULL-BLEED COZY CABIN REVEAL LAYER */}
          <div
            className="absolute inset-0 flex flex-col items-center justify-end overflow-hidden"
            style={{
              background:
                'radial-gradient(circle at 50% 42%, #FCE8B8 0%, #E79B46 36%, #7C3D18 74%, #2B1307 100%)',
            }}
          >
            <motion.img
              src="/assets/chibi-door-open.png"
              alt="Cô nàng tomboy mở rộng cửa mời bạn vào nhà"
              initial={{ opacity: 0.25, scale: 1.08 }}
              animate={{
                opacity: isDoorSwung ? 1 : 0.25,
                scale: isDoorSwung ? 1 : 1.08,
              }}
              transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0 w-full h-full object-cover object-center block"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1A0B05]/85 via-transparent to-[#1A0B05]/25"
            />

            {isDoorSwung && (
              <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
                {[0, 1, 2, 3, 4, 5].map((idx) => (
                  <motion.span
                    key={idx}
                    initial={{ opacity: 0, y: 90, x: (idx - 2.5) * 32 }}
                    animate={{
                      opacity: [0, 0.9, 0],
                      y: [-10, -140],
                      x: (idx - 2.5) * 36 + (idx % 2 === 0 ? 12 : -12),
                    }}
                    transition={{
                      duration: 2.6 + (idx % 3) * 0.6,
                      repeat: Infinity,
                      delay: idx * 0.35,
                      ease: 'easeOut',
                    }}
                    className="absolute bottom-14 left-1/2 h-1.5 w-1.5 rounded-full bg-[#FFF2BE] shadow-[0_0_10px_#F59E0B]"
                  />
                ))}
              </div>
            )}
          </div>

          {/* Speech bubble floating cleanly at z-40 */}
          <AnimatePresence>
            {isWaitingOrEntering && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.92 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="pointer-events-none absolute bottom-3 left-3 right-3 z-40 rounded-2xl border border-[#F2D583]/65 bg-[#1B110B]/92 backdrop-blur-md px-3 py-1.5 sm:px-3.5 sm:py-2 text-center shadow-[0_12px_30px_rgba(0,0,0,0.65)]"
              >
                <p className="text-[11px] sm:text-xs font-medium text-[#FFF3D6] leading-snug">
                  &ldquo;Đạt hết rồi đó! Vào nhà đi anh kẻo ngoài kia tuyết lạnh~&rdquo;
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* 2. GROWING LIGHT SLIVER ALONG LEFT OPENING DOOR EDGE */}
          <motion.div
            aria-hidden
            initial={{ opacity: 0, width: 0 }}
            animate={{
              opacity: isDoorSwung ? 0 : isUnchained ? 0.95 : 0,
              width: isUnchained ? '14px' : '0px',
            }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            className="pointer-events-none absolute top-0 bottom-0 left-0 z-10"
            style={{
              background:
                'linear-gradient(270deg, rgba(255,235,167,0) 0%, rgba(255,222,122,0.92) 65%, #FFF8DB 100%)',
              boxShadow: '8px 0 28px 6px rgba(245, 185, 66, 0.65)',
            }}
          />

          {/* 3. PHYSICAL 3D DARK-OAK ARCHED DOOR LEAF (Right-hinged, stays visible as the one door) */}
          <motion.div
            initial={{ rotateY: staticMode ? -82 : -3 }}
            animate={{
              rotateY: isDoorSwung ? -82 : isUnchained ? -9 : -3,
            }}
            transition={{
              duration: isDoorSwung ? 1.55 : 0.65,
              ease: isDoorSwung ? [0.22, 1, 0.36, 1] : [0.34, 1.56, 0.64, 1],
            }}
            style={{
              transformOrigin: 'right center',
              transformStyle: 'preserve-3d',
              backfaceVisibility: 'visible',
            }}
            className="pointer-events-none absolute inset-0 z-20"
          >
            <CabinDoorLeaf
              compact={isMobile}
              showChainTrack
              showHandle
              handlePressed={stage === 'unchaining'}
            />
          </motion.div>

          {/* 4. SINGLE FOREGROUND CONNECTED BRASS SECURITY CHAIN */}
          <BrassSecurityChain
            isUnchained={isUnchained}
            isHidden={isDoorSwung}
            staticMode={staticMode}
          />
        </CabinDoorFrame>

        {/* Diagonal Golden Light Floor Projection outside threshold */}
        <motion.div
          aria-hidden
          initial={{ opacity: 0, scaleX: 0.35 }}
          animate={{
            opacity: isDoorSwung ? 0.62 : 0,
            scaleX: isDoorSwung ? 1 : 0.35,
          }}
          transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none -mt-1 h-9 sm:h-11 w-[clamp(180px,48vw,280px)]"
          style={{
            clipPath: 'polygon(14% 0%, 86% 0%, 100% 100%, 0% 100%)',
            background:
              'linear-gradient(180deg, rgba(249,212,126,0.52) 0%, rgba(245,178,66,0.16) 55%, rgba(11,17,30,0) 100%)',
          }}
        />

        {/* EXPLICIT HOLD & WAIT CTA */}
        <div className="mt-2 min-h-[54px] flex items-center justify-center">
          <AnimatePresence>
            {isWaitingOrEntering && (
              <motion.button
                type="button"
                onClick={handleEnterClick}
                disabled={stage === 'entering'}
                initial={{ opacity: 0, y: 14, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                whileHover={{ scale: 1.03, y: -2 }}
                whileTap={{ scale: 0.97 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="btn-gold-primary group relative inline-flex items-center gap-2.5 rounded-full px-6 sm:px-7 py-3 sm:py-3.5 text-sm sm:text-base font-semibold cursor-pointer"
              >
                <span>Bước qua ngưỡng cửa</span>
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                  className="w-4 h-4 sm:w-5 sm:h-5 transition-transform duration-300 group-hover:translate-x-1"
                >
                  <path
                    d="M5 12H19M13 6L19 12L13 18"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </motion.div>
  );
};

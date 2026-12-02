import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export type DoorStage = 'expanding' | 'unchaining' | 'swinging' | 'waiting' | 'entering';

interface DoorOpenSequenceProps {
  isMobile?: boolean;
  staticMode?: boolean;
  showDeviceChrome?: boolean;
  hasPreviewBar?: boolean;
  onEnterHouse?: () => void;
}

const STAGE_CAPTIONS: Record<DoorStage, string> = {
  expanding: 'Đang bước lại gần cánh cửa gỗ thông...',
  unchaining: 'Lạch cạch... tháo chốt xích đồng và vặn tay nắm...',
  swinging: 'Cánh cửa từ từ hé mở, hơi ấm lò sưởi ùa ra...',
  waiting: 'Chủ nhà đang đợi ở ngưỡng cửa — chạm để bước vào',
  entering: 'Đang bước qua ngưỡng cửa ấm áp...',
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

  const doorHeightClass = staticMode
    ? isMobile
      ? 'h-[358px]'
      : 'h-[420px]'
    : isMobile
      ? 'h-[clamp(220px,42dvh,335px)]'
      : 'h-[clamp(245px,44dvh,400px)]';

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
        className={`relative z-20 w-full flex flex-col items-center ${
          isMobile ? 'max-w-[min(88vw,324px)]' : 'max-w-[min(90vw,430px)]'
        }`}
      >
        {/* Outer Heavy Timber Cabin Door Frame */}
        <div
          className={`relative w-full rounded-[28px] p-2.5 sm:p-3.5 border border-[#7E5B3A]/60 shadow-[0_32px_90px_rgba(0,0,0,0.85)] ${doorHeightClass}`}
          style={{
            background: 'linear-gradient(145deg, #3C2415 0%, #24140B 55%, #160B06 100%)',
          }}
        >
          {/* Warm porch lantern hanging above center of doorframe */}
          <div className="pointer-events-none absolute -top-3 left-1/2 -translate-x-1/2 z-40 flex flex-col items-center">
            <div className="h-2.5 w-10 rounded-full bg-[#3A281A] border border-[#E5C158]/40" />
            <div className="h-3.5 w-7 -mt-0.5 rounded-b-lg bg-[#FCE7A2] shadow-[0_0_24px_6px_rgba(245,196,108,0.65)]" />
          </div>

          {/* Inner Recessed Portal with True 3D Perspective */}
          <div
            className="relative w-full h-full rounded-[20px] overflow-hidden border border-[#E5C158]/25 bg-[#120A05]"
            style={{ perspective: '1350px', perspectiveOrigin: '50% 50%' }}
          >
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
                className="absolute inset-0 w-full h-full object-cover object-top block"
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
                      initial={{ opacity: 0, y: 90, x: (idx - 2.5) * 38 }}
                      animate={{
                        opacity: [0, 0.9, 0],
                        y: [-10, -140],
                        x: (idx - 2.5) * 44 + (idx % 2 === 0 ? 14 : -14),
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
                  <p className="text-[11px] sm:text-sm font-medium text-[#FFF3D6] leading-snug">
                    &ldquo;Đạt hết rồi đó! Vào nhà đi anh kẻo ngoài kia tuyết lạnh~&rdquo;
                  </p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* 2. GROWING LIGHT SLIVER ALONG RIGHT DOOR EDGE */}
            <motion.div
              aria-hidden
              initial={{ opacity: 0, width: 0 }}
              animate={{
                opacity: isDoorSwung ? 0 : isUnchained ? 0.95 : 0,
                width: isUnchained ? '14px' : '0px',
              }}
              transition={{ duration: 0.45, ease: 'easeOut' }}
              className="pointer-events-none absolute top-0 bottom-0 right-0 z-10"
              style={{
                background:
                  'linear-gradient(90deg, rgba(255,235,167,0) 0%, rgba(255,222,122,0.92) 65%, #FFF8DB 100%)',
                boxShadow: '-8px 0 28px 6px rgba(245, 185, 66, 0.65)',
              }}
            />

            {/* 3. PHYSICAL 3D DARK-OAK DOOR LEAF */}
            <motion.div
              initial={{ rotateY: staticMode ? 76 : 4 }}
              animate={{
                rotateY: isDoorSwung ? 76 : isUnchained ? 12 : 4,
              }}
              transition={{
                duration: isDoorSwung ? 1.75 : 0.65,
                ease: isDoorSwung ? [0.22, 1, 0.36, 1] : [0.34, 1.56, 0.64, 1],
              }}
              style={{
                transformOrigin: 'left center',
                transformStyle: 'preserve-3d',
                backfaceVisibility: 'visible',
              }}
              className="pointer-events-none absolute inset-0 z-20 rounded-[16px] border-2 border-[#6D4728] shadow-[14px_0_40px_rgba(0,0,0,0.85)]"
            >
              <div
                className="relative w-full h-full rounded-[14px] p-3.5 sm:p-5 flex flex-col justify-between overflow-hidden"
                style={{
                  background:
                    'linear-gradient(155deg, #4B2B17 0%, #371F10 46%, #241309 100%)',
                }}
              >
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-0 opacity-25"
                  style={{
                    backgroundImage:
                      'repeating-linear-gradient(90deg, rgba(20,9,3,0.7) 0px, rgba(20,9,3,0.7) 2px, transparent 2px, transparent 34px)',
                  }}
                />

                <div className="relative z-10 mx-auto w-[72%] h-[34%] rounded-xl border-4 border-[#27150A] bg-[#2D180A] p-2 shadow-inner">
                  <div
                    className="w-full h-full rounded-lg border border-[#F5C46C]/45 flex items-center justify-center overflow-hidden"
                    style={{
                      background:
                        'radial-gradient(circle at 50% 45%, rgba(253,224,138,0.68) 0%, rgba(196,115,34,0.35) 68%, rgba(41,20,8,0.85) 100%)',
                    }}
                  >
                    <svg
                      width="22"
                      height="22"
                      viewBox="0 0 24 24"
                      fill="none"
                      aria-hidden="true"
                      className="w-5 h-5 sm:w-6 sm:h-6 text-[#FFF2BF]/85"
                    >
                      <path
                        d="M12 2L14.2 9.2L21.5 11.5L14.2 13.8L12 21L9.8 13.8L2.5 11.5L9.8 9.2L12 2Z"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                </div>

                <div className="relative z-10 flex items-center justify-between px-1">
                  <div className="flex flex-col gap-20 -ml-5">
                    <div className="h-7 w-3 rounded-r bg-gradient-to-b from-[#F5D67B] to-[#9A7225] border border-[#614510]" />
                  </div>

                  <div className="flex flex-col items-center gap-1 mr-1">
                    <div className="w-5 h-12 rounded-full bg-gradient-to-b from-[#EBD17D] via-[#C99B3B] to-[#7D5B18] border border-[#FFF1BC]/40 shadow-md flex items-center justify-center">
                      <motion.div
                        animate={{ rotate: stage === 'unchaining' ? -24 : 0 }}
                        transition={{ duration: 0.35, ease: 'easeOut' }}
                        style={{ transformOrigin: '80% 50%' }}
                        className="-ml-5 h-2.5 w-7 rounded-full bg-gradient-to-r from-[#FFF0B3] to-[#B8882A] shadow-md"
                      />
                    </div>
                  </div>
                </div>

                <div className="relative z-10 grid grid-cols-2 gap-3 h-[32%]">
                  <div className="rounded-lg border-2 border-[#5D381E]/80 bg-[#2A160B]/70 shadow-[inset_0_4px_12px_rgba(0,0,0,0.65)]" />
                  <div className="rounded-lg border-2 border-[#5D381E]/80 bg-[#2A160B]/70 shadow-[inset_0_4px_12px_rgba(0,0,0,0.65)]" />
                </div>

                <div
                  aria-hidden
                  className="absolute top-0 bottom-0 -right-1 w-2 bg-gradient-to-b from-[#7B5232] to-[#3A2212] opacity-85"
                />
              </div>
            </motion.div>

            {/* 4. FOREGROUND BRASS SECURITY CHAIN BOLT */}
            <motion.div
              aria-hidden
              initial={{ opacity: staticMode ? 0 : 1 }}
              animate={{
                opacity: isDoorSwung ? 0 : 1,
              }}
              transition={{ duration: 0.45 }}
              className="pointer-events-none absolute top-[51%] left-3 right-12 z-30 flex items-center"
            >
              <div className="h-6 w-3 rounded bg-gradient-to-b from-[#F4D37C] to-[#8C651C] border border-[#FFF2C6]/40 shadow" />

              <motion.svg
                width="160"
                height="48"
                viewBox="0 0 160 48"
                className="-ml-1 overflow-visible max-w-full"
                initial={{ rotate: 0, y: 0 }}
                animate={{
                  rotate: isUnchained ? 68 : 0,
                  y: isUnchained ? 8 : 0,
                }}
                transition={{ duration: 0.65, ease: [0.34, 1.56, 0.64, 1] }}
                style={{ transformOrigin: '6px 12px' }}
              >
                {[0, 1, 2, 3, 4, 5, 6].map((i) => (
                  <ellipse
                    key={i}
                    cx={16 + i * 18}
                    cy={14 + Math.sin((i / 6) * Math.PI) * 5}
                    rx="11"
                    ry="5"
                    fill="none"
                    stroke="#E7C266"
                    strokeWidth="3.2"
                  />
                ))}
                <motion.rect
                  x="130"
                  y="9"
                  width="22"
                  height="10"
                  rx="5"
                  fill="#F5D77E"
                  stroke="#7D5813"
                  strokeWidth="1.5"
                  animate={{ x: isUnchained ? 92 : 130 }}
                  transition={{ duration: 0.45, ease: 'easeInOut' }}
                />
              </motion.svg>
            </motion.div>
          </div>
        </div>

        {/* Diagonal Golden Light Floor Projection outside threshold */}
        <motion.div
          aria-hidden
          initial={{ opacity: 0, scaleX: 0.35 }}
          animate={{
            opacity: isDoorSwung ? 0.62 : 0,
            scaleX: isDoorSwung ? 1 : 0.35,
          }}
          transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none -mt-1 h-9 sm:h-12 w-[94%]"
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
                className="group relative inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-[#E5C158] via-[#F7DF94] to-[#D4AF37] px-6 sm:px-7 py-3 sm:py-3.5 text-sm sm:text-base font-semibold text-[#170E05] shadow-[0_14px_38px_rgba(229,193,88,0.45)] border border-[#FFF5CD]/70 cursor-pointer"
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

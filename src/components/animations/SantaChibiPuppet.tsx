import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export type SantaPose = 'walking-in' | 'placing' | 'waving' | 'walking-out';

export interface SantaChibiPuppetProps {
  pose: SantaPose;
  carryingGift?: boolean;
  facing: 'right' | 'left';
  size?: number;
}

const WALK_GIFT_FRAMES = [
  '/assets/santa-walk-gift-f0.png',
  '/assets/santa-walk-gift-f1.png',
  '/assets/santa-walk-gift-f2.png',
  '/assets/santa-walk-gift-f3.png',
] as const;

const WALK_EMPTY_FRAMES = [
  '/assets/santa-walk-empty-f0.png',
  '/assets/santa-walk-empty-f1.png',
  '/assets/santa-walk-empty-f2.png',
  '/assets/santa-walk-empty-f3.png',
] as const;

const PLACE_FRAME = '/assets/santa-place-gift.png';

const WAVE_FRAMES = [
  '/assets/santa-wave.png',
  '/assets/santa-wave-f1.png',
] as const;

const ALL_FRAMES: readonly string[] = [
  ...WALK_GIFT_FRAMES,
  ...WALK_EMPTY_FRAMES,
  PLACE_FRAME,
  ...WAVE_FRAMES,
];

export const SantaChibiPuppet: React.FC<SantaChibiPuppetProps> = ({
  pose,
  carryingGift = false,
  facing,
  size = 156,
}) => {
  const [frameIdx, setFrameIdx] = useState(0);

  useEffect(() => {
    ALL_FRAMES.forEach((src) => {
      const img = new Image();
      img.src = src;
    });
  }, []);

  const isWalking = pose === 'walking-in' || pose === 'walking-out';
  const isPlacing = pose === 'placing';
  const isWaving = pose === 'waving';

  useEffect(() => {
    setFrameIdx(0);

    if (isWalking) {
      const timer = window.setInterval(() => {
        setFrameIdx((prev) => (prev + 1) % WALK_GIFT_FRAMES.length);
      }, pose === 'walking-out' ? 172 : 145);
      return () => window.clearInterval(timer);
    }

    if (isWaving) {
      const timer = window.setInterval(() => {
        setFrameIdx((prev) => (prev + 1) % WAVE_FRAMES.length);
      }, 280);
      return () => window.clearInterval(timer);
    }

    return undefined;
  }, [pose, carryingGift, isWalking, isWaving]);

  const activeSrc = isPlacing
    ? PLACE_FRAME
    : isWaving
      ? WAVE_FRAMES[frameIdx % WAVE_FRAMES.length]
      : carryingGift
        ? WALK_GIFT_FRAMES[frameIdx % WALK_GIFT_FRAMES.length]
        : WALK_EMPTY_FRAMES[frameIdx % WALK_EMPTY_FRAMES.length];

  const spriteWidth = size;
  const spriteHeight = Math.round(size * (640 / 560));

  return (
    <div
      className="relative flex flex-col items-center justify-end select-none pointer-events-none"
      style={{ width: spriteWidth, height: spriteHeight }}
    >
      {/* Cute Speech Bubble Above Santa Hat during Wave Pose (Non-motion wrapper centers cleanly) */}
      <div className="pointer-events-none absolute -top-7 inset-x-0 flex justify-center z-30">
        <AnimatePresence>
          {isWaving && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.86 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.9 }}
              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              className="relative whitespace-nowrap rounded-full border border-[#F5D77E]/75 bg-[#170F0A]/92 px-3 py-1 text-[11px] font-semibold text-[#FFF2CF] shadow-[0_8px_24px_rgba(0,0,0,0.65)]"
            >
              Quà nè! Mở đi nha~
              <span
                aria-hidden
                className="absolute -bottom-1 left-1/2 -translate-x-1/2 h-2 w-2 rotate-45 bg-[#170F0A] border-r border-b border-[#F5D77E]/75"
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Grounded Floor Contact Shadow */}
      <motion.div
        aria-hidden
        animate={{
          scaleX: isPlacing ? 1.24 : isWalking ? [0.9, 1.08, 0.9] : 1,
          opacity: isWalking ? [0.5, 0.72, 0.5] : 0.66,
        }}
        transition={
          isWalking
            ? { duration: 0.27, repeat: Infinity, ease: 'easeInOut' }
            : { duration: 0.3 }
        }
        className="absolute bottom-[6px] left-[23%] w-[54%] h-[11px] rounded-full blur-[3px]"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(3, 8, 7, 0.85) 0%, rgba(3, 8, 7, 0) 78%)',
        }}
      />

      {/* Snow Footstep Puffs Behind Stepping Boots */}
      {isWalking && (
        <div
          aria-hidden
          className="pointer-events-none absolute bottom-[10px] inset-x-0 h-10"
        >
          {[0, 1].map((idx) => (
            <motion.span
              key={idx}
              initial={{ opacity: 0, scale: 0.4, x: facing === 'left' ? 16 : -16, y: 0 }}
              animate={{
                opacity: [0, 0.68, 0],
                scale: [0.4, 1.15, 1.45],
                x: facing === 'left' ? [12, 34] : [-12, -34],
                y: [0, -8],
              }}
              transition={{
                duration: 0.54,
                repeat: Infinity,
                delay: idx * 0.27,
                ease: 'easeOut',
              }}
              className="absolute bottom-0 left-[calc(50%-5px)] h-2.5 w-2.5 rounded-full bg-[#E6F2FF]/80 blur-[1px]"
            />
          ))}
        </div>
      )}

      {/* Golden Sparkles Floating Near Waving Hand */}
      {isWaving && (
        <div aria-hidden className="pointer-events-none absolute inset-0 z-20">
          {[0, 1, 2].map((idx) => (
            <motion.span
              key={idx}
              initial={{ opacity: 0, scale: 0.4 }}
              animate={{
                opacity: [0.2, 0.95, 0.2],
                scale: [0.6, 1.2, 0.6],
                y: [0, -6, 0],
              }}
              transition={{
                duration: 1.35,
                repeat: Infinity,
                delay: idx * 0.28,
                ease: 'easeInOut',
              }}
              className="absolute h-2 w-2 rounded-full bg-[#FFE99C] shadow-[0_0_10px_#F4D08A]"
              style={{
                right: `${8 + idx * 8}%`,
                top: `${26 + idx * 8}%`,
              }}
            />
          ))}
        </div>
      )}

      {/* Cohesive Studio-Painted Multi-Frame Anime Chibi Sprite Stage */}
      <motion.div
        className="relative w-full h-full"
        animate={{
          scaleX: facing === 'left' ? -1 : 1,
          y: isWalking ? (frameIdx % 2 === 1 ? -2.5 : 0) : isPlacing ? 2 : 0,
          rotate: isWaving ? (frameIdx === 1 ? 1.5 : -1) : 0,
        }}
        transition={{
          scaleX: { duration: 0 },
          y: { duration: 0.12, ease: 'easeOut' },
          rotate: { duration: 0.22, ease: 'easeInOut' },
        }}
        style={{
          filter:
            'drop-shadow(0 6px 14px rgba(0, 0, 0, 0.52)) drop-shadow(0 0 14px rgba(244, 208, 138, 0.18))',
          transformOrigin: '50% 85%',
        }}
      >
        {ALL_FRAMES.map((src) => (
          <img
            key={src}
            src={src}
            alt="Bé Santa Chibi"
            draggable={false}
            aria-hidden={src !== activeSrc}
            className={`absolute inset-0 w-full h-full object-contain select-none ${
              src === activeSrc ? 'opacity-100' : 'opacity-0'
            }`}
          />
        ))}
      </motion.div>
    </div>
  );
};

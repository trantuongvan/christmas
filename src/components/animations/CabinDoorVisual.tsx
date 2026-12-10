import React from 'react';
import { motion } from 'framer-motion';

interface CabinDoorFrameProps {
  className?: string;
  showLantern?: boolean;
  children: React.ReactNode;
}

export const CabinDoorFrame: React.FC<CabinDoorFrameProps> = ({
  className = '',
  showLantern = true,
  children,
}) => {
  return (
    <div
      className={`relative p-2 sm:p-2.5 rounded-t-[999px] rounded-b-[20px] border border-[#7E5B3A]/60 shadow-[0_28px_80px_rgba(0,0,0,0.82)] ${className}`}
      style={{
        background: 'linear-gradient(145deg, #3C2415 0%, #24140B 55%, #160B06 100%)',
      }}
    >
      {showLantern && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-3 left-1/2 -translate-x-1/2 z-40 flex flex-col items-center"
        >
          <div className="h-2.5 w-10 rounded-full bg-[#3A281A] border border-[#E5C158]/40" />
          <div className="h-3.5 w-7 -mt-0.5 rounded-b-lg bg-[#FCE7A2] shadow-[0_0_24px_6px_rgba(245,196,108,0.65)]" />
        </div>
      )}

      <div
        className="relative w-full h-full rounded-t-[999px] rounded-b-[14px] overflow-hidden border border-[#E5C158]/28 bg-[#120A05]"
        style={{ perspective: '1350px', perspectiveOrigin: '50% 50%' }}
      >
        {children}
      </div>
    </div>
  );
};

interface CabinDoorLeafProps {
  compact?: boolean;
  showChainTrack?: boolean;
  showHandle?: boolean;
  handlePressed?: boolean;
}

export const CabinDoorLeaf: React.FC<CabinDoorLeafProps> = ({
  compact = false,
  showChainTrack = false,
  showHandle = false,
  handlePressed = false,
}) => {
  const wreathSize = compact ? 52 : 76;

  return (
    <div
      className="relative w-full h-full rounded-t-[999px] rounded-b-[12px] border-2 border-[#6D4728] p-2.5 sm:p-3.5 flex flex-col justify-between overflow-hidden shadow-[-12px_0_36px_rgba(0,0,0,0.8)]"
      style={{
        background: 'linear-gradient(205deg, #472816 0%, #311B0F 50%, #1F1009 100%)',
      }}
    >
      {/* Subtle vertical wood grain */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-25"
        style={{
          backgroundImage:
            'repeating-linear-gradient(90deg, rgba(20,9,3,0.72) 0px, rgba(20,9,3,0.72) 2px, transparent 2px, transparent 28px)',
        }}
      />

      {/* Glowing Arched Frosted Glass Window + Pine Wreath (matches Act 01 door) */}
      <div
        className="relative z-10 w-full h-[44%] rounded-t-[999px] rounded-b-[10px] border border-[#6E5341] flex items-center justify-center overflow-hidden shadow-inner"
        style={{
          background:
            'radial-gradient(circle at 50% 62%, #FFDF9E 0%, #E08F44 48%, #59271E 96%)',
        }}
      >
        <svg
          className="absolute inset-0 w-full h-full"
          viewBox="0 0 200 180"
          preserveAspectRatio="none"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="100" cy="112" r="46" fill="#FFF3D1" fillOpacity="0.3" />
          <path d="M100 0V180M0 94H200" stroke="#3B231E" strokeWidth="4.5" />
          <path d="M8 175C28 160 58 166 74 175H8Z" fill="#DCE9FF" fillOpacity="0.28" />
          <path d="M126 175C148 162 174 162 192 175H126Z" fill="#DCE9FF" fillOpacity="0.26" />
        </svg>

        <div className="relative z-10 flex items-center justify-center pt-[10%]">
          <svg
            width={wreathSize}
            height={wreathSize}
            viewBox="0 0 104 104"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="52" cy="52" r="33" stroke="#164A3B" strokeWidth="14" />
            <circle
              cx="52"
              cy="52"
              r="33"
              stroke="#246B55"
              strokeWidth="8"
              strokeDasharray="6 5"
            />
            <circle cx="30" cy="36" r="3" fill="#F4D08A" />
            <circle cx="73" cy="39" r="3" fill="#F4D08A" />
            <circle cx="28" cy="67" r="3" fill="#FAD4DC" />
            <circle cx="76" cy="65" r="3" fill="#F4D08A" />
            <path d="M52 80L38 94L46 96L52 84L58 96L66 94L52 80Z" fill="#9E1F34" />
            <path d="M52 80C40 73 33 78 36 86C39 91 48 85 52 80Z" fill="#C42B45" />
            <path d="M52 80C64 73 71 78 68 86C65 91 56 85 52 80Z" fill="#C42B45" />
            <circle cx="52" cy="80" r="4.5" fill="#F4D08A" />
          </svg>
        </div>
      </div>

      {/* Single Recessed Brass Chain Slot on Mid-Rail */}
      {showChainTrack && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[51%] left-5 z-20 h-6 flex items-center"
        >
          <div className="w-[94px] h-[10px] rounded-full border border-[#D9A44E]/60 bg-[#160B05] shadow-[inset_0_2px_4px_rgba(0,0,0,0.85)] flex items-center px-1">
            <div className="w-full h-[3px] rounded-full bg-[#090402]" />
          </div>
        </div>
      )}

      {/* Single Brass Lever Handle cleanly below chain rail */}
      {showHandle && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[63%] left-2.5 z-20"
        >
          <div className="w-4 h-10 rounded-full bg-gradient-to-b from-[#EBD17D] via-[#C99B3B] to-[#7D5B18] border border-[#FFF1BC]/40 shadow-md flex items-center justify-center">
            <motion.div
              animate={{ rotate: handlePressed ? 24 : 0 }}
              transition={{ duration: 0.35, ease: 'easeOut' }}
              style={{ transformOrigin: '20% 50%' }}
              className="-mr-4 h-2 w-6 rounded-full bg-gradient-to-l from-[#FFF0B3] to-[#B8882A] shadow-md"
            />
          </div>
        </div>
      )}

      {/* Brass Hinges along Right Edge */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[38%] -right-0.5 z-20 h-6 w-2 rounded-l bg-gradient-to-b from-[#F5D67B] to-[#9A7225] border border-[#614510]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[75%] -right-0.5 z-20 h-6 w-2 rounded-l bg-gradient-to-b from-[#F5D67B] to-[#9A7225] border border-[#614510]"
      />

      {/* Two Tall Recessed Lower Oak Panels */}
      <div className="relative z-10 grid grid-cols-2 gap-2 sm:gap-2.5 h-[36%]">
        <div className="rounded-[8px] border border-[#5D381E]/80 bg-[#241209]/75 shadow-[inset_0_4px_12px_rgba(0,0,0,0.65)]" />
        <div className="rounded-[8px] border border-[#5D381E]/80 bg-[#241209]/75 shadow-[inset_0_4px_12px_rgba(0,0,0,0.65)]" />
      </div>

      {/* Left Door Opening Bevel */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 bottom-0 -left-0.5 w-1.5 bg-gradient-to-b from-[#7B5232] to-[#3A2212] opacity-85"
      />
    </div>
  );
};

interface BrassSecurityChainProps {
  isUnchained: boolean;
  isHidden: boolean;
  staticMode?: boolean;
}

export const BrassSecurityChain: React.FC<BrassSecurityChainProps> = ({
  isUnchained,
  isHidden,
  staticMode = false,
}) => {
  return (
    <motion.div
      aria-hidden="true"
      initial={{ opacity: staticMode ? 0 : 1 }}
      animate={{
        opacity: isHidden ? 0 : 1,
      }}
      transition={{ duration: 0.35 }}
      className="pointer-events-none absolute top-[50.5%] left-1.5 z-30 h-6 flex items-center"
    >
      <div className="h-6 w-2.5 rounded bg-gradient-to-b from-[#F4D37C] to-[#8C651C] border border-[#FFF2C6]/40 shadow shrink-0" />

      <motion.svg
        width="104"
        height="30"
        viewBox="0 0 104 30"
        className="-ml-1 overflow-visible shrink-0"
        initial={{ rotate: 0, y: 0, x: 0 }}
        animate={{
          rotate: isUnchained ? 76 : 0,
          y: isUnchained ? 4 : 0,
          x: isUnchained ? -3 : 0,
        }}
        transition={{ duration: 0.65, ease: [0.34, 1.35, 0.64, 1] }}
        style={{ transformOrigin: '5px 15px' }}
      >
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <ellipse
            key={i}
            cx={11 + i * 13}
            cy={15 + Math.sin((i / 5) * Math.PI) * 3}
            rx="8.5"
            ry="3.8"
            fill="none"
            stroke="#E7C266"
            strokeWidth="2.8"
          />
        ))}
        <rect
          x="82"
          y="11"
          width="14"
          height="8"
          rx="4"
          fill="#F5D77E"
          stroke="#7D5813"
          strokeWidth="1.4"
        />
      </motion.svg>
    </motion.div>
  );
};

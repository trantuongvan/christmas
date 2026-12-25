import React from 'react';
import { GiftItem } from '../types/christmas';

export const ArchedCabinDoorSvg: React.FC<{ compact?: boolean }> = ({
  compact = false,
}) => {
  const w = compact ? 186 : 330;
  const h = compact ? 250 : 458;
  return (
    <div
      className="relative flex flex-col justify-between border-[2px] border-[#52433A]"
      style={{
        width: `${w}px`,
        height: `${h}px`,
        borderTopLeftRadius: `${Math.round(w / 2)}px`,
        borderTopRightRadius: `${Math.round(w / 2)}px`,
        borderBottomLeftRadius: '18px',
        borderBottomRightRadius: '18px',
        padding: compact ? '10px' : '16px',
        background: 'linear-gradient(180deg, #2D1B18 0%, #1C1011 100%)',
        boxShadow: '0 0 72px rgba(244, 179, 98, 0.25)',
      }}
    >
      {/* Warm threshold glow spilling out under door */}
      <div
        className="absolute -bottom-[14px] left-[22px] right-[22px] h-[22px] rounded-full"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(244, 208, 138, 0.72) 0%, rgba(244, 179, 98, 0) 75%)',
        }}
      />

      {/* Frosted Arched Glass Window */}
      <div
        className="w-full relative flex items-center justify-center border border-[#6E5341] overflow-hidden"
        style={{
          height: compact ? '122px' : '212px',
          borderTopLeftRadius: `${Math.round(w / 2) - 18}px`,
          borderTopRightRadius: `${Math.round(w / 2) - 18}px`,
          borderBottomLeftRadius: '10px',
          borderBottomRightRadius: '10px',
          background:
            'radial-gradient(circle at 50% 62%, #FFDF9E 0%, #E08F44 48%, #59271E 96%)',
        }}
      >
        <svg
          width={compact ? 164 : 292}
          height={compact ? 122 : 212}
          viewBox="0 0 292 212"
          fill="none"
        >
          <circle cx="146" cy="136" r="54" fill="#FFF3D1" fillOpacity="0.32" />
          <path d="M146 0V212M0 110H292" stroke="#3B231E" strokeWidth="5" />
          <path d="M12 206C38 188 76 196 96 206H12Z" fill="#DCE9FF" fillOpacity="0.3" />
          <path d="M196 206C220 192 252 190 280 206H196Z" fill="#DCE9FF" fillOpacity="0.28" />
        </svg>

        {/* Hanging Pine Wreath + Crimson Bow */}
        <div className="absolute inset-0 flex items-center justify-center pt-[14px]">
          <svg
            width={compact ? 64 : 104}
            height={compact ? 64 : 104}
            viewBox="0 0 104 104"
            fill="none"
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

      {/* Lower Wooden Panels + Brass Handle */}
      <div
        className="flex items-center justify-between gap-[12px] relative pt-[10px]"
        style={{ height: compact ? '94px' : '180px' }}
      >
        <div className="flex-1 h-full rounded-[10px] border border-[#4E3830] bg-[#241413]" />
        <div className="flex-1 h-full rounded-[10px] border border-[#4E3830] bg-[#241413]" />
        <div
          className="absolute left-[10px] rounded-full border border-[#A67C3D] bg-[#2C1C14] flex flex-col items-center justify-between"
          style={{
            top: compact ? '24px' : '64px',
            width: compact ? '14px' : '20px',
            height: compact ? '34px' : '50px',
            padding: compact ? '4px 0' : '6px 0',
          }}
        >
          <div
            className="rounded-full bg-[#F4D08A]"
            style={{ width: compact ? '7px' : '11px', height: compact ? '7px' : '11px' }}
          />
          <div className="w-[3px] h-[8px] rounded-full bg-[#120A08]" />
        </div>
      </div>
    </div>
  );
};

export const BoyfriendGiftIconSvg: React.FC<{
  type: GiftItem['iconType'];
  size?: number;
  highlight?: boolean;
}> = ({ type, size = 40, highlight = false }) => {
  const strokeMain = highlight ? '#FFF6E5' : '#D9C7E8';
  const strokeGold = '#F4D08A';

  const icons = {
    wig: (
      <>
        <path d="M6 33Q8 28 7 19C6 1 34 1 33 19Q32 28 34 33L26 35L27 19Q22 17 19 12Q17 18 13 20L14 35Z" />
        <path d="M15 11Q9 18 11 29M24 10Q31 15 30 29" stroke={strokeGold} />
      </>
    ),
    figure: (
      <>
        <path d="M11 14L9 9L15 10L18 5L21 9L28 6L27 11L32 12L29 16C29 25 11 25 11 14ZM16 22L11 26L14 28L17 26L16 33H24L23 26L26 28L29 26L24 22" />
        <path d="M17 15V17M23 15V17M10 35H30" stroke={strokeGold} />
      </>
    ),
    ticket: (
      <g transform="rotate(-15 20 20)">
        <path d="M5 10H35V17A3 3 0 0 0 35 23V30H5V23A3 3 0 0 0 5 17Z" />
        <path d="M26 11V29" strokeDasharray="2 4" />
        <path d="M16 14L18 18L23 19L19 22L20 26L16 24L12 26L13 22L9 19L14 18Z" stroke={strokeGold} />
      </g>
    ),
    uniqlo: (
      <>
        <path d="M8 13H32L34 34H6Z" />
        <path d="M14 16V11A6 6 0 0 1 26 11V16" stroke={strokeGold} />
        <path d="M17 19L14 21L15 24L17 23V29H23V23L25 24L26 21L23 19Q20 22 17 19Z" stroke={strokeGold} strokeWidth="1.4" />
      </>
    ),
  };

  if (type === 'perfume') {
    return (
      <svg width={size} height={size} viewBox="0 0 40 40" fill="none">
        <rect
          x="11"
          y="14"
          width="18"
          height="20"
          rx="3"
          stroke={strokeMain}
          strokeWidth="1.9"
        />
        <rect x="15.5" y="7" width="9" height="7" rx="1.5" stroke={strokeGold} strokeWidth="1.8" />
        <path d="M15 22H25" stroke={strokeGold} strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" stroke={strokeMain}
      strokeWidth="1.9" strokeLinejoin="round" strokeLinecap="round">
      {icons[type]}
    </svg>
  );
};

export const CrackedUnboxBoxSvg: React.FC<{
  size?: number;
  taps?: number;
}> = ({ size = 280, taps = 2 }) => {
  const tiltAngle = -6 - taps * 3;
  return (
    <svg width={size} height={Math.round(size * 0.85)} viewBox="0 0 360 306" fill="none">
      <path d="M115 0H245L310 290H50L115 0Z" fill="#F4D08A" fillOpacity="0.08" />
      <circle
        cx="180"
        cy="172"
        r="128"
        stroke="#F4D08A"
        strokeOpacity="0.24"
        strokeWidth="1.2"
        strokeDasharray="6 6"
      />
      <circle cx="180" cy="172" r="96" stroke="#F4D08A" strokeOpacity="0.4" strokeWidth="1.5" />
      <circle cx="180" cy="172" r="72" fill="#FFE6A8" fillOpacity={0.1 + taps * 0.05} />

      {/* Light Rays Bursting from Cracked Lid */}
      <path d="M180 144L88 38L135 144H180Z" fill="#FFF3CF" fillOpacity="0.28" />
      <path d="M180 144L180 14L212 144H180Z" fill="#FFF6E5" fillOpacity="0.36" />
      <path d="M180 144L272 40L225 144H180Z" fill="#FFF3CF" fillOpacity="0.28" />

      {/* Untying Satin Ribbon */}
      <path
        d="M114 82C138 62 162 76 180 96C198 76 224 62 248 82"
        stroke="#F4D08A"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path
        d="M180 96C164 110 146 118 130 110"
        stroke="#FFE8B8"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M180 96C196 110 214 118 230 110"
        stroke="#FFE8B8"
        strokeWidth="3"
        strokeLinecap="round"
      />

      {/* Tilted Lid */}
      <g transform={`rotate(${tiltAngle} 180 112)`}>
        <rect
          x="104"
          y="96"
          width="152"
          height="26"
          rx="7"
          fill="#B8263F"
          stroke="#F4D08A"
          strokeWidth="2"
        />
        <rect x="170" y="96" width="20" height="26" fill="#F4D08A" />
      </g>

      {/* Glowing Inner Rim */}
      <ellipse cx="180" cy="154" rx="68" ry="13" fill="#FFF6E5" />

      {/* Velvet Gift Box Base */}
      <rect
        x="110"
        y="154"
        width="140"
        height="96"
        rx="11"
        fill="#82182C"
        stroke="#F4D08A"
        strokeWidth="2"
      />
      <rect x="170" y="154" width="20" height="96" fill="#F4D08A" />

      {/* Sparkles */}
      <path
        d="M68 96L71 106L81 109L71 112L68 122L65 112L55 109L65 106L68 96Z"
        fill="#FFF2CF"
      />
      <path
        d="M294 104L297 112L305 115L297 118L294 126L291 118L283 115L291 112L294 104Z"
        fill="#F4D08A"
      />
      <ellipse cx="180" cy="278" rx="80" ry="10" fill="#070408" fillOpacity="0.7" />
    </svg>
  );
};

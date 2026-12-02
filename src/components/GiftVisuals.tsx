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
          className="absolute right-[10px] rounded-full border border-[#A67C3D] bg-[#2C1C14] flex flex-col items-center justify-between"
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

  if (type === 'sneaker') {
    return (
      <svg width={size} height={size} viewBox="0 0 40 40" fill="none">
        <path
          d="M6 27H34C35.2 27 36 26 36 24.8C36 22.8 34.4 21.8 31.8 21.2L26 19.5L21 12L15 15L11.5 13L7 21C6.2 22.5 6 24.8 6 27Z"
          stroke={strokeMain}
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
        <path d="M6 29.5H35.5" stroke={strokeGold} strokeWidth="2" strokeLinecap="round" />
        <path d="M18 16L21 18.5" stroke={strokeGold} strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  }
  if (type === 'keyboard') {
    return (
      <svg width={size} height={size} viewBox="0 0 40 40" fill="none">
        <rect
          x="5"
          y="12"
          width="30"
          height="16"
          rx="3.5"
          stroke={strokeMain}
          strokeWidth="1.9"
        />
        <path
          d="M9.5 17H12.5M15.5 17H18.5M21.5 17H24.5M27.5 17H30.5"
          stroke={strokeGold}
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M10 22.5H13M16 22.5H24M27 22.5H30"
          stroke={strokeMain}
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    );
  }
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
  if (type === 'headphone') {
    return (
      <svg width={size} height={size} viewBox="0 0 40 40" fill="none">
        <path
          d="M8 23V20C8 13.4 13.4 8 20 8C26.6 8 32 13.4 32 20V23"
          stroke={strokeMain}
          strokeWidth="2"
          strokeLinecap="round"
        />
        <rect x="6" y="21" width="5.5" height="10" rx="2.5" stroke={strokeGold} strokeWidth="1.8" />
        <rect
          x="28.5"
          y="21"
          width="5.5"
          height="10"
          rx="2.5"
          stroke={strokeGold}
          strokeWidth="1.8"
        />
      </svg>
    );
  }
  // Watch / Hero preset
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none">
      <path d="M15 5H25L24 11H16L15 5Z" stroke={strokeGold} strokeWidth="1.7" />
      <path d="M16 29H24L25 35H15L16 29Z" stroke={strokeGold} strokeWidth="1.7" />
      <circle cx="20" cy="20" r="9.5" stroke={strokeMain} strokeWidth="2" />
      <circle cx="20" cy="20" r="6.5" stroke={strokeGold} strokeOpacity="0.65" strokeWidth="1.2" />
      <path d="M20 15.5V20L23 22" stroke={strokeGold} strokeWidth="1.8" strokeLinecap="round" />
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

export const MidnightWatchPedestalSvg: React.FC<{ size?: number }> = ({
  size = 180,
}) => (
  <svg width={size} height={size} viewBox="0 0 180 180" fill="none">
    {/* Open Velvet Watch Case Lid */}
    <path
      d="M34 54C34 36 52 24 90 24C128 24 146 36 146 54V104H34V54Z"
      fill="#1A2233"
      stroke="#D9A44E"
      strokeWidth="2"
    />
    <path
      d="M42 56C42 42 56 32 90 32C124 32 138 42 138 56V98H42V56Z"
      fill="#FAF3E6"
      fillOpacity="0.06"
    />
    {/* Watch Leather Strap */}
    <path
      d="M74 36H106L102 68H78L74 36Z"
      fill="#141926"
      stroke="#8D6E3E"
      strokeWidth="1.5"
    />
    <path
      d="M78 112H102L106 140H74L78 112Z"
      fill="#141926"
      stroke="#8D6E3E"
      strokeWidth="1.5"
    />
    {/* Watch Bezel & Dial */}
    <circle cx="90" cy="90" r="34" fill="#0B101C" stroke="#F4D08A" strokeWidth="3.5" />
    <circle cx="90" cy="90" r="27" fill="#10182B" stroke="#C99B58" strokeWidth="1.2" />
    {/* Subdials */}
    <circle cx="80" cy="94" r="6" stroke="#8AB4F8" strokeOpacity="0.6" strokeWidth="1" />
    <circle cx="100" cy="94" r="6" stroke="#8AB4F8" strokeOpacity="0.6" strokeWidth="1" />
    <circle cx="90" cy="78" r="5" stroke="#F4D08A" strokeOpacity="0.7" strokeWidth="1" />
    {/* Watch Hands */}
    <path d="M90 90V72" stroke="#FFF6E5" strokeWidth="2.2" strokeLinecap="round" />
    <path d="M90 90L103 97" stroke="#F4D08A" strokeWidth="2" strokeLinecap="round" />
    <circle cx="90" cy="90" r="2.5" fill="#F4D08A" />
    {/* Sparkle Glint */}
    <path
      d="M122 52L124 58L130 60L124 62L122 68L120 62L114 60L120 58L122 52Z"
      fill="#FFF2CF"
    />
    {/* Case Lower Base */}
    <rect
      x="28"
      y="128"
      width="124"
      height="30"
      rx="8"
      fill="#261322"
      stroke="#F4D08A"
      strokeWidth="1.8"
    />
    <rect x="81" y="126" width="18" height="6" rx="2" fill="#F4D08A" />
  </svg>
);

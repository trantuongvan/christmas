import React from 'react';
import { motion } from 'framer-motion';

interface AmbientSnowProps {
  staticMode?: boolean;
  tint?: 'blue' | 'gold' | 'emerald';
}

const FLAKES = [
  { cx: 110, cy: 110, r: 2.2, delay: 0 },
  { cx: 240, cy: 190, r: 3.2, delay: 0.4 },
  { cx: 410, cy: 86, r: 1.8, delay: 0.8 },
  { cx: 615, cy: 150, r: 2.6, delay: 0.2 },
  { cx: 880, cy: 95, r: 2.0, delay: 1.1 },
  { cx: 1090, cy: 170, r: 3.5, delay: 0.5 },
  { cx: 1280, cy: 120, r: 2.2, delay: 0.9 },
  { cx: 170, cy: 480, r: 3.8, delay: 1.3 },
  { cx: 340, cy: 620, r: 2.4, delay: 0.3 },
  { cx: 1040, cy: 540, r: 4.0, delay: 0.7 },
  { cx: 1245, cy: 420, r: 2.8, delay: 1.2 },
  { cx: 1325, cy: 660, r: 3.2, delay: 0.6 },
];

export const AmbientSnow: React.FC<AmbientSnowProps> = ({
  staticMode = false,
  tint = 'blue',
}) => {
  const dotFill =
    tint === 'gold' ? '#FFE9B8' : tint === 'emerald' ? '#A8F0D8' : '#C8DCFF';

  return (
    <div aria-hidden="true" className="absolute inset-0 pointer-events-none overflow-hidden z-0">
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
      >
        {FLAKES.map((f, idx) =>
          staticMode ? (
            <circle
              key={idx}
              cx={f.cx}
              cy={f.cy}
              r={f.r}
              fill={dotFill}
              fillOpacity={0.38}
            />
          ) : (
            <motion.circle
              key={idx}
              cx={f.cx}
              cy={f.cy}
              r={f.r}
              fill={dotFill}
              initial={{ opacity: 0.2, y: 0 }}
              animate={{
                opacity: [0.18, 0.58, 0.18],
                y: [0, 18, 0],
              }}
              transition={{
                duration: 4.5 + (idx % 3),
                repeat: Infinity,
                delay: f.delay,
                ease: 'easeInOut',
              }}
            />
          )
        )}

        {/* Crystalline 6-branch snow accents */}
        <g stroke={dotFill} strokeOpacity="0.4" strokeWidth="1.2" strokeLinecap="round">
          <path d="M180 230V254M169.6 236L190.4 248M190.4 236L169.6 248" />
          <path d="M1240 245V269M1229.6 251L1250.4 263M1250.4 251L1229.6 263" />
          <path d="M1130 620V640M1121.3 625L1138.7 635M1138.7 625L1121.3 635" />
          <path d="M295 390V410M286.3 395L303.7 405M303.7 395L286.3 405" />
        </g>
      </svg>
    </div>
  );
};

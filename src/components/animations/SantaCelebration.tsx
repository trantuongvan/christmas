import { animate, motion, useMotionValue, useTransform, type MotionValue } from 'framer-motion';
import { useEffect } from 'react';

const TAKEOFF_MS = 460;
export const SIU_CONTACT_MS = 1270;
const SIU_SETTLE_MS = 1450;
const SIU_HOLD_MS = 1150;

const CELEBRATION = [
  { at: 0, pose: '/assets/santa-siu-ready.webp' },
  { at: 45, pose: '/assets/santa-walk-empty-f0.png' },
  { at: 130, pose: '/assets/santa-walk-empty-f1.png' },
  { at: 215, pose: '/assets/santa-walk-empty-f2.png' },
  { at: 300, pose: '/assets/santa-walk-empty-f3.png' },
  { at: 355, pose: '/assets/santa-siu-load.webp' },
  { at: TAKEOFF_MS, pose: '/assets/santa-siu-front-rise.webp' },
  { at: 590, pose: '/assets/santa-siu-spin-right.webp' },
  { at: 750, pose: '/assets/santa-siu-spin-back.webp' },
  { at: 915, pose: '/assets/santa-siu-spin-left.webp' },
  { at: 1035, pose: '/assets/santa-siu-spin-quarter.webp' },
  { at: 1120, pose: '/assets/santa-siu-front-descent.webp' },
  { at: SIU_CONTACT_MS, pose: '/assets/santa-siu-front-contact.webp' },
];

function SantaFrame({ src, activePose }: { src: string; activePose: MotionValue<string> }) {
  const visibility = useTransform(activePose, (pose) => pose === src ? 'visible' : 'hidden');
  return <motion.img src={src} alt="" draggable={false} style={{ visibility }} />;
}

export function SantaCelebration({
  celebrating,
  still,
  onComplete,
}: {
  celebrating: boolean;
  still: boolean;
  onComplete: () => void;
}) {
  const clock = useMotionValue(0);
  const activePose = useTransform(clock, (elapsed) => {
    let pose = CELEBRATION[0].pose;
    for (const frame of CELEBRATION) {
      if (frame.at > elapsed) break;
      pose = frame.pose;
    }
    return pose;
  });
  const y = useTransform(clock, (elapsed) => {
    const flight = Math.max(0, Math.min(1, (elapsed - TAKEOFF_MS) / (SIU_CONTACT_MS - TAKEOFF_MS)));
    return `${-116 * flight * (1 - flight)}%`;
  });
  const x = useTransform(clock, [0, 45, 355, TAKEOFF_MS, SIU_CONTACT_MS], ['0%', '0%', '14%', '14%', '22%']);
  const apex = (TAKEOFF_MS + SIU_CONTACT_MS) / 2;
  const shadowScale = useTransform(clock, [0, TAKEOFF_MS, apex, SIU_CONTACT_MS, SIU_SETTLE_MS], [1, 1, 0.63, 1.13, 1]);
  const shadowOpacity = useTransform(clock, [0, TAKEOFF_MS, apex, SIU_CONTACT_MS, SIU_SETTLE_MS], [0.7, 0.7, 0.38, 0.85, 0.7]);
  const scaleY = useTransform(
    clock,
    [0, SIU_CONTACT_MS, SIU_CONTACT_MS + 48, SIU_SETTLE_MS],
    [1, 1, 0.97, 1]
  );

  useEffect(() => {
    if (!celebrating) {
      clock.set(0);
      return;
    }

    let holdTimer: number | undefined;
    const hold = () => {
      holdTimer = window.setTimeout(onComplete, SIU_HOLD_MS);
    };

    if (still) {
      clock.set(SIU_SETTLE_MS);
      hold();
    } else {
      clock.set(0);
    }
    const sequence = still ? null : animate(clock, SIU_SETTLE_MS, {
      duration: SIU_SETTLE_MS / 1000,
      ease: 'linear',
      onComplete: hold,
    });

    return () => {
      sequence?.stop();
      if (holdTimer !== undefined) window.clearTimeout(holdTimer);
    };
  }, [celebrating, clock, onComplete, still]);

  return (
    <motion.div className="absolute inset-0" style={{ x: still ? '0%' : x }}>
      <motion.div className="wheel-santa-shadow" style={{ scaleX: shadowScale, opacity: shadowOpacity }} />
      <motion.div className="wheel-santa-animation" style={{ y, scaleY, transformOrigin: '50% 97%' }}>
        {CELEBRATION.map(({ pose }) => <SantaFrame key={pose} src={pose} activePose={activePose} />)}
      </motion.div>
    </motion.div>
  );
}

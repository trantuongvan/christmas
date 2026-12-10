import React, { useCallback, useId, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { GIFTS, resolveFixedGift } from '../../config/christmasConfig';
import { GiftItem, ScreenCommonProps } from '../../types/christmas';
import { AmbientSnow } from '../AmbientSnow';
import { SantaCelebration, SIU_CONTACT_MS } from '../animations/SantaCelebration';
import { BoyfriendGiftIconSvg } from '../GiftVisuals';
import { ActProgressFooter, PhoneHomeIndicator, PhoneStatusBar, getScreenRootClass } from '../ScreenChrome';

interface Act05Props extends ScreenCommonProps {
  onSpinComplete?: (gift: GiftItem) => void;
}

type SpinPhase = 'ready' | 'spinning' | 'result';

const SECTOR_ANGLE = 360 / GIFTS.length;
const SECTOR_COLORS = ['#762C3B', '#1D493A', '#674135', '#642537', '#264B3E'];
const SECTOR_LABELS: Record<GiftItem['iconType'], string> = {
  sneaker: 'Sneaker',
  keyboard: 'Bàn phím',
  watch: 'Đồng hồ',
  perfume: 'Nước hoa',
  headphone: 'Tai nghe',
};
const PARTICLE_COLORS = ['#ffe9ae', '#e08b97', '#b7dfc6'];

function wheelPoint(angle: number, radius: number) {
  const radians = angle * Math.PI / 180;
  return { x: 200 + radius * Math.sin(radians), y: 200 - radius * Math.cos(radians) };
}

function WheelSanta({ phase, still, onComplete }: {
  phase: SpinPhase;
  still: boolean;
  onComplete: () => void;
}) {
  const celebrating = phase === 'result';
  const contactDelay = SIU_CONTACT_MS / 1000;

  return (
    <div className="wheel-santa" aria-hidden="true">
      <SantaCelebration celebrating={celebrating} still={still} onComplete={onComplete} />

      {celebrating && (
        <>
          <motion.span
            className="wheel-siu font-serif"
            initial={still ? false : { opacity: 0, scale: 0.68, y: 12, rotate: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0, rotate: -8 }}
            transition={{ delay: still ? 0 : contactDelay, duration: still ? 0 : 0.32, ease: 'backOut' }}
          >
            SIU!
          </motion.span>
          {!still && PARTICLE_COLORS.flatMap((color, group) =>
            [0, 1, 2, 3].map((index) => {
              const angle = (group * 4 + index) * Math.PI / 6;
              const distance = 55 + index * 8;
              return (
                <motion.i
                  key={`${color}-${index}`}
                  className="wheel-confetti"
                  style={{ backgroundColor: color }}
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{
                    x: [0, Math.cos(angle) * distance],
                    y: [0, Math.sin(angle) * distance - 34, Math.sin(angle) * distance + 23],
                    opacity: [0, 1, 0],
                    scale: [0.7, 1, 0.8],
                    rotate: [0, 155 + index * 45],
                  }}
                  transition={{ delay: contactDelay, duration: 0.82, ease: 'easeOut' }}
                />
              );
            })
          )}
        </>
      )}
    </div>
  );
}

export const Act05GiftRoulette: React.FC<Act05Props> = ({
  isMobile = false,
  staticMode = false,
  showDeviceChrome = false,
  hasPreviewBar = false,
  onSpinComplete,
}) => {
  const [gift] = useState(resolveFixedGift);
  const [phase, setPhase] = useState<SpinPhase>('ready');
  const onSpinCompleteRef = useRef(onSpinComplete);
  onSpinCompleteRef.current = onSpinComplete;
  const reducedMotion = useReducedMotion() === true;
  const rimGradientId = useId();
  const snowPatternId = useId();
  const giftIndex = GIFTS.findIndex(({ id }) => id === gift.id);
  const result = phase === 'result';
  // The pointer stays at twelve o'clock. Rotate the center of the requested sector to it.
  const landingAngle = 5 * 360 + ((360 - giftIndex * SECTOR_ANGLE) % 360);
  const rotation = phase === 'ready' ? 0 : landingAngle;
  const spinTransition = { duration: reducedMotion ? 0 : 4.35, ease: [0.13, 0.65, 0.15, 1] as const };

  const completeCelebration = useCallback(() => onSpinCompleteRef.current?.(gift), [gift]);

  const spin = () => {
    if (staticMode || phase !== 'ready') return;
    setPhase(reducedMotion ? 'result' : 'spinning');
  };

  const rootClass = getScreenRootClass({ isMobile, staticMode, showDeviceChrome, hasPreviewBar });

  return (
    <div className={rootClass} data-scene="wheel" data-layout={isMobile ? 'compact' : 'wide'}>
      <AmbientSnow tint="gold" staticMode={staticMode || reducedMotion} />
      {showDeviceChrome && <PhoneStatusBar islandBgClass="bg-[#0B0608]" islandBorderClass="border-[#4A2530]" />}

      <div className="wheel-layout relative z-10 mx-auto flex w-full max-w-[1280px] flex-1 flex-col justify-between">
        <header className="scene-heading flex items-center justify-between gap-2">
          <span className="editorial-eyebrow text-[#FAD4DC]">05 / 07 · Vòng quay Giáng Sinh</span>
          <span className="shrink-0 text-xs font-medium text-[#F4D08A]">{result ? 'Đã chốt quà' : '1 lượt'}</span>
        </header>

        <div className="wheel-content my-auto">
          <h1 className="scene-title font-serif text-center font-semibold text-[#FFF6E5]">
            Quà đêm <em className="text-[#F4D08A]">Giáng Sinh</em>
          </h1>

          <div className="wheel-stage mx-auto">
            <div className="wheel-dial">
              <img className="wheel-wreath" src="/assets/wheel-wreath.webp" alt="" />
              <motion.div
                className="wheel-disc"
                aria-hidden="true"
                initial={false}
                animate={{ rotate: rotation }}
                transition={spinTransition}
                onAnimationComplete={() => {
                  if (phase === 'spinning') setPhase('result');
                }}
              >
                <svg className="wheel-face" viewBox="0 0 400 400" aria-hidden="true">
                  <defs>
                    <linearGradient id={rimGradientId} x1="0%" y1="0%" x2="82%" y2="100%">
                      <stop stopColor="#754821" />
                      <stop offset=".28" stopColor="#FFE8AA" />
                      <stop offset=".58" stopColor="#AF6E38" />
                      <stop offset=".8" stopColor="#FFF1C8" />
                      <stop offset="1" stopColor="#855529" />
                    </linearGradient>
                    <pattern id={snowPatternId} width="38" height="38" patternUnits="userSpaceOnUse">
                      <path d="M19 11v16m-7-12 14 8m-14 0 14-8" stroke="#FFF0C1" strokeWidth=".65" opacity=".37" />
                      <circle cx="5" cy="6" r="1" fill="#FFF0C1" opacity=".32" />
                      <circle cx="33" cy="33" r="1" fill="#FFF0C1" opacity=".25" />
                    </pattern>
                  </defs>
                  <circle cx="200" cy="200" r="196" fill={`url(#${rimGradientId})`} stroke="#ffe9aa" strokeWidth="1" />
                  <circle cx="200" cy="200" r="181" fill="#302018" stroke="#885627" strokeWidth="1" />
                  {GIFTS.map((item, index) => {
                    const start = wheelPoint(index * SECTOR_ANGLE - SECTOR_ANGLE / 2, 178);
                    const end = wheelPoint(index * SECTOR_ANGLE + SECTOR_ANGLE / 2, 178);
                    return (
                      <path
                        key={item.id}
                        d={`M200 200 L${start.x} ${start.y} A178 178 0 ${SECTOR_ANGLE > 180 ? 1 : 0} 1 ${end.x} ${end.y} Z`}
                        fill={result && index === giftIndex ? '#916232' : SECTOR_COLORS[index % SECTOR_COLORS.length]}
                        stroke={result && index === giftIndex ? '#FFE6A4' : '#E7BB72'}
                        strokeWidth="1.5"
                        className="wheel-sector"
                        style={{ opacity: result && index !== giftIndex ? 0.55 : 1 }}
                      />
                    );
                  })}
                  <circle cx="200" cy="200" r="176" fill={`url(#${snowPatternId})`} />
                  <circle cx="200" cy="200" r="177.5" fill="none" stroke="#FFE0A0" opacity=".64" />
                  {Array.from({ length: 30 }, (_, index) => {
                    const point = wheelPoint(index * 12, 188.5);
                    return <circle key={index} cx={point.x} cy={point.y} r="2.3" fill="#FFF0C1" stroke="#A97836" strokeWidth=".75" />;
                  })}
                </svg>

                {GIFTS.map((item, index) => {
                  const angle = index * SECTOR_ANGLE;
                  const point = wheelPoint(angle, 119);
                  return (
                    <motion.div
                      key={item.id}
                      className="wheel-sector-label"
                      initial={false}
                      animate={{ rotate: -rotation }}
                      transition={spinTransition}
                      style={{ left: `${point.x / 4}%`, top: `${point.y / 4}%`, opacity: result && index !== giftIndex ? 0.6 : 1 }}
                    >
                      <div className="wheel-sector-icon"><BoyfriendGiftIconSvg type={item.iconType} highlight /></div>
                      <span>{SECTOR_LABELS[item.iconType]}</span>
                    </motion.div>
                  );
                })}
              </motion.div>

              <svg className="wheel-pointer" viewBox="0 0 36 43" fill="none" aria-hidden="true">
                <path d="M18 41 2.5 14.5C-.2 9.8 5 2 18 2s18.2 7.8 15.5 12.5L18 41Z" fill="#F6D68C" stroke="#FFF2C8" strokeWidth="1.6" />
                <path d="m18 33-10-20a11 11 0 0 1 20 0L18 33Z" fill="#9D562B" />
                <circle cx="18" cy="12" r="4.1" fill="#FDEBC1" />
              </svg>

              <button
                type="button"
                className="btn-gold-primary wheel-spin-button"
                onClick={spin}
                disabled={staticMode}
                aria-disabled={phase !== 'ready'}
                aria-label={phase === 'ready' ? 'Quay quà' : result ? 'Đã chốt quà' : 'Đang quay quà'}
              >
                {result ? <span aria-hidden="true">✦</span> : phase === 'spinning' ? 'Đang quay' : 'Quay'}
              </button>
            </div>
            <WheelSanta phase={phase} still={staticMode || reducedMotion} onComplete={completeCelebration} />
          </div>

          <div className="wheel-status" role="status" aria-atomic="true">
            <AnimatePresence initial={false} mode="wait">
              <motion.div
                key={phase}
                initial={reducedMotion ? false : { opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: reducedMotion ? 0 : 0.18 }}
              >
                {result ? (
                  <>
                    <p className="text-xs font-medium text-[#F4D08A]">Quà của anh</p>
                    <p className="font-serif text-[#FFF6E5]">{gift.name}</p>
                  </>
                ) : <p>{phase === 'spinning' ? 'Vòng quay đang chọn quà…' : 'Bấm nút giữa vòng để quay quà.'}</p>}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {isMobile ? (
          showDeviceChrome && <PhoneHomeIndicator barClass="bg-[#6E3B49]" />
        ) : (
          <ActProgressFooter
            activeStep={5}
            label="05 / 07 · Vòng quay Giáng Sinh"
            inactiveDotClass="bg-[#4E2832]"
            textClass="text-[#C89AA3]"
          />
        )}
      </div>
    </div>
  );
};

import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ScreenCommonProps } from '../../types/christmas';
import { CrackedUnboxBoxSvg } from '../GiftVisuals';
import {
  ActProgressFooter,
  PhoneHomeIndicator,
  PhoneStatusBar,
  getScreenRootClass,
} from '../ScreenChrome';

interface Act06Props extends ScreenCommonProps {
  onUnboxComplete?: () => void;
}

export const Act06UnboxClimax: React.FC<Act06Props> = ({
  isMobile = false,
  staticMode = false,
  showDeviceChrome = false,
  hasPreviewBar = false,
  onUnboxComplete,
}) => {
  const [taps, setTaps] = useState(staticMode ? 2 : 0);
  const completeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (completeTimerRef.current !== null) {
        window.clearTimeout(completeTimerRef.current);
      }
    };
  }, []);

  const handleTap = () => {
    if (staticMode || taps >= 3) return;
    const next = taps + 1;
    setTaps(next);
    if (next >= 3) {
      if (completeTimerRef.current !== null) {
        window.clearTimeout(completeTimerRef.current);
      }
      completeTimerRef.current = window.setTimeout(() => {
        onUnboxComplete?.();
      }, 360);
    }
  };

  const rootClass = getScreenRootClass({
    isMobile,
    staticMode,
    showDeviceChrome,
    hasPreviewBar,
  });

  if (isMobile) {
    return (
      <div className={rootClass} data-scene="unbox" data-layout={isMobile ? 'compact' : 'wide'}>
        {showDeviceChrome && (
          <PhoneStatusBar
            islandBgClass="bg-[#090608]"
            islandBorderClass="border-[#473422]"
          />
        )}

        <div className="relative z-10 w-full max-w-[440px] mx-auto flex-1 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between mt-[4px]">
            <span className="editorial-eyebrow text-[#F4D08A]">
              06 / 07 · Mở hộp quà
            </span>
          </div>

          <div className="flex flex-col items-center my-auto">
            <motion.button
              type="button"
              onClick={handleTap}
              disabled={staticMode || taps >= 3}
              aria-label={`Chạm vào hộp quà để tháo nơ mở hộp (${Math.min(3, taps)} trên 3 chạm)`}
              whileTap={staticMode ? undefined : { scale: 0.94 }}
              animate={
                taps > 0 && !staticMode
                  ? { scale: [1, 1.04, 1], rotate: taps % 2 === 1 ? -1.5 : 1.5 }
                  : undefined
              }
              transition={{ duration: 0.24 }}
              className="unbox-object cursor-pointer mb-5 rounded-[28px] p-1"
            >
              <CrackedUnboxBoxSvg size={staticMode ? 260 : 225} taps={taps} />
            </motion.button>

            <h1 className="scene-title font-serif text-[clamp(21px,5.8vw,25px)] leading-[1.22] font-semibold text-[#FFF6E5] text-center mb-[14px]">
              Chạm 3 lần lên hộp quà<br />
              <span className="italic text-[#F4D08A]">để mở nơ nhé.</span>
            </h1>

            <div aria-live="polite" className="inline-flex items-center gap-[12px]">
              <div className="flex items-center gap-[8px]" aria-hidden="true">
                {[0, 1, 2].map((i) => (
                  <span
                    key={i}
                    className={`w-[10px] h-[10px] rounded-full inline-block transition-all ${
                      i < taps
                        ? 'bg-[#F4D08A] shadow-[0_0_10px_rgba(244,208,138,0.65)] scale-110'
                        : 'border border-[rgba(244,208,138,0.5)]'
                    }`}
                  />
                ))}
              </div>
              <span className="text-[12px] font-medium text-[#E8D7BA]">
                {taps >= 3 ? 'Đang bung nắp...' : `${Math.min(3, taps)} / 3`}
              </span>
            </div>
          </div>

          {showDeviceChrome ? (
            <PhoneHomeIndicator barClass="bg-[#6E5329]" />
          ) : (
            <div className="h-[4px]" />
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={rootClass} data-scene="unbox" data-layout={isMobile ? 'compact' : 'wide'}>
      <div className="relative z-10 w-full max-w-[1280px] mx-auto flex-1 flex flex-col justify-between gap-4">
        <div className="flex items-center justify-between gap-4 scene-heading">
          <span className="editorial-eyebrow text-[#F4D08A]">
            06 / 07 · Mở hộp quà
          </span>
        </div>

        <div className="flex flex-col items-center my-auto">
          <motion.button
            type="button"
            onClick={handleTap}
            disabled={staticMode || taps >= 3}
            aria-label={`Chạm vào hộp quà để tháo nơ mở hộp (${Math.min(3, taps)} trên 3 chạm)`}
            whileHover={staticMode ? undefined : { scale: 1.025 }}
            whileTap={staticMode ? undefined : { scale: 0.95 }}
            animate={
              taps > 0 && !staticMode
                ? { scale: [1, 1.04, 1], rotate: taps % 2 === 1 ? -1.5 : 1.5 }
                : undefined
            }
            transition={{ duration: 0.24 }}
            className="unbox-object cursor-pointer mb-6 rounded-[32px] p-1"
          >
            <CrackedUnboxBoxSvg size={staticMode ? 320 : 285} taps={taps} />
          </motion.button>

          <h1 className="scene-title font-serif text-[clamp(26px,2.8vw,38px)] leading-[1.18] font-semibold text-[#FFF6E5] text-center mb-[14px]">
            Chạm 3 lần lên hộp quà{' '}
            <span className="italic text-[#F4D08A]">để tháo nơ nhé.</span>
          </h1>

          <div aria-live="polite" className="inline-flex items-center gap-[12px]">
            <div className="flex items-center gap-[9px]" aria-hidden="true">
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className={`w-[11px] h-[11px] rounded-full inline-block transition-all ${
                    i < taps
                      ? 'bg-[#F4D08A] shadow-[0_0_12px_rgba(244,208,138,0.65)] scale-110'
                      : 'border border-[rgba(244,208,138,0.5)]'
                  }`}
                />
              ))}
            </div>
            <span className="text-[13px] font-medium text-[#E8D7BA]">
              {taps >= 3 ? 'Đang bung nắp hộp...' : `${Math.min(3, taps)} / 3`}
            </span>
          </div>
        </div>

        <ActProgressFooter
          activeStep={6}
          label="06 / 07 · Mở Hộp Quà"
          inactiveDotClass="bg-[#473422]"
          textClass="text-[#C7B08A]"
        />
      </div>
    </div>
  );
};

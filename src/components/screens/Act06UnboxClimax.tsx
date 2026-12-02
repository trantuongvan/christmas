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

  const stageBg =
    'radial-gradient(circle at 50% 42%, rgba(255, 226, 158, 0.28) 0%, rgba(89, 54, 24, 0.26) 36%, rgba(16, 10, 18, 1) 76%), #100A12';

  const rootClass = getScreenRootClass({
    isMobile,
    staticMode,
    showDeviceChrome,
    hasPreviewBar,
  });

  if (isMobile) {
    return (
      <div className={rootClass} style={{ background: stageBg }}>
        {showDeviceChrome && (
          <PhoneStatusBar
            islandBgClass="bg-[#090608]"
            islandBorderClass="border-[#473422]"
          />
        )}

        <div className="relative z-10 w-full max-w-[440px] mx-auto flex-1 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between mt-[4px]">
            <span className="text-[11px] font-semibold tracking-[0.14em] text-[#F4D08A]">
              06 / 07 · HỒI HỘP
            </span>
            <span className="px-[10px] py-[4px] rounded-full border border-[#D9A44E] bg-[#291C12] text-[10px] font-semibold text-[#FFE8B8]">
              Đã chốt quà!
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
              className="cursor-pointer mb-[10px] rounded-[28px] p-1"
            >
              <CrackedUnboxBoxSvg size={staticMode ? 255 : 215} taps={taps} />
            </motion.button>

            <h1 className="font-serif text-[clamp(20px,5.6vw,24px)] leading-[1.22] font-semibold text-[#FFF6E5] text-center mb-[8px]">
              Chạm 3 lần vào hộp quà<br />
              <span className="italic text-[#F4D08A]">để tháo nơ mở hộp!</span>
            </h1>

            <div
              aria-live="polite"
              className="inline-flex items-center gap-[12px] px-[20px] py-[8px] rounded-full border border-[#6E5329] bg-[#211610]"
            >
              <div className="flex items-center gap-[8px]" aria-hidden="true">
                {[0, 1, 2].map((i) => (
                  <span
                    key={i}
                    className={`w-[11px] h-[11px] rounded-full inline-block transition-colors ${
                      i < taps ? 'bg-[#F4D08A]' : 'border-[2px] border-[#F4D08A]'
                    }`}
                  />
                ))}
              </div>
              <span className="text-[12px] font-semibold text-[#FFF6E5]">
                {Math.min(3, taps)} / 3 Chạm
              </span>
            </div>
          </div>

          <div className="flex flex-col items-center gap-[10px]">
            <button
              type="button"
              onClick={handleTap}
              disabled={staticMode || taps >= 3}
              className="btn-gold-primary w-full min-h-[48px] py-[15px] rounded-full text-[14px] font-bold cursor-pointer"
            >
              {taps >= 3 ? 'Đang bung nắp hộp quà...' : 'Chạm mở hộp ngay'}
            </button>
            {showDeviceChrome && <PhoneHomeIndicator barClass="bg-[#6E5329]" />}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={rootClass} style={{ background: stageBg }}>
      <div className="relative z-10 w-full max-w-[1320px] mx-auto flex-1 flex flex-col justify-between gap-4">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div className="px-[16px] py-[7px] rounded-full border border-[#D9A44E] bg-[#291C12] text-[#F4D08A] text-[12px] font-semibold tracking-[0.14em]">
            ✦ ĐÃ CHỐT MÓN QUÀ ĐỊNH MỆNH
          </div>
          <div className="px-[16px] py-[7px] rounded-full border border-[#4A3826] bg-[#1F1713] text-[12px] text-[#E6CFA3]">
            2 giây vàng để bạn chuẩn bị quà thật trên tay
          </div>
        </div>

        <div className="flex flex-col items-center my-auto">
          <motion.button
            type="button"
            onClick={handleTap}
            disabled={staticMode || taps >= 3}
            aria-label={`Chạm vào hộp quà để tháo nơ mở hộp (${Math.min(3, taps)} trên 3 chạm)`}
            whileHover={staticMode ? undefined : { scale: 1.02 }}
            whileTap={staticMode ? undefined : { scale: 0.95 }}
            animate={
              taps > 0 && !staticMode
                ? { scale: [1, 1.04, 1], rotate: taps % 2 === 1 ? -1.5 : 1.5 }
                : undefined
            }
            transition={{ duration: 0.24 }}
            className="cursor-pointer mb-[10px] rounded-[32px] p-1"
          >
            <CrackedUnboxBoxSvg size={staticMode ? 320 : 275} taps={taps} />
          </motion.button>

          <h1 className="font-serif text-[clamp(26px,2.8vw,38px)] leading-[1.18] font-semibold text-[#FFF6E5] text-center mb-[10px]">
            Hộp quà đang rung lên rồi kìa anh ơi...
          </h1>
          <p className="text-[15.5px] text-[#F4D08A] font-medium mb-[20px]">
            Chạm 3 lần vào hộp quà để tháo nơ mở hộp!
          </p>

          <div className="flex items-center gap-[16px] flex-wrap justify-center">
            <div
              aria-live="polite"
              className="inline-flex items-center gap-[14px] px-[24px] py-[12px] rounded-full border border-[#6E5329] bg-[#211610]"
            >
              <div className="flex items-center gap-[10px]" aria-hidden="true">
                {[0, 1, 2].map((i) => (
                  <span
                    key={i}
                    className={`w-[13px] h-[13px] rounded-full inline-block transition-colors ${
                      i < taps ? 'bg-[#F4D08A]' : 'border-[2px] border-[#F4D08A]'
                    }`}
                  />
                ))}
              </div>
              <span className="text-[13px] font-semibold text-[#FFF6E5]">
                {Math.min(3, taps)} / 3 Chạm · {taps >= 3 ? 'Bung nắp!' : 'Sắp bung nắp!'}
              </span>
            </div>

            <button
              type="button"
              onClick={handleTap}
              disabled={staticMode || taps >= 3}
              className="btn-gold-primary min-h-[48px] px-[30px] py-[13px] rounded-full text-[14.5px] font-bold cursor-pointer"
            >
              {taps >= 3 ? 'Đang mở quà...' : 'Chạm mở hộp ngay'}
            </button>
          </div>
        </div>

        <ActProgressFooter
          activeStep={6}
          label="06 / 07 · Cao Trào Mở Hộp"
          hint="Chạm đủ 3 lần → Bùng sáng mở quà thật ngoài đời"
          inactiveDotClass="bg-[#473422]"
          textClass="text-[#C7B08A]"
        />
      </div>
    </div>
  );
};

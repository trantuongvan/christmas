import React, { useEffect, useRef, useState } from 'react';
import { COUPLE_META } from '../../config/christmasConfig';
import { ScreenCommonProps } from '../../types/christmas';
import { AmbientSnow } from '../AmbientSnow';
import { ArchedCabinDoorSvg } from '../GiftVisuals';
import {
  ActProgressFooter,
  PhoneHomeIndicator,
  PhoneStatusBar,
  getScreenRootClass,
} from '../ScreenChrome';

interface Act01Props extends ScreenCommonProps {
  onNext?: () => void;
}

export const Act01OutsideDoor: React.FC<Act01Props> = ({
  isMobile = false,
  staticMode = false,
  showDeviceChrome = false,
  hasPreviewBar = false,
  onNext,
}) => {
  const [holdProgress, setHoldProgress] = useState(0);
  const progressRef = useRef(0);
  const timerRef = useRef<number | null>(null);
  const pointerActiveRef = useRef(false);
  const autoKnockingRef = useRef(false);

  const clearKnockTimer = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  const resetHold = () => {
    pointerActiveRef.current = false;
    autoKnockingRef.current = false;
    clearKnockTimer();
    progressRef.current = 0;
    setHoldProgress(0);
  };

  const triggerAutoKnock = () => {
    if (staticMode || autoKnockingRef.current) return;
    clearKnockTimer();
    autoKnockingRef.current = true;
    timerRef.current = window.setInterval(() => {
      const next = Math.min(100, progressRef.current + 12);
      progressRef.current = next;
      setHoldProgress(next);
      if (next >= 100) {
        clearKnockTimer();
        autoKnockingRef.current = false;
        onNext?.();
      }
    }, 30);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (staticMode || e.button > 0) return;
    clearKnockTimer();
    autoKnockingRef.current = false;
    pointerActiveRef.current = true;
    progressRef.current = 0;
    setHoldProgress(0);
    timerRef.current = window.setInterval(() => {
      const next = Math.min(100, progressRef.current + 6);
      progressRef.current = next;
      setHoldProgress(next);
      if (next >= 100) {
        pointerActiveRef.current = false;
        clearKnockTimer();
        onNext?.();
      }
    }, 45);
  };

  const handlePointerUp = () => {
    if (!pointerActiveRef.current) return;
    pointerActiveRef.current = false;
    if (progressRef.current > 0 && progressRef.current < 100) {
      triggerAutoKnock();
    } else if (progressRef.current === 0) {
      triggerAutoKnock();
    }
  };

  const handlePointerAbort = () => {
    if (!pointerActiveRef.current) return;
    resetHold();
  };

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (staticMode) return;
    if (e.detail === 0 || (!pointerActiveRef.current && progressRef.current === 0 && !autoKnockingRef.current)) {
      triggerAutoKnock();
    }
  };

  useEffect(() => () => clearKnockTimer(), []);

  const stageBg =
    'radial-gradient(circle at 55% 52%, rgba(244, 179, 98, 0.20) 0%, rgba(25, 48, 92, 0.48) 38%, rgba(6, 11, 24, 1) 78%), #060B18';

  const rootClass = getScreenRootClass({
    isMobile,
    staticMode,
    showDeviceChrome,
    hasPreviewBar,
  });

  if (isMobile) {
    return (
      <div className={rootClass} style={{ background: stageBg }}>
        <AmbientSnow staticMode={staticMode} tint="blue" />

        {showDeviceChrome && (
          <PhoneStatusBar
            islandBgClass="bg-[#020408]"
            islandBorderClass="border-[#1E273B]"
          />
        )}

        <div className="relative z-10 w-full max-w-[440px] mx-auto flex-1 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2 mt-[4px] flex-wrap">
            <span className="text-[11px] font-semibold tracking-[0.16em] text-[#B8D4FF]">
              {COUPLE_META.brandTitle} · 24.12
            </span>
            <span className="px-[10px] py-[4px] rounded-full border border-[#2C3F69] bg-[#0D1830] text-[10px] text-[#DCE6FA]">
              ♫ {COUPLE_META.ambientTrack}
            </span>
          </div>

          <div className="flex flex-col items-center my-auto py-1">
            <div className="mb-[14px] scale-[0.9] sm:scale-100 origin-center">
              <ArchedCabinDoorSvg compact />
            </div>

            <div className="px-[12px] py-[4px] rounded-full border border-[#2A3D63] bg-[#0D1830] text-[#B8D4FF] text-[10px] tracking-[0.14em] font-medium mb-[8px] text-center">
              {COUPLE_META.dateBadge} · {COUPLE_META.weatherBadge}
            </div>

            <h1 className="font-serif text-[clamp(20px,5.6vw,26px)] leading-[1.2] font-semibold text-[#FFF6E5] text-center mb-[6px]">
              Đứng ngoài lạnh cóng rồi kìa,<br />
              <span className="italic text-[#F4D08A]">gõ cửa xem em cho vào không nào.</span>
            </h1>
            <p className="text-[12px] leading-[1.5] text-[#BDCBE3] text-center font-light max-w-[310px]">
              Đèn bên trong sáng rồi đấy, nhưng đừng tưởng đứng đợi là cửa tự mở nha anh trai.
            </p>
          </div>

          <div className="flex flex-col items-center gap-[10px]">
            <button
              type="button"
              data-cta="knock"
              onPointerDown={handlePointerDown}
              onPointerUp={handlePointerUp}
              onPointerLeave={handlePointerAbort}
              onPointerCancel={handlePointerAbort}
              onClick={handleClick}
              className="relative overflow-hidden w-full min-h-[54px] py-[12px] px-[20px] rounded-full border border-[#D9A44E] bg-[#1A1512] flex items-center justify-center gap-[12px] cursor-pointer transition-transform hover:scale-[1.01] active:scale-[0.98]"
              style={{ boxShadow: '0 0 32px rgba(244, 208, 138, 0.25)' }}
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 bg-[#F4D08A]/20 transition-[width] duration-75"
                style={{ width: `${holdProgress}%` }}
              />
              <div
                className="relative z-10 w-[34px] h-[34px] rounded-full flex items-center justify-center shrink-0"
                style={{
                  background: 'radial-gradient(circle, #F4D08A 0%, #C78C38 100%)',
                }}
              >
                <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                  <path
                    d="M10 3C6.8 3 4.5 5.5 4.5 8.8V11.2M10 6C8.3 6 7 7.4 7 9.2V12.5M10 9V14.5"
                    stroke="#1E1308"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
              <span className="relative z-10 text-[14px] font-bold text-[#FFF6E5]">
                Giữ để gõ cửa
              </span>
              {holdProgress > 0 && (
                <span className="relative z-10 text-[11px] font-semibold text-[#F4D08A]">
                  {holdProgress}%
                </span>
              )}
            </button>

            {showDeviceChrome && (
              <PhoneHomeIndicator barClass="bg-[#4F6185]" className="mt-[2px]" />
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={rootClass} style={{ background: stageBg }}>
      <AmbientSnow staticMode={staticMode} tint="blue" />

      <div className="relative z-10 w-full max-w-[1320px] mx-auto flex-1 flex flex-col justify-between gap-4">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-[12px]">
            <div className="w-[38px] h-[38px] rounded-full border border-[#2C3F69] bg-[#0D1830] flex items-center justify-center shrink-0">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path
                  d="M8 1L9.6 6.4L15 8L9.6 9.6L8 15L6.4 9.6L1 8L6.4 6.4L8 1Z"
                  fill="#F4D08A"
                />
              </svg>
            </div>
            <div>
              <div className="text-[13px] font-semibold tracking-[0.22em] text-[#FFF6E5]">
                {COUPLE_META.brandTitle}
              </div>
              <div className="text-[11px] text-[#8FA5CC]">{COUPLE_META.subtitle}</div>
            </div>
          </div>

          <div className="px-[16px] py-[8px] rounded-full border border-[#2B3E66] bg-[#0F1B34] flex items-center gap-[10px]">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
              <path
                d="M5 10.5V3.5L11.5 2V9"
                stroke="#F4D08A"
                strokeWidth="1.3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="3.5" cy="10.5" r="1.5" fill="#F4D08A" />
              <circle cx="10" cy="9" r="1.5" fill="#F4D08A" />
            </svg>
            <span className="text-[12px] text-[#DCE6FA]">{COUPLE_META.ambientTrack}</span>
            <span className="w-[6px] h-[6px] rounded-full bg-[#7BE0BE] inline-block" />
          </div>
        </div>

        <div className="flex flex-col lg:flex-row items-center justify-center gap-6 lg:gap-10 xl:gap-[84px] my-auto">
          <div className="w-full max-w-[500px] text-center lg:text-left">
            <div className="inline-flex items-center gap-[10px] px-[14px] py-[6px] rounded-full border border-[#2A3D63] bg-[#0D1830] text-[#B8D4FF] text-[11px] xl:text-[12px] tracking-[0.16em] font-medium mb-[14px] xl:mb-[20px]">
              <span>{COUPLE_META.dateBadge}</span>
              <span className="text-[#4F6899]">|</span>
              <span>{COUPLE_META.weatherBadge}</span>
            </div>

            <h1 className="font-serif text-[clamp(28px,3.2vw,46px)] leading-[1.16] font-semibold text-[#FFF6E5] mb-[14px] xl:mb-[18px]">
              Đứng ngoài lạnh cóng rồi kìa,<br />
              <span className="italic text-[#F4D08A]">gõ cửa xem em có cho vào không nào.</span>
            </h1>

            <p className="text-[14px] xl:text-[16px] leading-[1.65] text-[#BDCBE3] font-light mb-[22px] xl:mb-[30px]">
              Đèn trong nhà thắp sẵn rồi đó, cacao cũng pha xong luôn rồi. Nhưng mà cửa vẫn đang khóa xích nha — gõ thử xem ai ra tiếp anh nè.
            </p>

            <button
              type="button"
              data-cta="knock"
              onPointerDown={handlePointerDown}
              onPointerUp={handlePointerUp}
              onPointerLeave={handlePointerAbort}
              onPointerCancel={handlePointerAbort}
              onClick={handleClick}
              className="relative overflow-hidden inline-flex items-center gap-[16px] pl-[10px] pr-[28px] py-[10px] rounded-full border border-[#D9A44E] bg-[#1A1512] cursor-pointer transition-transform hover:scale-[1.02] active:scale-[0.98]"
              style={{ boxShadow: '0 0 38px rgba(244, 208, 138, 0.24)' }}
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 bg-[#F4D08A]/20 transition-[width] duration-75"
                style={{ width: `${holdProgress}%` }}
              />
              <div
                className="relative z-10 w-[46px] h-[46px] xl:w-[48px] xl:h-[48px] rounded-full flex items-center justify-center shrink-0"
                style={{
                  background: 'radial-gradient(circle, #F4D08A 0%, #C78C38 100%)',
                }}
              >
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                  <path
                    d="M10 3C6.8 3 4.5 5.5 4.5 8.8V11.2M10 6C8.3 6 7 7.4 7 9.2V12.5M10 9V14.5M13 6.8C14.5 7.9 15.5 9.6 15.5 11.8"
                    stroke="#1E1308"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
              <div className="relative z-10 text-left">
                <div className="text-[14.5px] xl:text-[15px] font-bold text-[#FFF6E5]">
                  Giữ để gõ cửa {holdProgress > 0 ? `(${holdProgress}%)` : ''}
                </div>
                <div className="text-[11px] text-[#D4B883]">
                  Nhấn hoặc giữ 1.2s để gọi em ra mở cửa
                </div>
              </div>
            </button>
          </div>

          <div className="shrink-0 scale-[0.86] lg:scale-95 xl:scale-100 origin-center">
            <ArchedCabinDoorSvg />
          </div>
        </div>

        <ActProgressFooter
          activeStep={1}
          label="01 / 07 · Ngưỡng Cửa Đêm Đông"
          hint="Gõ cửa xong sẽ chạm mặt “cô chủ giữ cửa”"
          inactiveDotClass="bg-[#2C3F69]"
          textClass="text-[#8FA5CC]"
          labelClass="text-[#DCE6FA]"
        />
      </div>
    </div>
  );
};

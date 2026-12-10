import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ScreenCommonProps } from '../../types/christmas';
import { UnifiedWaxLetter, WaxLetterStage } from '../animations/UnifiedWaxLetter';
import {
  ActProgressFooter,
  PhoneHomeIndicator,
  PhoneStatusBar,
  getScreenRootClass,
} from '../ScreenChrome';

interface Act03Props extends ScreenCommonProps {
  initialLetterStage?: 'sealed' | 'opened';
  onNext?: () => void;
}

export const Act03WaxLetter: React.FC<Act03Props> = ({
  isMobile = false,
  staticMode = false,
  showDeviceChrome = false,
  hasPreviewBar = false,
  initialLetterStage = 'sealed',
  onNext,
}) => {
  const [stage, setStage] = useState<WaxLetterStage>(initialLetterStage);
  const [foldLabel, setFoldLabel] = useState<string>(
    'Vuốt nếp gấp dọc giữa chính lá thư này...'
  );
  const openTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (openTimerRef.current) window.clearTimeout(openTimerRef.current);
    };
  }, []);

  const handleOpenSeal = () => {
    if (staticMode || stage !== 'sealed') return;
    setStage('opening');
    if (openTimerRef.current) window.clearTimeout(openTimerRef.current);
    openTimerRef.current = window.setTimeout(() => {
      setStage('opened');
    }, 1420);
  };

  const handleFoldAndFly = () => {
    if (staticMode || stage !== 'opened') return;
    setStage('folding');
  };

  const isSealedOrOpening = stage === 'sealed' || stage === 'opening';
  const isFolding = stage === 'folding';

  const rootClass = getScreenRootClass({
    isMobile,
    staticMode,
    showDeviceChrome,
    hasPreviewBar,
    mobilePadClass: 'px-[16px] py-[12px]',
    desktopPadYClass: 'xl:px-[64px] pt-5 xl:pt-8',
  });

  // ── MOBILE LAYOUT ───────────────────────────────────────────────────────────
  if (isMobile) {
    return (
      <div className={rootClass} data-scene="letter" data-layout={isMobile ? 'compact' : 'wide'}>
        {showDeviceChrome && (
          <PhoneStatusBar
            islandBgClass="bg-[#070305]"
            islandBorderClass="border-[#3B1823]"
          />
        )}

        <div className="relative z-10 w-full max-w-[440px] mx-auto flex-1 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between gap-2 mt-[2px]">
            <div className="flex items-center gap-2.5">
              <div className="w-[32px] h-[32px] rounded-[7px] bg-[#FAF3E6] p-[2px] shadow-md -rotate-3 shrink-0">
                <img
                  src="/assets/couple-memory.jpg"
                  alt="Hai đứa mình"
                  className="w-full h-full rounded-[5px] object-cover"
                />
              </div>
              <span className="editorial-eyebrow text-[#FAD4DC]">
                03 / 07 · Trong phòng ấm
              </span>
            </div>

            <span className="text-[11px] text-[#E8C8B4]/80 shrink-0">
              24°C
            </span>
          </div>

          <motion.div
            animate={{ opacity: isFolding ? 0.25 : 1 }}
            transition={{ duration: 0.35 }}
            className="text-center px-1"
          >
            <h1 className="scene-title font-serif text-[21px] leading-[1.2] font-semibold text-[#FFF6E5]">
              {isSealedOrOpening ? (
                <>
                  Vào nhà rồi nè,{' '}
                  <span className="italic text-[#F4D08A]">mở thư chờ anh nhé.</span>
                </>
              ) : (
                <>
                  Qua ải rồi nè,{' '}
                  <span className="italic text-[#F4D08A]">đọc thư nhỏ của em đi.</span>
                </>
              )}
            </h1>
            {stage === 'sealed' && (
              <p className="text-[14px] leading-relaxed text-[#DFC4CA] mt-2">
                Chạm dấu sáp đỏ trên phong bì để mở.
              </p>
            )}
          </motion.div>

          {/* SINGLE CONTINUOUS ENVELOPE & LETTER STAGE */}
          <div className="my-auto flex items-center justify-center overflow-visible">
            <UnifiedWaxLetter
              stage={stage}
              isMobile
              staticMode={staticMode}
              onOpenSeal={handleOpenSeal}
              onFlightComplete={onNext}
              onFoldStageChange={setFoldLabel}
            />
          </div>

          {/* Bottom CTA / Live Origami Fold Indicator */}
          <div className="flex flex-col items-center gap-[10px]">
            {stage === 'sealed' ? (
              <div className="min-h-[36px]" />
            ) : stage === 'opening' ? (
              <div className="text-center text-[12px] font-medium text-[#FFE8B8]/90 py-[10px]">
                Đang bật dấu sáp &amp; rút thư...
              </div>
            ) : isFolding ? (
              <motion.div
                key={foldLabel}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22 }}
                className="w-full py-[11px] px-4 rounded-full border border-[rgba(244,208,138,0.28)] bg-[#190C11]/82 backdrop-blur-md text-center text-[12px] font-medium text-[#F5E6C4] flex items-center justify-center gap-2"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#F5D77E] animate-ping shrink-0" />
                <span>{foldLabel}</span>
              </motion.div>
            ) : (
              <button
                type="button"
                onClick={handleFoldAndFly}
                className="btn-gold-primary w-full min-h-[48px] py-[13.5px] rounded-full text-[13.5px] font-bold cursor-pointer"
              >
                Gấp máy bay &amp; Thắp cây thông
              </button>
            )}
            {showDeviceChrome && <PhoneHomeIndicator barClass="bg-[#6E3B49]" />}
          </div>
        </div>
      </div>
    );
  }

  // ── DESKTOP LAYOUT ──────────────────────────────────────────────────────────
  return (
    <div className={rootClass} data-scene="letter" data-layout={isMobile ? 'compact' : 'wide'}>
      <svg
        className="absolute top-0 left-0 w-full pointer-events-none opacity-65"
        width="1440"
        height="130"
        viewBox="0 0 1440 130"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M0 24C240 88 470 88 720 30C970 88 1200 88 1440 24"
          stroke="#6E4F3A"
          strokeWidth="1.2"
        />
        {[120, 260, 410, 560, 880, 1030, 1180, 1320].map((cx, idx) => (
          <g key={cx}>
            <circle
              cx={cx}
              cy={idx % 2 === 0 ? 54 : 70}
              r="12"
              fill="#F4D08A"
              fillOpacity="0.14"
            />
            <circle cx={cx} cy={idx % 2 === 0 ? 54 : 70} r="4" fill="#FFF2CE" />
          </g>
        ))}
      </svg>

      <div className="relative z-10 w-full max-w-[1280px] mx-auto flex-1 flex flex-col justify-between gap-4">
        <div className="flex items-center justify-between gap-3 scene-heading">
          <span className="editorial-eyebrow text-[#F4D08A]">
            03 / 07 · Bên lò sưởi ấm
          </span>
          <span className="text-[12px] text-[#E6C2CA]/80">
            {isFolding ? 'Đang gấp lá thư thành máy bay' : '24°C'}
          </span>
        </div>

        <div className="flex flex-col lg:flex-row items-center justify-center gap-8 lg:gap-12 xl:gap-[76px] my-auto overflow-visible">
          <motion.div
            animate={{ opacity: isFolding ? 0.2 : 1, x: isFolding ? -18 : 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-[400px] flex flex-col gap-5 xl:gap-[24px] items-center lg:items-start"
          >
            <div className="w-[152px] xl:w-[196px] rounded-[10px] bg-[#FAF3E6] p-[10px] xl:p-[12px] pb-[16px] xl:pb-[18px] shadow-2xl -rotate-3">
              <div className="w-full h-[140px] xl:h-[184px] rounded-[6px] overflow-hidden mb-[8px]">
                <img
                  src="/assets/couple-memory.jpg"
                  alt="Ảnh kỷ niệm hai đứa"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="font-script text-[18px] xl:text-[20px] text-[#4A1722] text-center">
                Hai đứa mình ♥
              </div>
            </div>

            <div className="text-center lg:text-left">
              <h1 className="scene-title font-serif text-[clamp(26px,2.8vw,38px)] leading-[1.2] font-semibold text-[#FFF6E5] mb-[10px]">
                {isSealedOrOpening ? (
                  <>
                    Có bức thư niêm phong,<br />
                    <span className="italic text-[#F4D08A]">tự tay anh kéo ra nhé.</span>
                  </>
                ) : (
                  <>
                    Qua ải rồi nè,<br />
                    <span className="italic text-[#F4D08A]">đọc bức thư nhỏ của em đi.</span>
                  </>
                )}
              </h1>
              <p className="text-[14.5px] leading-[1.65] text-[#DFC4CA]/85 font-light max-w-[360px]">
                {isSealedOrOpening
                  ? 'Chạm dấu sáp đỏ trên phong bì để rút lá thư ra.'
                  : 'Viết ngắn gọn kiểu em thôi, đọc xong mình thắp cây thông.'}
              </p>
            </div>
          </motion.div>

          {/* Right Single Continuous Envelope -> Letter -> Origami Plane Stage */}
          <div className="w-full max-w-[540px] flex flex-col items-center overflow-visible">
            <UnifiedWaxLetter
              stage={stage}
              isMobile={false}
              staticMode={staticMode}
              onOpenSeal={handleOpenSeal}
              onFlightComplete={onNext}
              onFoldStageChange={setFoldLabel}
            />

            <div className="mt-[10px] min-h-[52px] flex items-center justify-center">
              {stage === 'sealed' ? (
                <div className="h-[1px]" />
              ) : stage === 'opening' ? (
                <span className="text-[13px] font-medium text-[#FFE8B8]/90">
                  Đang bật dấu sáp &amp; rút thư...
                </span>
              ) : isFolding ? (
                <motion.div
                  key={foldLabel}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.22 }}
                  className="inline-flex items-center gap-2.5 rounded-full border border-[rgba(244,208,138,0.28)] bg-[#1B0D13]/85 backdrop-blur-md px-5 py-2.5 text-[13px] font-medium text-[#F5E6C4] shadow-xl"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-[#F5D77E] animate-ping" />
                  <span>{foldLabel}</span>
                </motion.div>
              ) : (
                <button
                  type="button"
                  onClick={handleFoldAndFly}
                  className="btn-gold-primary min-h-[48px] px-[34px] py-[13.5px] rounded-full text-[14.5px] font-bold cursor-pointer"
                >
                  Gấp máy bay &amp; Thắp cây thông
                </button>
              )}
            </div>
          </div>
        </div>

        <ActProgressFooter
          activeStep={3}
          label="03 / 07 · Bức Thư Dấu Sáp"
          inactiveDotClass="bg-[#5C2B37]"
          textClass="text-[#C89AA3]"
          labelClass="text-[#FAF3E6]"
        />
      </div>
    </div>
  );
};

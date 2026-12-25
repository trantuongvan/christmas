import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ScreenCommonProps } from '../../types/christmas';
import { UnifiedWaxLetter, WaxLetterStage } from '../animations/UnifiedWaxLetter';
import {
  ActProgress,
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
              <ActProgress activeStep={3} />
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
                  Chuyên mục{' '}
                  <span className="italic text-[#F4D08A]">mở thư</span>
                </>
              ) : (
                <span className="italic text-[#F4D08A]">Đọc đê</span>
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
            />
          </div>

          {/* Bottom CTA */}
          <div className="flex min-h-[48px] flex-col items-center gap-[10px]">
            {stage === 'sealed' ? (
              <div className="min-h-[36px]" />
            ) : stage === 'opening' ? (
              <div className="text-center text-[12px] font-medium text-[#FFE8B8]/90 py-[10px]">
                Đang bật dấu sáp &amp; rút thư...
              </div>
            ) : isFolding ? null : (
              <button
                type="button"
                onClick={handleFoldAndFly}
                className="btn-gold-primary w-full min-h-[48px] py-[13.5px] rounded-full text-[13.5px] font-bold cursor-pointer"
              >
                Let&apos;s go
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
          <ActProgress activeStep={3} />
          <span className="text-[12px] text-[#E6C2CA]/80">
            24°C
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
                    Chuyên mục{' '}
                    <span className="italic text-[#F4D08A]">mở thư</span>
                  </>
                ) : (
                  <span className="italic text-[#F4D08A]">Đọc đê</span>
                )}
              </h1>
              {isSealedOrOpening && (
                <p className="text-[14.5px] leading-[1.65] text-[#DFC4CA]/85 font-light max-w-[360px]">
                  Chạm dấu sáp đỏ trên phong bì để rút lá thư ra.
                </p>
              )}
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
            />

            <div className="mt-[10px] min-h-[52px] flex items-center justify-center">
              {stage === 'sealed' ? (
                <div className="h-[1px]" />
              ) : stage === 'opening' ? (
                <span className="text-[13px] font-medium text-[#FFE8B8]/90">
                  Đang bật dấu sáp &amp; rút thư...
                </span>
              ) : isFolding ? null : (
                <button
                  type="button"
                  onClick={handleFoldAndFly}
                  className="btn-gold-primary min-h-[48px] px-[34px] py-[13.5px] rounded-full text-[14.5px] font-bold cursor-pointer"
                >
                  Let&apos;s go
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

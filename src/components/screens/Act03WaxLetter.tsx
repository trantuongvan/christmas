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

  const stageBg =
    'radial-gradient(circle at 52% 48%, rgba(244, 179, 98, 0.22) 0%, rgba(158, 31, 52, 0.28) 40%, rgba(24, 10, 16, 1) 80%), #180A10';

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
      <div className={rootClass} style={{ background: stageBg }}>
        {showDeviceChrome && (
          <PhoneStatusBar
            islandBgClass="bg-[#070305]"
            islandBorderClass="border-[#3B1823]"
          />
        )}

        <div className="relative z-10 w-full max-w-[440px] mx-auto flex-1 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between gap-2 mt-[2px]">
            <div className="flex items-center gap-2">
              <div className="w-[34px] h-[34px] rounded-[8px] bg-[#FAF3E6] p-[2px] shadow-md -rotate-3 shrink-0">
                <img
                  src="/assets/couple-memory.jpg"
                  alt="Hai đứa mình"
                  className="w-full h-full rounded-[6px] object-cover"
                />
              </div>
              <div className="leading-tight">
                <span className="block text-[10px] font-semibold tracking-[0.14em] text-[#FAD4DC]">
                  03 / 07 · TRONG PHÒNG ẤM
                </span>
                <span className="font-script text-[13px] text-[#F4D08A]">
                  Hai đứa mình ♥
                </span>
              </div>
            </div>

            <span className="px-[10px] py-[4px] rounded-full border border-[#542836] bg-[#28121B] text-[10px] text-[#F4D08A] shrink-0">
              24°C Cạnh lò sưởi
            </span>
          </div>

          <motion.div
            animate={{ opacity: isFolding ? 0.2 : 1 }}
            transition={{ duration: 0.35 }}
            className="text-center px-1"
          >
            <h1 className="font-serif text-[21px] leading-[1.2] font-semibold text-[#FFF6E5]">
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
            <p className="text-[11.5px] text-[#DFC4CA] font-light mt-[3px]">
              {stage === 'sealed' && 'Chạm dấu sáp đỏ để rút bức thư từ bên trong ra nhé!'}
              {stage === 'opening' && 'Đang bật dấu sáp & nhẹ nhàng rút thư ra...'}
              {stage === 'opened' && 'Đọc xong thì gấp chính lá thư này thành máy bay nhé!'}
              {stage === 'folding' && 'Chính lá thư vừa đọc đang tự gấp lại thành máy bay...'}
            </p>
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

          {/* Bottom CTA / Live Origami Fold Pill */}
          <div className="flex flex-col items-center gap-[10px]">
            {isSealedOrOpening ? (
              <button
                type="button"
                onClick={handleOpenSeal}
                disabled={stage === 'opening'}
                className="btn-surface-secondary w-full min-h-[48px] py-[13.5px] rounded-full border-[#D9A44E] bg-[#2D141D] text-[#FFF6E5] text-[13.5px] font-bold cursor-pointer disabled:opacity-70"
                style={{ boxShadow: '0 0 28px rgba(244, 208, 138, 0.22)' }}
              >
                {stage === 'opening' ? 'Đang mở dấu sáp...' : 'Chạm dấu sáp mở thư'}
              </button>
            ) : isFolding ? (
              <motion.div
                key={foldLabel}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22 }}
                className="w-full py-[12px] px-4 rounded-full border border-[#E5C158]/45 bg-[#190C11]/90 backdrop-blur-md text-center text-[12px] font-medium text-[#F5E6C4] flex items-center justify-center gap-2 shadow-lg"
              >
                <span className="h-2 w-2 rounded-full bg-[#F5D77E] animate-ping shrink-0" />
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
    <div className={rootClass} style={{ background: stageBg }}>
      <svg
        className="absolute top-0 left-0 w-full pointer-events-none"
        width="1440"
        height="130"
        viewBox="0 0 1440 130"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M0 24C240 88 470 88 720 30C970 88 1200 88 1440 24"
          stroke="#6E4F3A"
          strokeWidth="1.5"
        />
        {[120, 260, 410, 560, 880, 1030, 1180, 1320].map((cx, idx) => (
          <g key={cx}>
            <circle
              cx={cx}
              cy={idx % 2 === 0 ? 54 : 70}
              r="14"
              fill="#F4D08A"
              fillOpacity="0.16"
            />
            <circle cx={cx} cy={idx % 2 === 0 ? 54 : 70} r="4.5" fill="#FFF2CE" />
          </g>
        ))}
      </svg>

      <div className="relative z-10 w-full max-w-[1320px] mx-auto flex-1 flex flex-col justify-between gap-4">
        <div className="flex items-center justify-center lg:justify-between gap-3 flex-wrap">
          <div className="px-[14px] py-[6px] rounded-full border border-[#522835] bg-[#261119] text-[#F4D08A] text-[12px] font-semibold tracking-[0.14em]">
            ĐÃ QUA ẢI GIỮ CỬA · BÊN LÒ SƯỞI ẤM ÁP
          </div>
          <div className="px-[16px] py-[8px] rounded-full border border-[#522835] bg-[#261119] text-[12px] text-[#FAD4DC] flex items-center gap-[8px]">
            <span className="w-[7px] h-[7px] rounded-full bg-[#F4D08A] inline-block" />
            <span>
              {isSealedOrOpening
                ? 'Phong thư còn nguyên niêm phong'
                : isFolding
                  ? 'Đang gấp chính lá thư thành máy bay giấy'
                  : '24°C · Thư viết riêng cho anh'}
            </span>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row items-center justify-center gap-6 lg:gap-10 xl:gap-[76px] my-auto overflow-visible">
          <motion.div
            animate={{ opacity: isFolding ? 0.2 : 1, x: isFolding ? -18 : 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-[410px] flex flex-col gap-4 xl:gap-[24px]"
          >
            <div className="flex items-center justify-center lg:justify-start gap-[14px] xl:gap-[18px]">
              <div className="w-[152px] xl:w-[205px] rounded-[10px] bg-[#FAF3E6] p-[10px] xl:p-[12px] pb-[16px] xl:pb-[20px] shadow-2xl -rotate-3 shrink-0">
                <div className="w-full h-[140px] xl:h-[192px] rounded-[6px] overflow-hidden mb-[8px]">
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

              <div className="w-[156px] xl:w-[164px] rounded-[14px] border border-[#542836] bg-[#241119] p-[12px] xl:p-[14px] rotate-2">
                <div className="text-[10px] uppercase tracking-[0.14em] text-[#F4D08A] font-semibold mb-[6px]">
                  {isSealedOrOpening ? 'Bí mật bên trong' : 'Bước tiếp theo'}
                </div>
                <div className="font-script text-[17px] xl:text-[19px] leading-[1.35] text-[#FFF6E5]">
                  {isSealedOrOpening
                    ? '“Bấm vỡ dấu sáp đỏ để tự tay rút lá thư ra nha!”'
                    : '“Gấp chính lá thư này thành máy bay bay sang cây thông!”'}
                </div>
              </div>
            </div>

            <div className="text-center lg:text-left">
              <h1 className="font-serif text-[clamp(26px,2.8vw,38px)] leading-[1.2] font-semibold text-[#FFF6E5] mb-[8px]">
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
              <p className="text-[15px] leading-[1.65] text-[#DFC4CA] font-light">
                Không sến súa quá đâu, đúng kiểu con gái tomboy của anh viết thôi.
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

            <div className="mt-[12px] min-h-[52px] flex items-center justify-center">
              {isSealedOrOpening ? (
                <button
                  type="button"
                  onClick={handleOpenSeal}
                  disabled={stage === 'opening'}
                  className="btn-surface-secondary min-h-[48px] px-[34px] py-[14px] rounded-full border-[#D9A44E] bg-[#2B151D] text-[#FFF6E5] text-[14.5px] font-bold cursor-pointer disabled:opacity-70"
                  style={{ boxShadow: '0 0 32px rgba(244, 208, 138, 0.24)' }}
                >
                  {stage === 'opening' ? 'Đang mở dấu sáp...' : 'Chạm dấu sáp mở thư'}
                </button>
              ) : isFolding ? (
                <motion.div
                  key={foldLabel}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.22 }}
                  className="inline-flex items-center gap-2.5 rounded-full border border-[#E5C158]/45 bg-[#1B0D13]/90 backdrop-blur-md px-5 py-2.5 text-[13px] font-medium text-[#F5E6C4] shadow-xl"
                >
                  <span className="h-2 w-2 rounded-full bg-[#F5D77E] animate-ping" />
                  <span>{foldLabel}</span>
                </motion.div>
              ) : (
                <button
                  type="button"
                  onClick={handleFoldAndFly}
                  className="btn-gold-primary min-h-[48px] px-[34px] py-[14px] rounded-full text-[14.5px] font-bold cursor-pointer"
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
          hint="Khi bấm tiếp, chính lá thư này sẽ tự gấp thành máy bay bay sang cây thông"
          inactiveDotClass="bg-[#5C2B37]"
          textClass="text-[#C89AA3]"
          labelClass="text-[#FAF3E6]"
        />
      </div>
    </div>
  );
};

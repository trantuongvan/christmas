import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { QUIZ_QUESTIONS } from '../../config/christmasConfig';
import { ScreenCommonProps } from '../../types/christmas';
import { DoorOpenSequence } from '../animations/DoorOpenSequence';
import {
  ActProgressFooter,
  PhoneHomeIndicator,
  PhoneStatusBar,
  getScreenRootClass,
} from '../ScreenChrome';

interface Act02Props extends ScreenCommonProps {
  initialQuizMode?: 'question' | 'wrong' | 'door-open';
  onPass?: () => void;
}

export const Act02GatekeeperQuiz: React.FC<Act02Props> = ({
  isMobile = false,
  staticMode = false,
  showDeviceChrome = false,
  hasPreviewBar = false,
  initialQuizMode = 'question',
  onPass,
}) => {
  const [questionIdx, setQuestionIdx] = useState(staticMode ? 1 : 0);
  const [quizMode, setQuizMode] = useState<
    'question' | 'wrong' | 'passed' | 'door-open'
  >(initialQuizMode);
  const [selectedWrongIdx, setSelectedWrongIdx] = useState<number | null>(
    initialQuizMode === 'wrong' ? 0 : null
  );
  const [unlockedCount, setUnlockedCount] = useState(
    initialQuizMode === 'door-open' ? 4 : staticMode ? 1 : 0
  );
  const advanceTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (advanceTimerRef.current !== null) {
        window.clearTimeout(advanceTimerRef.current);
      }
    };
  }, []);

  const currentQ = QUIZ_QUESTIONS[questionIdx];

  const handleOptionClick = (idx: number) => {
    if (staticMode || quizMode === 'door-open' || quizMode === 'passed') return;
    if (idx === currentQ.correctIndex) {
      setQuizMode('passed');
      const nextUnlocked = questionIdx + 1;
      setUnlockedCount(nextUnlocked);
      if (advanceTimerRef.current !== null) {
        window.clearTimeout(advanceTimerRef.current);
      }
      advanceTimerRef.current = window.setTimeout(() => {
        if (questionIdx < QUIZ_QUESTIONS.length - 1) {
          setQuestionIdx((prev) => prev + 1);
          setQuizMode('question');
          setSelectedWrongIdx(null);
        } else {
          setQuizMode('door-open');
        }
      }, 850);
    } else {
      setSelectedWrongIdx(idx);
      setQuizMode('wrong');
    }
  };

  const handleRetry = () => {
    if (staticMode) return;
    setQuizMode('question');
    setSelectedWrongIdx(null);
  };

  const chibiImg =
    quizMode === 'wrong'
      ? '/assets/chibi-pout.png'
      : quizMode === 'passed'
        ? '/assets/chibi-wink.png'
        : quizMode === 'door-open'
          ? '/assets/chibi-door-open.png'
          : '/assets/chibi-peek.png';

  const stageBg =
    quizMode === 'wrong'
      ? 'radial-gradient(circle at 38% 46%, rgba(196, 43, 69, 0.28) 0%, rgba(42, 16, 28, 0.9) 45%, rgba(17, 10, 16, 1) 82%), #110A10'
      : quizMode === 'door-open'
        ? 'radial-gradient(circle at 50% 42%, rgba(255, 214, 138, 0.34) 0%, rgba(112, 42, 34, 0.45) 45%, rgba(16, 8, 13, 1) 84%), #10080D'
        : 'radial-gradient(circle at 34% 48%, rgba(244, 179, 98, 0.22) 0%, rgba(110, 25, 45, 0.34) 44%, rgba(19, 10, 17, 1) 82%), #130A11';

  const renderPadlocks = (compact = false) => (
    <div className="flex items-center gap-[6px]">
      {[0, 1, 2, 3].map((i) => {
        const unlocked = i < unlockedCount;
        return (
          <div
            key={i}
            aria-label={unlocked ? `Khóa ${i + 1} đã mở` : `Khóa ${i + 1} đang đóng`}
            className={`rounded-full flex items-center justify-center border ${
              compact ? 'w-[24px] h-[24px] text-[11px]' : 'w-[30px] h-[30px] text-[12px]'
            } ${
              unlocked
                ? 'border-[#F4D08A] bg-[#3B2A14] text-[#F4D08A]'
                : 'border-[#4D2A37] bg-[#241219] text-[#9E7883]'
            }`}
          >
            {unlocked ? '🔓' : '🔒'}
          </div>
        );
      })}
    </div>
  );

  // ── FULL-SCREEN DOOR-OPEN TRANSITION (02C) ──────────────────────────────────
  if (quizMode === 'door-open') {
    const doorRootClass = staticMode
      ? 'relative w-full h-full flex flex-col justify-between overflow-hidden'
      : showDeviceChrome
        ? 'relative w-full h-full flex flex-col justify-between overflow-y-auto overflow-x-hidden'
        : 'relative w-full min-h-[100dvh] flex flex-col justify-between overflow-y-auto overflow-x-hidden';

    return (
      <div className={doorRootClass} style={{ background: stageBg }}>
        <div
          className={`relative z-30 w-full shrink-0 ${
            isMobile ? 'px-[18px] pt-[12px]' : 'max-w-[1320px] mx-auto px-6 md:px-10 xl:px-[64px] pt-5 xl:pt-6'
          }`}
        >
          {isMobile && showDeviceChrome && (
            <PhoneStatusBar
              islandBgClass="bg-[#090408]"
              islandBorderClass="border-[#3B1E2A]"
              className="mb-[10px]"
            />
          )}

          <div className="flex items-center justify-between gap-3 flex-wrap">
            <span className="px-[14px] py-[6px] rounded-full border border-[#D9A44E] bg-[#241315]/90 text-[#F4D08A] text-[10.5px] sm:text-[11px] font-bold tracking-[0.14em]">
              4/4 MẬT MÃ CHÍNH XÁC · RÚT XÍCH CỬA
            </span>
            {!isMobile && renderPadlocks(false)}
          </div>
        </div>

        <DoorOpenSequence
          isMobile={isMobile}
          staticMode={staticMode}
          showDeviceChrome={showDeviceChrome}
          hasPreviewBar={hasPreviewBar}
          onEnterHouse={onPass}
        />

        {isMobile && showDeviceChrome && (
          <PhoneHomeIndicator barClass="bg-[#8D6B4A]" className="pb-[10px]" />
        )}
      </div>
    );
  }

  const rootClass = getScreenRootClass({
    isMobile,
    staticMode,
    showDeviceChrome,
    hasPreviewBar,
    mobilePadClass: 'px-[16px] py-[12px]',
  });

  // ── MOBILE QUIZ LAYOUT ──────────────────────────────────────────────────────
  if (isMobile) {
    return (
      <div className={rootClass} style={{ background: stageBg }}>
        {showDeviceChrome && (
          <PhoneStatusBar
            islandBgClass="bg-[#090408]"
            islandBorderClass="border-[#3B1E2A]"
          />
        )}

        <div className="relative z-10 w-full max-w-[440px] mx-auto flex-1 flex flex-col justify-between gap-2.5">
          <div className="flex items-center justify-between gap-2 mt-[4px] flex-wrap">
            <span className="px-[10px] py-[4px] rounded-full border border-[#522938] bg-[#26111B] text-[10px] font-semibold tracking-[0.12em] text-[#FAD4DC]">
              02 / 07 · ẢI GIỮ CỬA
            </span>
            {renderPadlocks(true)}
          </div>

          <div className="flex flex-col items-center my-auto py-1">
            <div
              className="relative w-[clamp(132px,36vw,180px)] aspect-square rounded-[26px] border-[2px] border-[#D9A44E] overflow-hidden bg-[#170D14] mb-[12px]"
              style={{ boxShadow: '0 0 36px rgba(244, 208, 138, 0.24)' }}
            >
              <img
                src={chibiImg}
                alt="Chibi tomboy giữ cửa"
                className="w-full h-full object-cover"
              />
              <div className="absolute top-[8px] left-[8px] px-[8px] py-[3px] rounded-full bg-[#1C0E14] border border-[#6E4F33] text-[9.5px] font-semibold text-[#F4D08A]">
                Xích cửa đang móc
              </div>
            </div>

            {quizMode === 'wrong' ? (
              <div className="w-full rounded-[20px] border-[1.5px] border-[#D94B64] bg-[#281018] p-[16px] text-center">
                <div className="text-[11px] font-bold tracking-[0.14em] text-[#FF9BAE] uppercase mb-[8px]">
                  CHỌN SAI RỒI ANH ƠI 😤
                </div>
                <h1 className="font-serif text-[19px] leading-[1.35] text-[#FFF6E5] font-semibold mb-[12px]">
                  {currentQ.wrongSass}
                </h1>
                <div className="text-[12px] text-[#E6B8C2] mb-[14px]">
                  Cửa vẫn đang khóa xích chặt lắm nha. Nghĩ kỹ lại coi nào!
                </div>
                <button
                  type="button"
                  onClick={handleRetry}
                  className="btn-gold-primary w-full min-h-[46px] py-[12px] rounded-full text-[13.5px] font-bold cursor-pointer"
                >
                  Thử chọn lại ngay
                </button>
              </div>
            ) : (
              <div className="w-full">
                <div className="flex items-center justify-between mb-[5px] gap-2">
                  <span className="text-[10px] font-bold tracking-[0.14em] text-[#F4D08A]">
                    {currentQ.badge}
                  </span>
                  <span className="text-[11px] text-[#FAD4DC] shrink-0">
                    {unlockedCount}/4 đã mở
                  </span>
                </div>

                <h1 className="font-serif text-[16.5px] sm:text-[17.5px] leading-[1.3] font-semibold text-[#FFF6E5] mb-[10px]">
                  {quizMode === 'passed' ? currentQ.rightPraise : currentQ.question}
                </h1>

                <div className="flex flex-col gap-[8px]">
                  {currentQ.options.map((opt, idx) => {
                    const isCorrect = idx === currentQ.correctIndex;
                    const showWin = quizMode === 'passed' && isCorrect;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleOptionClick(idx)}
                        className={`w-full min-h-[46px] px-[12px] py-[10px] rounded-[13px] border text-left text-[12px] sm:text-[12.5px] font-medium flex items-center justify-between gap-2 cursor-pointer transition-all active:scale-[0.99] ${
                          showWin
                            ? 'border-[#7BE0BE] bg-[#13382D] text-[#FFF6E5]'
                            : 'border-[#4D2A38] bg-[#22101A] text-[#FAF3E6] hover:border-[#F4D08A]'
                        }`}
                      >
                        <span className="min-w-0">
                          <strong className="text-[#F4D08A] mr-[6px]">
                            {String.fromCharCode(65 + idx)}.
                          </strong>
                          {opt}
                        </span>
                        <span className="text-[11px] text-[#C89AA3] shrink-0">→</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {showDeviceChrome && (
            <PhoneHomeIndicator barClass="bg-[#6E3B49]" className="pt-[4px]" />
          )}
        </div>
      </div>
    );
  }

  // ── DESKTOP QUIZ LAYOUT ─────────────────────────────────────────────────────
  return (
    <div className={rootClass} style={{ background: stageBg }}>
      <div className="relative z-10 w-full max-w-[1320px] mx-auto flex-1 flex flex-col justify-between gap-4">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-[12px] flex-wrap">
            <span className="px-[14px] py-[6px] rounded-full border border-[#522938] bg-[#26111B] text-[#FAD4DC] text-[12px] font-semibold tracking-[0.14em]">
              ẢI GIỮ CỬA · CÂU HỎI TÍNH CÁCH
            </span>
            <span className="px-[14px] py-[6px] rounded-full border border-[#4F3B22] bg-[#1E1610] text-[#F4D08A] text-[12px] font-medium">
              Cửa hé mở · Chưa rút dây xích
            </span>
          </div>

          <div className="flex items-center gap-[12px]">
            <span className="text-[12px] text-[#DFC4CA] font-medium">
              Mật mã cửa ({unlockedCount}/4)
            </span>
            {renderPadlocks(false)}
          </div>
        </div>

        <div className="flex flex-col lg:flex-row items-center justify-center gap-6 lg:gap-10 xl:gap-[56px] my-auto">
          <div className="w-full max-w-[400px] flex flex-col items-center">
            <div
              className={`relative rounded-[34px] border-[2px] border-[#D9A44E] overflow-hidden bg-[#170D14] ${
                staticMode
                  ? 'w-[340px] h-[340px] xl:w-[400px] xl:h-[400px]'
                  : 'w-[clamp(240px,28vw,380px)] aspect-square'
              }`}
              style={{
                boxShadow:
                  '0 24px 64px rgba(0, 0, 0, 0.55), 0 0 48px rgba(244, 208, 138, 0.18)',
              }}
            >
              <svg
                className="absolute top-0 left-0 w-full h-auto z-20 pointer-events-none"
                viewBox="0 0 400 74"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M0 18C68 38 148 34 218 14"
                  stroke="#F4D08A"
                  strokeWidth="5"
                  strokeDasharray="8 5"
                  strokeLinecap="round"
                />
                <circle
                  cx="218"
                  cy="14"
                  r="6"
                  fill="#D9A44E"
                  stroke="#3D2310"
                  strokeWidth="2"
                />
              </svg>

              <img
                src={chibiImg}
                alt="Chibi cô nàng tomboy giữ cửa"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="mt-[14px] px-[18px] py-[11px] rounded-[18px] border border-[#5B3542] bg-[#241119] text-center max-w-[390px]">
              <div className="text-[13px] xl:text-[13.5px] font-medium text-[#FFF6E5]">
                {quizMode === 'wrong'
                  ? '“Trả lời thế mà đòi qua ải hả anh trai? Đứng ngoài thêm xíu nha 😤”'
                  : quizMode === 'passed'
                    ? '“Chuẩn rồi đó! Chờ em mở nốt xích cửa nha 😏”'
                    : '“Khoan đã! Trả lời đúng 4 câu em mới chịu rút xích cho vào nhà nha!”'}
              </div>
            </div>
          </div>

          <motion.div
            key={quizMode + questionIdx}
            initial={staticMode ? false : { opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            className="w-full max-w-[620px]"
          >
            {quizMode === 'wrong' ? (
              <div
                className="rounded-[28px] border-[2px] border-[#D94B64] p-[28px] xl:p-[38px]"
                style={{
                  background: 'linear-gradient(155deg, #2D111C 0%, #1C0B13 100%)',
                  boxShadow: '0 24px 60px rgba(0, 0, 0, 0.5)',
                }}
              >
                <div className="inline-flex items-center gap-[8px] px-[14px] py-[6px] rounded-full bg-[#4A1826] border border-[#D94B64] text-[#FFB3C1] text-[12px] font-bold tracking-[0.14em] uppercase mb-[16px]">
                  ✕ ĐÁP ÁN TRẬT LẤT RỒI NHA
                </div>

                <h1 className="font-serif text-[clamp(24px,2.4vw,34px)] leading-[1.24] font-semibold text-[#FFF6E5] mb-[12px]">
                  {currentQ.wrongSass}
                </h1>

                <p className="text-[14.5px] xl:text-[15px] leading-[1.65] text-[#DFC4CA] font-light mb-[22px]">
                  {selectedWrongIdx !== null && (
                    <>
                      Anh vừa chọn{' '}
                      <span className="text-[#FFB3C1] font-medium">
                        “{currentQ.options[selectedWrongIdx]}”
                      </span>{' '}
                      — cô chủ giữ cửa đang khoanh tay dỗi rồi kìa!
                    </>
                  )}
                </p>

                <button
                  type="button"
                  onClick={handleRetry}
                  className="btn-gold-primary px-[34px] py-[14px] rounded-full text-[15px] font-bold cursor-pointer"
                >
                  Thử chọn lại ngay
                </button>
              </div>
            ) : (
              <div
                className="rounded-[28px] border border-[#522D3C] p-[24px] xl:p-[34px]"
                style={{
                  background:
                    'linear-gradient(155deg, rgba(42, 19, 30, 0.94) 0%, rgba(24, 11, 18, 0.96) 100%)',
                  boxShadow: '0 24px 60px rgba(0, 0, 0, 0.45)',
                }}
              >
                <div className="flex items-center justify-between mb-[12px] gap-2 flex-wrap">
                  <span className="px-[12px] py-[5px] rounded-full bg-[#361A25] border border-[#6E4932] text-[#F4D08A] text-[11px] font-bold tracking-[0.16em]">
                    {currentQ.badge}
                  </span>
                  <span className="text-[12px] text-[#D8B8C0]">Chọn đúng để mở khóa</span>
                </div>

                <h1 className="font-serif text-[clamp(22px,2.2vw,30px)] leading-[1.28] font-semibold text-[#FFF6E5] mb-[18px]">
                  {quizMode === 'passed' ? currentQ.rightPraise : currentQ.question}
                </h1>

                <div className="flex flex-col gap-[10px]">
                  {currentQ.options.map((opt, idx) => {
                    const isCorrect = idx === currentQ.correctIndex;
                    const showWin = quizMode === 'passed' && isCorrect;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleOptionClick(idx)}
                        className={`w-full min-h-[52px] px-[16px] py-[13px] rounded-[16px] border text-left text-[14px] xl:text-[15px] font-medium flex items-center justify-between gap-3 cursor-pointer transition-all active:scale-[0.99] ${
                          showWin
                            ? 'border-[#7BE0BE] bg-[#13382D] text-[#FFF6E5]'
                            : 'border-[#4D2A38] bg-[#22101A] text-[#FAF3E6] hover:border-[#F4D08A] hover:bg-[#2E1623]'
                        }`}
                      >
                        <span className="flex items-center gap-[12px]">
                          <span className="w-[28px] h-[28px] rounded-[8px] bg-[#361A25] border border-[#6E4B38] flex items-center justify-center text-[12px] font-bold text-[#F4D08A] shrink-0">
                            {String.fromCharCode(65 + idx)}
                          </span>
                          <span>{opt}</span>
                        </span>
                        <span className="text-[13px] text-[#F4D08A] shrink-0">Chọn →</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </motion.div>
        </div>

        <ActProgressFooter
          activeStep={2}
          label="02 / 07 · Ải Giữ Cửa (Trả lời đúng 4/4 để mở toang cửa)"
          hint="Chọn sai cô chủ sẽ dỗi & bắt chọn lại đó!"
          inactiveDotClass="bg-[#5C2B37]"
          textClass="text-[#C89AA3]"
          labelClass="text-[#FAF3E6]"
        />
      </div>
    </div>
  );
};

import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { QUIZ_QUESTIONS } from '../../config/christmasConfig';
import { ScreenCommonProps } from '../../types/christmas';
import { CabinDoorFrame, CabinDoorLeaf } from '../animations/CabinDoorVisual';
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
      ? '/assets/chibi-door-pout.webp'
      : quizMode === 'passed'
        ? '/assets/chibi-door-wink.webp'
        : '/assets/chibi-door-peek.webp';

  const renderPadlocks = (compact = false) => (
    <div className="flex items-center gap-[8px]">
      {[0, 1, 2, 3].map((i) => {
        const unlocked = i < unlockedCount;
        return (
          <div
            key={i}
            aria-label={unlocked ? `Khóa ${i + 1} đã mở` : `Khóa ${i + 1} đang đóng`}
            className={`rounded-full flex items-center justify-center transition-all ${
              compact ? 'w-[10px] h-[10px]' : 'w-[12px] h-[12px]'
            } ${
              unlocked
                ? 'bg-[#F4D08A] shadow-[0_0_10px_rgba(244,208,138,0.6)] scale-105'
                : 'border border-[#5A3241] bg-transparent'
            }`}
          />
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
      <div className={doorRootClass} data-scene="door-open">
        <div
          className={`relative z-30 w-full shrink-0 ${
            isMobile ? 'px-[18px] pt-[12px]' : 'max-w-[1280px] mx-auto px-6 md:px-10 xl:px-[64px] pt-5 xl:pt-6'
          }`}
        >
          {isMobile && showDeviceChrome && (
            <PhoneStatusBar
              islandBgClass="bg-[#090408]"
              islandBorderClass="border-[#3B1E2A]"
              className="mb-[10px]"
            />
          )}

          <div className="flex items-center justify-between gap-3">
            <span className="editorial-eyebrow text-[#F4D08A]">02 / 07 · Đã mở khóa</span>
            {renderPadlocks(isMobile)}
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

  const renderDoor = () => (
    <CabinDoorFrame
      className={isMobile
        ? 'mt-2 mb-4 w-[clamp(136px,38vw,154px)] aspect-[5/8]'
        : 'w-[clamp(220px,22vw,288px)] aspect-[5/8]'}
    >
      <img
        src={chibiImg}
        alt="Nhân vật đứng sau cánh cửa cabin"
        className="block h-full w-full object-cover object-[center_65%]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10"
        style={{ transformOrigin: 'right center', transform: 'rotateY(-83deg)' }}
      >
        <CabinDoorLeaf compact={isMobile} />
      </div>
    </CabinDoorFrame>
  );

  // ── MOBILE QUIZ LAYOUT ──────────────────────────────────────────────────────
  if (isMobile) {
    return (
      <div className={rootClass} data-scene="quiz" data-layout={isMobile ? 'compact' : 'wide'}>
        {showDeviceChrome && (
          <PhoneStatusBar
            islandBgClass="bg-[#090408]"
            islandBorderClass="border-[#3B1E2A]"
          />
        )}

        <div className="relative z-10 w-full max-w-[440px] mx-auto flex-1 flex flex-col justify-between gap-2.5">
          <div className="flex items-center justify-between gap-2 mt-[4px]">
            <span className="editorial-eyebrow text-[#FAD4DC]">
              02 / 07 · Ải giữ cửa
            </span>
            {renderPadlocks(true)}
          </div>

          <div className="flex flex-col items-center my-auto py-1">
            {renderDoor()}

            {quizMode === 'wrong' ? (
              <div className="w-full rounded-[20px] border border-[#D94B64]/55 bg-[#241018]/90 p-[18px] text-center">
                <div className="editorial-eyebrow text-[#FF9BAE] mb-[8px]">
                  Chưa đúng rồi anh ơi
                </div>
                <h1 className="font-serif text-[22px] leading-[1.35] text-[#FFF6E5] font-semibold mb-[14px]">
                  {currentQ.wrongSass}
                </h1>
                <button
                  type="button"
                  onClick={handleRetry}
                  className="btn-gold-primary w-full min-h-[46px] py-[12px] rounded-full text-[13.5px] font-bold cursor-pointer"
                >
                  Chọn lại
                </button>
              </div>
            ) : (
              <div className="w-full">
                <div className="editorial-eyebrow text-[#F4D08A] mb-[6px]">
                  {currentQ.badge}
                </div>

                <h1 className="font-serif text-[21px] sm:text-[24px] leading-[1.32] font-semibold text-[#FFF6E5] mb-[12px]">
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
                        className={`quiz-option w-full min-h-[46px] px-[14px] py-[10px] rounded-[12px] border text-left text-[14px] font-medium flex items-center gap-2.5 cursor-pointer transition-all active:scale-[0.99] ${
                          showWin
                            ? 'border-[#7BE0BE] bg-[#13382D] text-[#FFF6E5]'
                            : 'border-[rgba(244,208,138,0.16)] bg-[#1D0F17]/85 text-[#FAF3E6] hover:border-[rgba(244,208,138,0.5)]'
                        }`}
                      >
                        <strong className="text-[#F4D08A] shrink-0">
                          {String.fromCharCode(65 + idx)}.
                        </strong>
                        <span className="min-w-0">{opt}</span>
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
    <div className={rootClass} data-scene="quiz" data-layout={isMobile ? 'compact' : 'wide'}>
      <div className="relative z-10 w-full max-w-[1280px] mx-auto flex-1 flex flex-col justify-between gap-4">
        <div className="flex items-center justify-between gap-4 scene-heading">
          <span className="editorial-eyebrow text-[#FAD4DC]">
            02 / 07 · Ải giữ cửa
          </span>

          <div className="flex items-center gap-[12px]">
            <span className="text-[12px] text-[#DFC4CA]/80 font-medium">
              Mật mã {unlockedCount}/4
            </span>
            {renderPadlocks(false)}
          </div>
        </div>

        <div className="flex flex-col lg:flex-row items-center justify-center gap-8 lg:gap-12 xl:gap-[64px] my-auto">
          <div className="w-full max-w-[360px] flex flex-col items-center">
            {renderDoor()}

            <p className="mt-[14px] text-[13px] xl:text-[13.5px] font-light italic text-[#E7D4DC]/85 text-center max-w-[340px]">
              {quizMode === 'wrong'
                ? '“Trả lời vậy là chưa được qua cửa đâu anh nha.”'
                : quizMode === 'passed'
                  ? '“Chuẩn rồi đó, em tháo xích cửa ra liền đây.”'
                  : '“Trả lời đúng bốn câu rồi em mở xích cửa mời anh vào.”'}
            </p>
          </div>

          <motion.div
            key={quizMode + questionIdx}
            initial={staticMode ? false : { opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            className="w-full max-w-[590px]"
          >
            {quizMode === 'wrong' ? (
              <div
                className="rounded-[24px] border border-[#D94B64]/55 p-[28px] xl:p-[36px]"
                style={{
                  background: 'linear-gradient(155deg, rgba(45,17,28,0.94) 0%, rgba(28,11,19,0.96) 100%)',
                  boxShadow: '0 24px 60px rgba(0, 0, 0, 0.48)',
                }}
              >
                <div className="editorial-eyebrow text-[#FF9BAE] mb-[12px]">
                  Chưa đúng rồi anh ơi
                </div>

                <h1 className="scene-title font-serif text-[clamp(24px,2.4vw,32px)] leading-[1.24] font-semibold text-[#FFF6E5] mb-[12px]">
                  {currentQ.wrongSass}
                </h1>

                {selectedWrongIdx !== null && (
                  <p className="text-[14px] xl:text-[15px] leading-[1.6] text-[#DFC4CA]/85 font-light mb-[22px]">
                    Anh vừa chọn{' '}
                    <span className="text-[#FFB3C1] font-medium">
                      “{currentQ.options[selectedWrongIdx]}”
                    </span>{' '}
                    — nghĩ kỹ lại một nhịp nhé.
                  </p>
                )}

                <button
                  type="button"
                  onClick={handleRetry}
                  className="btn-gold-primary px-[32px] py-[13px] rounded-full text-[14.5px] font-bold cursor-pointer"
                >
                  Chọn lại
                </button>
              </div>
            ) : (
              <div
                className="rounded-[24px] border border-[rgba(244,208,138,0.16)] p-[24px] xl:p-[32px]"
                style={{
                  background:
                    'linear-gradient(155deg, rgba(38, 17, 27, 0.92) 0%, rgba(22, 10, 17, 0.96) 100%)',
                  boxShadow: '0 24px 60px rgba(0, 0, 0, 0.45)',
                }}
              >
                <div className="editorial-eyebrow text-[#F4D08A] mb-[10px]">
                  {currentQ.badge}
                </div>

                <h1 className="scene-title font-serif text-[clamp(22px,2.2vw,29px)] leading-[1.28] font-semibold text-[#FFF6E5] mb-[20px]">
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
                        className={`quiz-option w-full min-h-[50px] px-[16px] py-[12px] rounded-[14px] border text-left text-[14px] xl:text-[15px] font-medium flex items-center gap-[12px] cursor-pointer transition-all active:scale-[0.99] ${
                          showWin
                            ? 'border-[#7BE0BE] bg-[#13382D] text-[#FFF6E5]'
                            : 'border-[rgba(244,208,138,0.14)] bg-[#201019]/85 text-[#FAF3E6] hover:border-[rgba(244,208,138,0.5)] hover:bg-[#2B1521]'
                        }`}
                      >
                        <span className="w-[26px] h-[26px] rounded-[7px] bg-[#321822] border border-[rgba(244,208,138,0.25)] flex items-center justify-center text-[11.5px] font-bold text-[#F4D08A] shrink-0">
                          {String.fromCharCode(65 + idx)}
                        </span>
                        <span>{opt}</span>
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
          label="02 / 07 · Ải Giữ Cửa"
          inactiveDotClass="bg-[#5C2B37]"
          textClass="text-[#C89AA3]"
          labelClass="text-[#FAF3E6]"
        />
      </div>
    </div>
  );
};

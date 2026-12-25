import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { QUIZ_QUESTIONS } from '../../config/christmasConfig';
import { ScreenCommonProps } from '../../types/christmas';
import { CabinDoorFrame, CabinDoorLeaf } from '../animations/CabinDoorVisual';
import { DoorOpenSequence } from '../animations/DoorOpenSequence';
import {
  ActProgress,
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
  const [selectedIdx, setSelectedIdx] = useState<number | null>(
    initialQuizMode === 'wrong' ? 0 : null
  );
  const currentQ = QUIZ_QUESTIONS[questionIdx];
  const unlockedCount = quizMode === 'door-open'
    ? QUIZ_QUESTIONS.length
    : questionIdx + (quizMode === 'passed' ? 1 : 0);

  useEffect(() => {
    for (const expression of ['wink', 'pout']) {
      new Image().src = `/assets/chibi-door-${expression}.webp`;
    }
  }, []);

  useEffect(() => {
    if (staticMode || (quizMode !== 'passed' && quizMode !== 'wrong')) return;
    const timer = window.setTimeout(() => {
      if (quizMode === 'passed') {
        if (questionIdx === QUIZ_QUESTIONS.length - 1) {
          setQuizMode('door-open');
          return;
        }
        setQuestionIdx(questionIdx + 1);
      }
      setSelectedIdx(null);
      setQuizMode('question');
    }, 850);
    return () => window.clearTimeout(timer);
  }, [quizMode, questionIdx, staticMode]);

  const handleOptionClick = (idx: number) => {
    if (staticMode || quizMode !== 'question') return;
    setSelectedIdx(idx);
    setQuizMode(currentQ.correctIndex === 'all' || idx === currentQ.correctIndex ? 'passed' : 'wrong');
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
            <ActProgress activeStep={2} />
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

  const renderOptions = () => (
    <div className={currentQ.optionImages ? 'grid grid-cols-2 gap-2.5' : 'flex flex-col gap-2.5'}>
      {currentQ.options.map((option, idx) => {
        const image = currentQ.optionImages?.[idx];
        const showWin = quizMode === 'passed' && idx === selectedIdx;
        return (
          <button
            key={idx}
            type="button"
            aria-disabled={quizMode !== 'question'}
            onClick={() => handleOptionClick(idx)}
            className={`quiz-option relative flex items-center gap-3 rounded-[14px] border text-left text-sm font-medium transition-colors active:scale-[0.99] ${
              image ? 'justify-center py-2' : 'min-h-[46px] px-3.5 py-2.5'
            } ${
              showWin
                ? 'border-[#7BE0BE] bg-[#13382D] text-[#FFF6E5]'
                : image
                  ? 'border-[#F4D08A]/50 bg-[#FBEAD4] hover:bg-[#FFF6E5] hover:border-[#F4D08A]'
                  : 'border-[#F4D08A]/20 bg-[#201019]/85 text-[#FAF3E6] hover:border-[#F4D08A]/50 hover:bg-[#2B1521]'
            }`}
          >
            <strong className={`text-[#F4D08A] ${image ? 'absolute left-2 top-2' : ''}`}>
              {String.fromCharCode(65 + idx)}
            </strong>
            {image ? (
              <img
                src={image}
                alt={option}
                className={isMobile ? 'h-[clamp(116px,20dvh,178px)]' : 'h-[clamp(150px,23dvh,240px)]'}
              />
            ) : (
              <span>{option}</span>
            )}
          </button>
        );
      })}
    </div>
  );

  const renderDoor = () => (
    <div className="relative">
      <CabinDoorFrame
        className={isMobile
          ? currentQ.optionImages
            ? 'mb-3 w-[clamp(80px,14dvh,130px)] aspect-[5/8]'
            : 'mt-2 mb-4 w-[clamp(136px,38vw,154px)] aspect-[5/8]'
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
      <div role="status" className="pointer-events-none absolute right-[67%] top-[13%] z-50">
        {(quizMode === 'passed' || quizMode === 'wrong') && (
          <motion.div
            initial={staticMode ? false : { scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 520, damping: 22 }}
            className={`relative origin-bottom-right whitespace-nowrap rounded-[50%] bg-white font-bold text-[#321822] drop-shadow-lg ${
              isMobile ? 'px-4 py-3 text-sm' : 'px-6 py-5 text-lg'
            }`}
          >
            {quizMode === 'passed' ? 'Yes sir kkk' : 'Nuh uh'}
            <svg aria-hidden="true" viewBox="0 0 28 20" className="absolute bottom-0 right-0 w-[30%] fill-white">
              <path d="M0 9 Q12 20 28 19 Q20 14 18 0Z" />
            </svg>
          </motion.div>
        )}
      </div>
    </div>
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
            <ActProgress activeStep={2} />
            {renderPadlocks(true)}
          </div>

          <div className="flex flex-col items-center my-auto py-1">
            {renderDoor()}

            <div className="w-full">
              <div className="editorial-eyebrow text-[#F4D08A] mb-[6px]">
                {currentQ.badge}
              </div>

              <h1 className="font-serif text-[21px] sm:text-[24px] leading-[1.32] font-semibold text-[#FFF6E5] mb-[12px]">
                {currentQ.question}
              </h1>

              {renderOptions()}
            </div>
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
          <ActProgress activeStep={2} />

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
              “Trả lời đúng bốn câu rồi em mở xích cửa mời anh vào.”
            </p>
          </div>

          <motion.div
            key={questionIdx}
            initial={staticMode ? false : { opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            className="w-full max-w-[590px]"
          >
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
                {currentQ.question}
              </h1>

              {renderOptions()}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

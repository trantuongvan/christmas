import { BackgroundMusic } from './components/BackgroundMusic';
import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { useMemories } from './useMemories';
import { ActId } from './types/christmas';
import { PreviewDeviceMode, PreviewShell } from './components/PreviewShell';
import { Act01OutsideDoor } from './components/screens/Act01OutsideDoor';
import { Act02GatekeeperQuiz } from './components/screens/Act02GatekeeperQuiz';
import { Act03WaxLetter } from './components/screens/Act03WaxLetter';
import { Act05GiftRoulette } from './components/screens/Act05GiftRoulette';

const Act04StreakTree = lazy(() =>
  import('./components/screens/Act04StreakTree').then((m) => ({
    default: m.Act04StreakTree,
  }))
);

const FigmaExportSheets = lazy(() =>
  import('./figma/FigmaExportSheets').then((m) => ({
    default: m.FigmaExportSheets,
  }))
);

const StageFallback: React.FC = () => (
  <div className="w-full min-h-[100dvh] bg-[#071714] flex flex-col items-center justify-center gap-3 text-[#F4D08A]">
    <div className="h-8 w-8 rounded-full border-2 border-[#D9A44E] border-t-transparent animate-spin" />
    <span className="text-xs tracking-[0.14em] uppercase text-[#A8D6C6]">
      Đang thắp sáng cây thông 3D...
    </span>
  </div>
);

export default function App() {
  const params = useMemo(() => new URLSearchParams(window.location.search), []);
  const figmaSheet = params.get('figma-sheet');
  const isPreviewMode = params.get('mode') === 'preview';

  const [activeAct, setActiveAct] = useState<ActId>('01');
  const [viewportWidth, setViewportWidth] = useState<number>(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1280
  );
  const [deviceMode, setDeviceMode] = useState<PreviewDeviceMode>('auto');

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [activeAct]);

  const album = useMemories(activeAct === '04' && !figmaSheet);

  useEffect(() => {
    const handleResize = () => setViewportWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Warm up Act 04 + Three.js chunk while reader finishes Act 03 so Act 04 opens instantly
  useEffect(() => {
    if (activeAct === '03') {
      void import('./components/screens/Act04StreakTree');
    }
  }, [activeAct]);

  if (
    figmaSheet === 'desktop' ||
    figmaSheet === 'mobile' ||
    figmaSheet === 'v2-update'
  ) {
    return (
      <MotionConfig reducedMotion="user">
        <Suspense fallback={<StageFallback />}>
          <FigmaExportSheets mode={figmaSheet} />
        </Suspense>
      </MotionConfig>
    );
  }

  const isRealNarrowViewport = viewportWidth < 1024;
  const isMobile =
    deviceMode === 'mobile' || (deviceMode === 'auto' && isRealNarrowViewport);
  const isPhoneSimulator = !isRealNarrowViewport && deviceMode === 'mobile';
  const showDeviceChrome = isPhoneSimulator;
  const hasPreviewBar = isPreviewMode && !isPhoneSimulator;

  const renderAct = () => {
    switch (activeAct) {
      case '01':
        return (
          <Act01OutsideDoor
            isMobile={isMobile}
            showDeviceChrome={showDeviceChrome}
            hasPreviewBar={hasPreviewBar}
            onNext={() => setActiveAct('02')}
          />
        );
      case '02':
        return (
          <Act02GatekeeperQuiz
            isMobile={isMobile}
            showDeviceChrome={showDeviceChrome}
            hasPreviewBar={hasPreviewBar}
            onPass={() => setActiveAct('03')}
          />
        );
      case '03':
        return (
          <Act03WaxLetter
            isMobile={isMobile}
            showDeviceChrome={showDeviceChrome}
            hasPreviewBar={hasPreviewBar}
            onNext={() => setActiveAct('04')}
          />
        );
      case '04':
        return (
          <Suspense fallback={<StageFallback />}>
            <Act04StreakTree
              isMobile={isMobile}
              showDeviceChrome={showDeviceChrome}
              hasPreviewBar={hasPreviewBar}
              memories={album.memories}
              storageFailed={album.storageFailed}
              syncStatus={album.status}
              onSync={album.sync}
              onSaveMemory={album.save}
              onNext={() => setActiveAct('05')}
            />
          </Suspense>
        );
      case '05':
        return (
          <Act05GiftRoulette
            isMobile={isMobile}
            showDeviceChrome={showDeviceChrome}
            hasPreviewBar={hasPreviewBar}
          />
        );
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <BackgroundMusic>
        {isPhoneSimulator ? (
          <div className="min-h-[100dvh] w-full py-[14px] pb-[76px] px-[12px] flex items-center justify-center">
            <div className="w-[min(390px,calc(100vw-24px))] h-[min(844px,calc(100dvh-100px))] rounded-[42px] border-[3px] border-[#2C3140] overflow-hidden shadow-2xl relative bg-[#060B18]">
              <AnimatePresence initial={false} mode="wait">
                <motion.div
                  key={activeAct}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.36, ease: 'easeInOut' }}
                  className="w-full h-full"
                >
                  {renderAct()}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        ) : (
          <div className="w-full min-h-[100dvh] overflow-x-hidden relative">
            <AnimatePresence initial={false} mode="wait">
              <motion.div
                key={activeAct}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.36, ease: 'easeInOut' }}
                className="w-full min-h-[100dvh]"
              >
                {renderAct()}
              </motion.div>
            </AnimatePresence>
          </div>
        )}

        {isPreviewMode && (
          <PreviewShell
            activeAct={activeAct}
            onSelectAct={setActiveAct}
            deviceMode={deviceMode}
            onChangeDeviceMode={setDeviceMode}
            isNarrowViewport={isRealNarrowViewport}
            onResetMemories={album.reset}
          />
        )}
      </BackgroundMusic>
    </MotionConfig>
  );
}

import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { DEFAULT_MEMORIES, resolveFixedGift } from './config/christmasConfig';
import { ActId, GiftItem, MemoryEntry } from './types/christmas';
import { PreviewDeviceMode, PreviewShell } from './components/PreviewShell';
import { Act01OutsideDoor } from './components/screens/Act01OutsideDoor';
import { Act02GatekeeperQuiz } from './components/screens/Act02GatekeeperQuiz';
import { Act03WaxLetter } from './components/screens/Act03WaxLetter';
import { Act05GiftRoulette } from './components/screens/Act05GiftRoulette';
import { Act06UnboxClimax } from './components/screens/Act06UnboxClimax';
import { Act07GrandReveal } from './components/screens/Act07GrandReveal';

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

const STORAGE_KEY = 'noel_eternel_memories_v2';

function isValidMemoryEntry(item: unknown): item is MemoryEntry {
  if (!item || typeof item !== 'object') return false;
  const record = item as Record<string, unknown>;
  return (
    typeof record.id === 'string' &&
    typeof record.year === 'number' &&
    Number.isFinite(record.year) &&
    typeof record.title === 'string' &&
    typeof record.dateLabel === 'string' &&
    typeof record.location === 'string' &&
    typeof record.note === 'string' &&
    typeof record.imageSrc === 'string'
  );
}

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
  const [wonGift, setWonGift] = useState<GiftItem>(() => resolveFixedGift());

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [activeAct]);

  const [memories, setMemories] = useState<MemoryEntry[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const valid = parsed.filter(isValidMemoryEntry);
          if (valid.length > 0) return valid;
        }
      }
    } catch {
      // ignore storage errors
    }
    return DEFAULT_MEMORIES;
  });

  useEffect(() => {
    const handleResize = () => setViewportWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(memories));
    } catch {
      // ignore quota errors
    }
  }, [memories]);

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

  const handleSaveMemory = (entry: MemoryEntry) => {
    setMemories((prev) => {
      const filtered = prev.filter((m) => m.year !== entry.year);
      return [...filtered, entry].sort((a, b) => a.year - b.year);
    });
  };

  const handleResetMemories = () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
    setMemories(DEFAULT_MEMORIES);
  };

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
              memories={memories}
              onSaveMemory={handleSaveMemory}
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
            onSpinComplete={(gift) => {
              setWonGift(gift);
              setActiveAct('06');
            }}
          />
        );
      case '06':
        return (
          <Act06UnboxClimax
            isMobile={isMobile}
            showDeviceChrome={showDeviceChrome}
            hasPreviewBar={hasPreviewBar}
            onUnboxComplete={() => setActiveAct('07')}
          />
        );
      case '07':
        return (
          <Act07GrandReveal
            isMobile={isMobile}
            showDeviceChrome={showDeviceChrome}
            hasPreviewBar={hasPreviewBar}
            gift={wonGift}
            onRevisitTree={() => setActiveAct('04')}
            onReplay={() => setActiveAct('01')}
          />
        );
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-[100dvh] w-full bg-[#07080D] overflow-x-hidden">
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
            onResetMemories={handleResetMemories}
          />
        )}
      </div>
    </MotionConfig>
  );
}

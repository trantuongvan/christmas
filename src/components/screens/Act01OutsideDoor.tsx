import { MusicToggle } from '../BackgroundMusic';
import { useLocalDate } from '../useLocalDate';
import React, { useEffect, useRef, useState } from 'react';
import { COUPLE_META } from '../../config/christmasConfig';
import { ScreenCommonProps } from '../../types/christmas';
import { AmbientSnow } from '../AmbientSnow';
import { ArchedCabinDoorSvg } from '../GiftVisuals';
import {
  ActProgress,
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
  const { year, label, iso } = useLocalDate();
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
    if (progressRef.current < 100) triggerAutoKnock();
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

  const rootClass = getScreenRootClass({
    isMobile,
    staticMode,
    showDeviceChrome,
    hasPreviewBar,
  });

  return (
    <main className={rootClass} data-scene="winter" data-layout={isMobile ? 'compact' : 'wide'}>
      <div className="winter-art" aria-hidden="true">
        <div className="winter-door-fallback"><ArchedCabinDoorSvg compact={isMobile} /></div>
        <img
          src="/assets/winter-cabin.webp"
          alt=""
          fetchPriority="high"
          onError={(event) => { event.currentTarget.hidden = true; }}
        />
      </div>
      <AmbientSnow staticMode={staticMode} tint="blue" />

      {showDeviceChrome && (
        <PhoneStatusBar islandBgClass="bg-[#020408]" islandBorderClass="border-[#1E273B]" />
      )}

      <div className="winter-shell relative z-10 mx-auto w-full max-w-[1312px] flex-1">
        <header className="winter-masthead">
          <div className="winter-brand">
            <span className="winter-emblem" aria-hidden="true">
              <img src="/assets/santa-wave.png" alt="" />
            </span>
            <span>{COUPLE_META.brandTitle} {year}</span>
          </div>
          <div className="flex items-center gap-2">
            <time dateTime={iso} className="winter-date">{label}</time>
            <MusicToggle />
          </div>
        </header>

        <div className="winter-copy" data-enter={staticMode ? undefined : ''}>
          <h1 className="font-serif"><span>Merry</span> <em>Christmas</em></h1>

          <button
            type="button"
            data-cta="knock"
            onPointerDown={handlePointerDown}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerAbort}
            onPointerCancel={handlePointerAbort}
            onClick={handleClick}
            className="btn-gold-primary winter-knock"
          >
            <span aria-hidden="true" className="winter-knock-fill" style={{ width: `${holdProgress}%` }} />
            <svg width="21" height="21" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M6 22V7a6 6 0 0 1 12 0v15M3 22h18m-6-9v2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            <span>Let&apos;s go</span>
          </button>
        </div>

        <footer className="act-progress">
          <ActProgress activeStep={1} />
        </footer>
      </div>
      {showDeviceChrome && <PhoneHomeIndicator barClass="bg-[#4F6185]" className="mt-2" />}
    </main>
  );
};

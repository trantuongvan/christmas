import React from 'react';
import { motion } from 'framer-motion';
import { REAL_WORLD_BRIDGE } from '../../config/christmasConfig';
import { GiftItem, ScreenCommonProps } from '../../types/christmas';
import { AmbientSnow } from '../AmbientSnow';
import { BoyfriendGiftIconSvg, MidnightWatchPedestalSvg } from '../GiftVisuals';
import {
  ActProgressFooter,
  PhoneHomeIndicator,
  PhoneStatusBar,
  getScreenRootClass,
} from '../ScreenChrome';

interface Act07Props extends ScreenCommonProps {
  gift: GiftItem;
  onReplay?: () => void;
  onRevisitTree?: () => void;
}

export const Act07GrandReveal: React.FC<Act07Props> = ({
  isMobile = false,
  staticMode = false,
  showDeviceChrome = false,
  hasPreviewBar = false,
  gift,
  onReplay,
  onRevisitTree,
}) => {
  const rootClass = getScreenRootClass({
    isMobile,
    staticMode,
    showDeviceChrome,
    hasPreviewBar,
  });

  return (
    <div className={rootClass} data-scene="reveal" data-layout={isMobile ? 'compact' : 'wide'}>
      <AmbientSnow tint="gold" staticMode={staticMode} />
      {showDeviceChrome && (
        <PhoneStatusBar islandBgClass="bg-[#120A0E]" islandBorderClass="border-[#5E4432]" />
      )}

      <div className="relative z-10 mx-auto flex w-full max-w-[1312px] flex-1 flex-col justify-between gap-5">
        <header className="scene-heading flex items-center justify-between gap-3">
          <span className="editorial-eyebrow">07 / 07 · Giáng Sinh 2026</span>
          <span className="text-sm text-[#E4CDD4]">{gift.tag}</span>
        </header>

        <motion.div
          initial={staticMode ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="reveal-stage mx-auto my-auto w-full max-w-[1100px]"
        >
          <div className="reveal-pedestal" aria-hidden="true">
            {gift.iconType === 'watch' ? (
              <MidnightWatchPedestalSvg size={isMobile ? 192 : 316} />
            ) : (
              <BoyfriendGiftIconSvg type={gift.iconType} size={isMobile ? 114 : 186} highlight />
            )}
          </div>

          <div className="reveal-copy">
            <h1 className="font-serif text-[#FFF6E5]">{gift.name}</h1>
            <p className="mt-3 text-[15px] leading-relaxed text-[#EAD8DB] sm:text-base">
              “{gift.note}”
            </p>

            <div className="reveal-note">
              <p className="font-serif text-[21px] font-semibold leading-snug text-[#FFF6E5] lg:text-[26px]">
                {REAL_WORLD_BRIDGE.headline}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-[#F0DBC4]">{REAL_WORLD_BRIDGE.subtext}</p>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={onRevisitTree}
                className="btn-gold-primary min-h-[44px] rounded-full px-5 py-2.5 text-sm font-semibold"
              >
                Ôn lại kỷ niệm
              </button>
              <button
                type="button"
                onClick={onReplay}
                className="btn-surface-secondary min-h-[44px] rounded-full px-5 py-2.5 text-sm font-medium"
              >
                Chơi lại từ đầu
              </button>
            </div>
          </div>
        </motion.div>

        <ActProgressFooter
          activeStep={7}
          label="07 / 07 · Khoảnh khắc trao quà"
          inactiveDotClass="bg-[#774958]"
          textClass="text-[#D4B3B9]"
        />
      </div>
      {showDeviceChrome && <PhoneHomeIndicator barClass="bg-[#9A743B]" className="mt-2" />}
    </div>
  );
};

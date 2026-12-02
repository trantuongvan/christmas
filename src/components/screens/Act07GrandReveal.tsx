import React from 'react';
import { motion } from 'framer-motion';
import { REAL_WORLD_BRIDGE } from '../../config/christmasConfig';
import { GiftItem, ScreenCommonProps } from '../../types/christmas';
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
  const stageBg =
    'radial-gradient(circle at 50% 38%, rgba(244, 208, 138, 0.28) 0%, rgba(158, 31, 52, 0.24) 42%, rgba(27, 16, 24, 1) 80%), #1B1018';

  const renderPedestal = (size: number) =>
    gift.iconType === 'watch' ? (
      <MidnightWatchPedestalSvg size={size} />
    ) : (
      <BoyfriendGiftIconSvg type={gift.iconType} size={Math.round(size * 0.55)} highlight />
    );

  const rootClass = getScreenRootClass({
    isMobile,
    staticMode,
    showDeviceChrome,
    hasPreviewBar,
  });

  if (isMobile) {
    return (
      <div className={rootClass} style={{ background: stageBg }}>
        {showDeviceChrome && (
          <PhoneStatusBar
            islandBgClass="bg-[#120A0E]"
            islandBorderClass="border-[#5E4432]"
          />
        )}

        <div className="relative z-10 w-full max-w-[440px] mx-auto flex-1 flex flex-col justify-between gap-3">
          <div className="flex justify-center mt-[4px]">
            <span className="px-[12px] py-[5px] rounded-full border border-[#D9A44E] bg-[#301E17] text-[10px] font-bold tracking-[0.14em] text-[#FFF1C7]">
              CHÚC MỪNG GIÁNG SINH ANH YÊU
            </span>
          </div>

          <motion.div
            initial={staticMode ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col items-center gap-[12px] my-auto"
          >
            <div
              className="w-full rounded-[24px] border-[1.5px] border-[#D9A44E] p-[18px] flex flex-col items-center text-center"
              style={{
                background:
                  'linear-gradient(155deg, rgba(50, 26, 38, 0.94) 0%, rgba(28, 15, 23, 0.96) 100%)',
              }}
            >
              <div
                className="w-[clamp(108px,28vw,134px)] aspect-square rounded-[20px] border border-[#6E5329] flex items-center justify-center mb-[12px]"
                style={{
                  background:
                    'radial-gradient(circle at 50% 40%, rgba(255, 242, 207, 0.25) 0%, rgba(74, 24, 38, 0.85) 75%)',
                }}
              >
                {renderPedestal(104)}
              </div>
              <span className="px-[10px] py-[3px] rounded-full bg-[#362417] border border-[#6E5329] text-[10px] font-semibold text-[#F4D08A] mb-[6px]">
                {gift.tag}
              </span>
              <h1 className="font-serif text-[21px] leading-[1.22] font-semibold text-[#FFF6E5] mb-[6px]">
                {gift.name}
              </h1>
              <p className="text-[12px] leading-[1.5] text-[#E6D4D8] font-light">
                “{gift.note}”
              </p>
            </div>

            <div
              className="w-full rounded-[18px] border-[1.5px] border-[#F4D08A] p-[15px] text-center"
              style={{
                background:
                  'linear-gradient(90deg, rgba(66, 46, 20, 0.92) 0%, rgba(84, 30, 44, 0.92) 100%)',
                boxShadow: '0 0 28px rgba(244, 208, 138, 0.22)',
              }}
            >
              <div className="font-serif text-[16.5px] font-semibold text-[#FFF6E5] mb-[4px]">
                {REAL_WORLD_BRIDGE.headline}
              </div>
              <div className="text-[12px] text-[#FFE8B8]">
                {REAL_WORLD_BRIDGE.subtext}
              </div>
            </div>
          </motion.div>

          <div className="flex flex-col gap-[8px]">
            <div className="flex items-center gap-[10px]">
              <button
                type="button"
                onClick={onRevisitTree}
                className="btn-surface-secondary flex-1 min-h-[44px] py-[11px] rounded-full text-center text-[12px] font-semibold cursor-pointer"
              >
                Ôn lại chuỗi kỷ niệm
              </button>
              <button
                type="button"
                onClick={onReplay}
                className="btn-surface-secondary flex-1 min-h-[44px] py-[11px] rounded-full border-[#4A333B] bg-[#211319] text-[#D8C6CB] text-center text-[12px] font-medium cursor-pointer"
              >
                Chơi lại từ đầu
              </button>
            </div>
            {showDeviceChrome && (
              <PhoneHomeIndicator barClass="bg-[#9A743B]" className="pt-[2px]" />
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={rootClass} style={{ background: stageBg }}>
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none"
        width="1440"
        height="900"
        viewBox="0 0 1440 900"
        fill="none"
        aria-hidden="true"
      >
        <rect x="140" y="106" width="11" height="6" rx="2" transform="rotate(24 140 106)" fill="#F4D08A" fillOpacity="0.7" />
        <rect x="280" y="182" width="12" height="5" rx="2" transform="rotate(-18 280 182)" fill="#FAD4DC" fillOpacity="0.7" />
        <rect x="1160" y="124" width="12" height="6" rx="2" transform="rotate(-30 1160 124)" fill="#F4D08A" fillOpacity="0.75" />
        <rect x="1280" y="230" width="9" height="5" rx="2" transform="rotate(35 1280 230)" fill="#FFF2CF" fillOpacity="0.65" />
        <path d="M320 115L323 124L332 127L323 130L320 139L317 130L308 127L317 124L320 115Z" fill="#FFF2CF" fillOpacity="0.8" />
        <path d="M1090 172L1093 181L1102 184L1093 187L1090 196L1087 187L1078 184L1087 181L1090 172Z" fill="#F4D08A" fillOpacity="0.8" />
      </svg>

      <div className="relative z-10 w-full max-w-[1320px] mx-auto flex-1 flex flex-col justify-between gap-6">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div className="px-[16px] py-[7px] rounded-full border border-[#D9A44E] bg-[#301E17] text-[#FFF1C7] text-[12px] font-semibold tracking-[0.14em]">
            CHÚC MỪNG GIÁNG SINH ANH YÊU
          </div>
          <div className="flex items-center gap-[10px]">
            <button
              type="button"
              onClick={onRevisitTree}
              className="btn-surface-secondary min-h-[38px] px-[16px] py-[8px] rounded-full text-[12px] font-semibold cursor-pointer"
            >
              Ôn lại chuỗi kỷ niệm
            </button>
            <button
              type="button"
              onClick={onReplay}
              className="btn-surface-secondary min-h-[38px] px-[16px] py-[8px] rounded-full border-[#47333A] bg-[#211319] text-[#D8C6CB] text-[12px] font-medium cursor-pointer"
            >
              Chơi lại từ đầu
            </button>
          </div>
        </div>

        <motion.div
          initial={staticMode ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col items-center my-auto gap-[22px] w-full"
        >
          <div
            className="w-full max-w-[860px] rounded-[28px] border-[1.5px] border-[#D9A44E] px-6 xl:px-[44px] py-6 xl:py-[34px] flex flex-col md:flex-row items-center gap-6 xl:gap-[42px]"
            style={{
              background:
                'linear-gradient(145deg, rgba(48, 25, 36, 0.94) 0%, rgba(28, 15, 23, 0.96) 100%)',
              boxShadow: '0 24px 70px rgba(0, 0, 0, 0.45)',
            }}
          >
            <div
              className="w-[210px] h-[210px] xl:w-[240px] xl:h-[240px] rounded-[24px] border border-[#6E5329] flex items-center justify-center shrink-0"
              style={{
                background:
                  'radial-gradient(circle at 50% 42%, rgba(255, 242, 207, 0.25) 0%, rgba(74, 24, 38, 0.8) 70%), #24101A',
              }}
            >
              {renderPedestal(176)}
            </div>

            <div className="flex-1 text-center md:text-left">
              <div className="inline-flex items-center gap-[8px] px-[12px] py-[4px] rounded-full border border-[#6E5329] bg-[#362417] text-[#F4D08A] text-[11px] font-semibold tracking-[0.12em] mb-[12px]">
                <span>{gift.tag}</span>
              </div>
              <h1 className="font-serif text-[30px] xl:text-[36px] leading-[1.2] font-semibold text-[#FFF6E5] mb-[10px]">
                {gift.name}
              </h1>
              <p className="text-[15px] leading-[1.65] text-[#E6D4D8] font-light mb-[18px]">
                “{gift.note}”
              </p>
              <div className="flex items-center justify-center md:justify-start gap-[12px] text-[12px] text-[#F4D08A] flex-wrap">
                <span className="px-[12px] py-[5px] rounded-full bg-[#2E1B24] border border-[#5C3A45]">
                  ♥ Giáng Sinh 2026
                </span>
                <span className="px-[12px] py-[5px] rounded-full bg-[#2E1B24] border border-[#5C3A45]">
                  ✦ Quà chuẩn bị sẵn bởi em
                </span>
              </div>
            </div>
          </div>

          <div
            className="w-full max-w-[860px] rounded-[22px] border-[1.5px] border-[#F4D08A] px-6 xl:px-[34px] py-[20px] flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left"
            style={{
              background:
                'linear-gradient(90deg, rgba(66, 46, 20, 0.92) 0%, rgba(84, 30, 44, 0.92) 100%)',
              boxShadow: '0 0 44px rgba(244, 208, 138, 0.25)',
            }}
          >
            <div>
              <div className="text-[22px] xl:text-[24px] font-serif font-semibold text-[#FFF6E5] mb-[4px]">
                {REAL_WORLD_BRIDGE.headline}
              </div>
              <div className="text-[14.5px] text-[#FFE8B8]">
                {REAL_WORLD_BRIDGE.subtext}
              </div>
            </div>
            <div className="px-[22px] py-[11px] rounded-full bg-[#F4D08A] text-[#1F1406] text-[13.5px] font-bold shrink-0">
              {REAL_WORLD_BRIDGE.ctaBadge}
            </div>
          </div>
        </motion.div>

        <ActProgressFooter
          activeStep={7}
          label="07 / 07 · Khoảnh Khắc Trao Quà Thật"
          hint="Chúc hai đứa mình thêm thật nhiều mùa Giáng Sinh cùng nhau ❤️"
          inactiveDotClass="bg-[#4F323B]"
          textClass="text-[#D4B3B9]"
        />
      </div>
    </div>
  );
};

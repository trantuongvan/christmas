import React, { useEffect, useMemo, useRef, useState } from 'react';
import { GIFTS, resolveFixedGift } from '../../config/christmasConfig';
import { GiftItem, ScreenCommonProps } from '../../types/christmas';
import { BoyfriendGiftIconSvg } from '../GiftVisuals';
import {
  ActProgressFooter,
  PhoneHomeIndicator,
  PhoneStatusBar,
  getScreenRootClass,
} from '../ScreenChrome';

interface Act05Props extends ScreenCommonProps {
  onSpinComplete?: (gift: GiftItem) => void;
}

export const Act05GiftRoulette: React.FC<Act05Props> = ({
  isMobile = false,
  staticMode = false,
  showDeviceChrome = false,
  hasPreviewBar = false,
  onSpinComplete,
}) => {
  const fixedGift = useMemo(() => resolveFixedGift(), []);
  const fixedIndex = useMemo(
    () => Math.max(0, GIFTS.findIndex((g) => g.id === fixedGift.id)),
    [fixedGift.id]
  );
  const winnerCardIndex = 3 * GIFTS.length + fixedIndex;

  const [spinning, setSpinning] = useState(false);
  const [locked, setLocked] = useState(false);
  const [translateX, setTranslateX] = useState<number | null>(null);
  const carouselViewportRef = useRef<HTMLDivElement | null>(null);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, []);

  const cardWidth = isMobile ? 176 : 244;
  const cardGap = isMobile ? 12 : 18;
  const stepWidth = cardWidth + cardGap;

  const stripItems = useMemo(
    () => Array.from({ length: 5 }, () => GIFTS).flat(),
    []
  );

  const prevGift = GIFTS[(fixedIndex - 1 + GIFTS.length) % GIFTS.length];
  const nextGift = GIFTS[(fixedIndex + 1) % GIFTS.length];

  const startRiggedSpin = () => {
    if (staticMode || spinning || locked) return;
    setSpinning(true);

    const measuredWidth =
      carouselViewportRef.current?.clientWidth || (isMobile ? 335 : 1180);
    const containerCenterOffset = measuredWidth / 2 - cardWidth / 2;
    const initialOffset = containerCenterOffset - 2 * stepWidth;
    setTranslateX(initialOffset);

    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        const finalX = containerCenterOffset - winnerCardIndex * stepWidth;
        setTranslateX(finalX);
      });
    });

    const t1 = window.setTimeout(() => {
      setSpinning(false);
      setLocked(true);
      const t2 = window.setTimeout(() => {
        onSpinComplete?.(fixedGift);
      }, 900);
      timersRef.current.push(t2);
    }, 5250);
    timersRef.current.push(t1);
  };

  // Warm midnight burgundy & champagne-gold velvet palette (zero off-brand violet)
  const stageBg =
    'radial-gradient(circle at 50% 45%, rgba(244, 208, 138, 0.20) 0%, rgba(120, 26, 46, 0.34) 42%, rgba(20, 10, 14, 1) 80%), #140A0E';

  const renderStaticCarousel = () => (
    <div className="relative w-full py-[20px] flex items-center justify-center overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 z-30" aria-hidden="true">
        <svg width={isMobile ? 20 : 24} height={isMobile ? 14 : 18} viewBox="0 0 24 18" fill="none">
          <path d="M12 18L0 4L12 0L24 4L12 18Z" fill="#F4D08A" />
        </svg>
      </div>
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 z-30" aria-hidden="true">
        <svg width={isMobile ? 20 : 24} height={isMobile ? 14 : 18} viewBox="0 0 24 18" fill="none">
          <path d="M12 0L24 14L12 18L0 14L12 0Z" fill="#F4D08A" />
        </svg>
      </div>

      {isMobile ? (
        <div className="flex items-center justify-center gap-[8px] sm:gap-[10px] w-full overflow-hidden">
          <div className="hidden min-[350px]:flex flex-1 min-w-[36px] max-w-[74px] h-[196px] rounded-[18px] border border-[#5E3540] bg-[#241118] opacity-75 flex-col items-center justify-center p-[6px] text-center">
            <div className="text-[10px] text-[#E6CED3] font-medium line-clamp-2">
              {prevGift.name}
            </div>
          </div>

          <div
            className="w-[clamp(160px,50vw,196px)] h-[228px] sm:h-[238px] rounded-[22px] border-[2px] border-[#F4D08A] p-[16px] flex flex-col items-center justify-between shrink-0"
            style={{
              background: 'linear-gradient(160deg, #421926 0%, #200C13 100%)',
              boxShadow: '0 0 42px rgba(244, 208, 138, 0.28)',
            }}
          >
            <span className="px-[10px] py-[3px] rounded-full bg-[#4A3218] border border-[#D9A44E] text-[10px] font-bold text-[#FFE8B8]">
              HỘP QUÀ #03
            </span>
            <svg width="56" height="56" viewBox="0 0 56 56" fill="none" aria-hidden="true">
              <rect x="10" y="23" width="36" height="23" rx="3" fill="#9E1F34" stroke="#F4D08A" strokeWidth="1.8" />
              <rect x="7" y="16" width="42" height="9" rx="2.5" fill="#B8263F" stroke="#F4D08A" strokeWidth="1.8" />
              <path d="M28 16V46" stroke="#F4D08A" strokeWidth="3.5" />
              <path d="M28 16C22 10 16 12 18 16C20 18 25 17 28 16Z" fill="#F4D08A" />
              <path d="M28 16C34 10 40 12 38 16C36 18 31 17 28 16Z" fill="#F4D08A" />
            </svg>
            <div className="text-center">
              <div className="font-serif text-[16px] sm:text-[17px] font-semibold text-[#FFF6E5]">
                Bí mật đêm Noel
              </div>
              <div className="text-[11px] text-[#F4D08A]">Chờ kim chốt hạ</div>
            </div>
          </div>

          <div className="hidden min-[350px]:flex flex-1 min-w-[36px] max-w-[74px] h-[196px] rounded-[18px] border border-[#5E3540] bg-[#241118] opacity-75 flex-col items-center justify-center p-[6px] text-center">
            <div className="text-[10px] text-[#E6CED3] font-medium line-clamp-2">
              {nextGift.name}
            </div>
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-center gap-[14px] xl:gap-[18px] w-full">
          {GIFTS.map((g, idx) => {
            const isCenter = idx === 2;
            const isOuter = idx === 0 || idx === 4;
            if (isCenter) {
              return (
                <div
                  key={g.id}
                  className="w-[228px] xl:w-[266px] h-[268px] lg:h-[304px] rounded-[26px] border-[2px] border-[#F4D08A] p-[20px] xl:p-[22px] flex flex-col items-center justify-between shrink-0"
                  style={{
                    background:
                      'linear-gradient(160deg, #421926 0%, #281018 65%, #1A0B10 100%)',
                    boxShadow: '0 0 56px rgba(244, 208, 138, 0.30)',
                  }}
                >
                  <div className="px-[12px] py-[4px] rounded-full bg-[#4A3218] border border-[#D9A44E] text-[11px] font-bold tracking-[0.14em] text-[#FFE8B8]">
                    ✦ HỘP QUÀ BÍ ẨN #03
                  </div>
                  <div
                    className="w-[88px] h-[88px] xl:w-[96px] xl:h-[96px] rounded-[24px] flex items-center justify-center"
                    style={{
                      background:
                        'radial-gradient(circle, rgba(244, 208, 138, 0.28) 0%, rgba(66, 25, 38, 0.2) 75%)',
                    }}
                  >
                    <svg width="64" height="64" viewBox="0 0 68 68" fill="none" aria-hidden="true">
                      <rect x="12" y="28" width="44" height="28" rx="4" fill="#9E1F34" stroke="#F4D08A" strokeWidth="2" />
                      <rect x="9" y="20" width="50" height="10" rx="3" fill="#B8263F" stroke="#F4D08A" strokeWidth="2" />
                      <path d="M34 20V56" stroke="#F4D08A" strokeWidth="4" />
                      <path d="M34 20C27 12 19 14 21 20C23 23 30 21 34 20Z" fill="#F4D08A" />
                      <path d="M34 20C41 12 49 14 47 20C45 23 38 21 34 20Z" fill="#F4D08A" />
                    </svg>
                  </div>
                  <div className="text-center">
                    <div className="font-serif text-[19px] xl:text-[20px] font-semibold text-[#FFF6E5] mb-[4px]">
                      Bí mật đêm Noel
                    </div>
                    <div className="text-[12px] text-[#F4D08A]">
                      Đang chờ kim vàng chốt hạ
                    </div>
                  </div>
                </div>
              );
            }
            return (
              <div
                key={g.id}
                className={`rounded-[20px] border flex-col items-center justify-between p-[16px] shrink-0 ${
                  isOuter
                    ? 'hidden 2xl:flex w-[186px] h-[230px] border-[#44252E] bg-[#1C0D12] opacity-60'
                    : 'flex w-[180px] xl:w-[208px] h-[238px] lg:h-[264px] border-[#5E3540] bg-[#241118] opacity-85'
                }`}
              >
                <span className="text-[10px] tracking-[0.14em] uppercase text-[#E6CED3]">
                  {g.tag}
                </span>
                <div className="w-[66px] h-[66px] xl:w-[70px] xl:h-[70px] rounded-[18px] bg-[#311720] flex items-center justify-center">
                  <BoyfriendGiftIconSvg type={g.iconType} size={36} highlight={false} />
                </div>
                <div className="text-center">
                  <div className="text-[13.5px] xl:text-[14px] font-semibold text-[#FFF6E5]">
                    {g.name}
                  </div>
                  <div className="text-[11px] text-[#C89AA3]">{g.subtitle}</div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );

  const renderSpinningCarousel = () => (
    <div className="relative py-[22px] overflow-hidden w-full">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 z-30" aria-hidden="true">
        <svg width="24" height="18" viewBox="0 0 24 18" fill="none">
          <path d="M12 18L0 4L12 0L24 4L12 18Z" fill="#F4D08A" />
        </svg>
      </div>
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 z-30" aria-hidden="true">
        <svg width="24" height="18" viewBox="0 0 24 18" fill="none">
          <path d="M12 0L24 14L12 18L0 14L12 0Z" fill="#F4D08A" />
        </svg>
      </div>

      <div
        className="flex items-center"
        style={{
          gap: `${cardGap}px`,
          transform: `translateX(${translateX ?? 0}px)`,
          transition: spinning
            ? 'transform 5200ms cubic-bezier(0.12, 0.85, 0.18, 1)'
            : 'none',
        }}
      >
        {stripItems.map((g, i) => {
          const isWinnerSlot = i === winnerCardIndex;
          return (
            <div
              key={`${g.id}-${i}`}
              className={`shrink-0 rounded-[22px] border p-[18px] flex flex-col items-center justify-between ${
                locked && isWinnerSlot
                  ? 'border-[2px] border-[#F4D08A] bg-[#3E1722]'
                  : 'border-[#5E3540] bg-[#241118]'
              }`}
              style={{
                width: `${cardWidth}px`,
                height: isMobile ? '224px' : '278px',
                boxShadow:
                  locked && isWinnerSlot
                    ? '0 0 48px rgba(244, 208, 138, 0.4)'
                    : 'none',
              }}
            >
              <span className="px-[10px] py-[3px] rounded-full bg-[#381B24] text-[10px] font-bold text-[#F4D08A]">
                {g.id === fixedGift.id && locked ? '✦ TRÚNG ĐỊNH MỆNH' : g.tag}
              </span>
              <div className="w-[80px] h-[80px] rounded-[22px] bg-[#311720] flex items-center justify-center">
                <BoyfriendGiftIconSvg
                  type={g.iconType}
                  size={42}
                  highlight={locked && isWinnerSlot}
                />
              </div>
              <div className="text-center">
                <div className="text-[14.5px] font-semibold text-[#FFF6E5]">{g.name}</div>
                <div className="text-[11px] text-[#E6CED3]">{g.subtitle}</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  const rootClass = getScreenRootClass({
    isMobile,
    staticMode,
    showDeviceChrome,
    hasPreviewBar,
    mobilePadClass: 'px-[16px] py-[12px]',
  });

  if (isMobile) {
    return (
      <div className={rootClass} style={{ background: stageBg }}>
        {showDeviceChrome && (
          <PhoneStatusBar
            islandBgClass="bg-[#0B0608]"
            islandBorderClass="border-[#4A2530]"
          />
        )}

        <div className="relative z-10 w-full max-w-[440px] mx-auto flex-1 flex flex-col justify-between gap-2.5">
          <div className="flex items-center justify-between mt-[4px] gap-2 flex-wrap">
            <span className="text-[11px] font-semibold tracking-[0.14em] text-[#FAD4DC]">
              05 / 07 · KHO QUÀ
            </span>
            <span className="px-[10px] py-[4px] rounded-full border border-[#6E4932] bg-[#241612] text-[10px] font-semibold text-[#F4D08A]">
              {locked ? 'Đã chốt!' : '1 Lượt Quay'}
            </span>
          </div>

          <div className="flex flex-col items-center my-auto w-full">
            <div className="text-[11px] tracking-[0.14em] text-[#F4D08A] font-semibold mb-[6px]">
              ✦ ĐỊNH MỆNH GIÁNG SINH
            </div>
            <h1 className="font-serif text-[clamp(21px,6vw,25px)] leading-[1.2] font-semibold text-[#FFF6E5] text-center mb-[14px]">
              Thử vận may đêm Noel<br />của anh nào!
            </h1>

            <div ref={carouselViewportRef} className="w-full overflow-hidden">
              {translateX !== null ? renderSpinningCarousel() : renderStaticCarousel()}
            </div>
          </div>

          <div className="flex flex-col items-center gap-[10px]">
            <button
              type="button"
              onClick={startRiggedSpin}
              disabled={spinning || locked}
              className="btn-gold-primary w-full min-h-[48px] py-[14px] rounded-full text-center text-[14px] font-bold tracking-[0.04em] cursor-pointer"
            >
              {spinning
                ? 'ĐANG QUAY VẬN MAY...'
                : locked
                  ? '✦ ĐÃ CHỐT QUÀ! ĐANG MỞ...'
                  : 'BẮT ĐẦU QUAY QUÀ'}
            </button>
            {showDeviceChrome && <PhoneHomeIndicator barClass="bg-[#6E3B49]" />}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={rootClass} style={{ background: stageBg }}>
      <div className="relative z-10 w-full max-w-[1320px] mx-auto flex-1 flex flex-col justify-between gap-4">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div className="px-[14px] py-[6px] rounded-full border border-[#5E3540] bg-[#241118] text-[#FAD4DC] text-[12px] font-semibold tracking-[0.14em]">
            KHO QUÀ BÍ MẬT · SẴN SÀNG QUAY
          </div>
          <div className="px-[16px] py-[8px] rounded-full border border-[#6E4932] bg-[#241612] text-[12px] font-semibold text-[#F4D08A]">
            Lượt quay còn lại: {locked ? '0 / 1' : '1 / 1'}
          </div>
        </div>

        <div className="flex flex-col items-center my-auto w-full">
          <div className="inline-flex items-center gap-[8px] px-[16px] py-[6px] rounded-full border border-[#6E3E4B] bg-[#261219] text-[#F4D08A] text-[11px] xl:text-[12px] font-semibold tracking-[0.16em] mb-[10px]">
            <span>✦ DUY NHẤT 1 LƯỢT QUAY · ĐỊNH MỆNH GIÁNG SINH</span>
          </div>

          <h1 className="font-serif text-[clamp(28px,3vw,44px)] leading-[1.15] font-semibold text-[#FFF6E5] text-center mb-[16px]">
            Thử vận may đêm Noel của anh nào!
          </h1>

          <div ref={carouselViewportRef} className="w-full max-w-[1180px] overflow-hidden">
            {translateX !== null ? renderSpinningCarousel() : renderStaticCarousel()}
          </div>

          <div className="mt-[16px] flex flex-col items-center gap-[8px]">
            <button
              type="button"
              onClick={startRiggedSpin}
              disabled={spinning || locked}
              className="btn-gold-primary min-h-[50px] px-[40px] py-[14px] rounded-full text-[15px] font-bold tracking-[0.06em] cursor-pointer"
            >
              {spinning
                ? 'ĐANG QUAY VẬN MAY...'
                : locked
                  ? '✦ ĐÃ CHỐT QUÀ ĐỊNH MỆNH!'
                  : 'BẮT ĐẦU QUAY QUÀ'}
            </button>
            <div className="text-[12px] text-[#E6CED3] text-center">
              Chỉ 1 lượt duy nhất — món quà nào của em đang chờ anh?
            </div>
          </div>
        </div>

        <ActProgressFooter
          activeStep={5}
          label="05 / 07 · Vòng Quay Quà Định Mệnh"
          hint="Khoảnh khắc chốt món quà định mệnh dành riêng cho anh"
          inactiveDotClass="bg-[#4E2832]"
          textClass="text-[#C89AA3]"
          labelClass="text-[#FFF6E5]"
        />
      </div>
    </div>
  );
};

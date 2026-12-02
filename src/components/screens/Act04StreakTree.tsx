import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MemoryEntry, ScreenCommonProps } from '../../types/christmas';
import { SantaChibiPuppet, SantaPose } from '../animations/SantaChibiPuppet';
import {
  LuxuryChristmasTree3D,
  TreeScreenAnchors,
} from '../three/LuxuryChristmasTree3D';
import {
  ActProgressFooter,
  PhoneHomeIndicator,
  PhoneStatusBar,
  getScreenRootClass,
} from '../ScreenChrome';

type TreeSequenceStage =
  | 'ready'
  | 'igniting'
  | 'walking-in'
  | 'placing'
  | 'waving'
  | 'walking-out'
  | 'gift-ready';

interface Act04Props extends ScreenCommonProps {
  memories: MemoryEntry[];
  onSaveMemory: (entry: MemoryEntry) => void;
  initialOpenMemoryYear?: number | null;
  initialTreeStage?: 'ready' | 'santa-delivered';
  onNext?: () => void;
}

export const Act04StreakTree: React.FC<Act04Props> = ({
  isMobile = false,
  staticMode = false,
  showDeviceChrome = false,
  hasPreviewBar = false,
  memories,
  onSaveMemory,
  initialOpenMemoryYear = null,
  initialTreeStage = 'ready',
  onNext,
}) => {
  const [treeStage, setTreeStage] = useState<TreeSequenceStage>(
    initialTreeStage === 'santa-delivered' ? 'gift-ready' : 'ready'
  );
  const [boxPlaced, setBoxPlaced] = useState<boolean>(
    initialTreeStage === 'santa-delivered'
  );
  const [giftHovered, setGiftHovered] = useState(false);
  const [anchors, setAnchors] = useState<TreeScreenAnchors | null>(null);
  const [drawerYear, setDrawerYear] = useState<number | null>(initialOpenMemoryYear);
  const [editMode, setEditMode] = useState(false);
  const timersRef = useRef<number[]>([]);

  const clearSequenceTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    return () => clearSequenceTimers();
  }, []);

  useEffect(() => {
    if (drawerYear === null || staticMode) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setEditMode(false);
        setDrawerYear(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [drawerYear, staticMode]);

  const handleAnchorsUpdate = useCallback((next: TreeScreenAnchors) => {
    setAnchors(next);
  }, []);

  const activeMemory =
    memories.find((m) => m.year === drawerYear) ?? memories[2] ?? memories[0];

  const [formTitle, setFormTitle] = useState('');
  const [formNote, setFormNote] = useState('');
  const [formImage, setFormImage] = useState('');

  const lit2026 = treeStage !== 'ready';
  const deliveryActive =
    treeStage === 'igniting' ||
    treeStage === 'walking-in' ||
    treeStage === 'placing' ||
    treeStage === 'waving';

  const openYearMemory = (year: number) => {
    if (staticMode) return;
    const found = memories.find((m) => m.year === year) ?? memories[0];
    setDrawerYear(year);
    setEditMode(false);
    setFormTitle(found.title);
    setFormNote(found.note);
    setFormImage(found.imageSrc);
  };

  const handleIgnite2026 = () => {
    if (staticMode || (treeStage !== 'ready' && treeStage !== 'gift-ready')) return;
    clearSequenceTimers();
    setBoxPlaced(false);
    setGiftHovered(false);
    setTreeStage('igniting');

    timersRef.current = [
      window.setTimeout(() => setTreeStage('walking-in'), 1250),
      window.setTimeout(() => setTreeStage('placing'), 3050),
      window.setTimeout(() => {
        setBoxPlaced(true);
        setTreeStage('waving');
      }, 3900),
      window.setTimeout(() => setTreeStage('walking-out'), 5500),
      window.setTimeout(() => setTreeStage('gift-ready'), 7000),
    ];
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxDim = 640;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);
        setFormImage(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!drawerYear) return;
    onSaveMemory({
      id: `mem-${drawerYear}-${Date.now()}`,
      year: drawerYear,
      title: formTitle.trim() || `Kỷ niệm Noel ${drawerYear}`,
      dateLabel: `24 · 12 · ${drawerYear}`,
      location: activeMemory.location || 'Hai đứa mình',
      note: formNote.trim() || activeMemory.note,
      imageSrc: formImage || activeMemory.imageSrc,
      isUserAdded: true,
    });
    setEditMode(false);
  };

  const stageBg =
    'radial-gradient(circle at 50% 42%, rgba(244, 208, 138, 0.22) 0%, rgba(16, 54, 44, 0.88) 42%, rgba(7, 23, 20, 1) 82%), #071714';

  // ── 3D WEBGL CHRISTMAS TREE + 360° ROTATION + STUDIO ANIMATED SANTA + DIRECT 3D GIFT CLICK ──
  const renderLuxuryTree = (compact: boolean) => {
    const defaultScalePx = compact ? 44 : 70;
    const scalePx = anchors?.scalePx ?? defaultScalePx;
    const santaSize = Math.round(
      Math.min(compact ? 126 : 174, Math.max(compact ? 94 : 130, scalePx * 2.34))
    );
    const santaHeight = Math.round(santaSize * (640 / 560));

    const stopX = anchors?.santaStop.x ?? (compact ? 130 : 260);
    const dropX = anchors?.giftDrop.x ?? (compact ? 188 : 352);
    const floorY = anchors?.floorY ?? (compact ? 290 : 420);

    // Boot soles sit at bottom pad (18/640) inside the 560x640 studio sprite -> align cleanly onto 3D floor plane
    const santaTopY = Math.round(
      floorY - santaHeight + Math.round(santaHeight * (18 / 640)) + 6
    );
    const placingX = dropX - santaSize * 0.72;
    const stopLeft = stopX - santaSize * 0.5;
    const waveLeft = stopLeft - (compact ? 8 : 14);
    const offscreenLeft = -(santaSize + (compact ? 64 : 130));

    const santaVisible =
      (staticMode && initialTreeStage === 'santa-delivered') ||
      treeStage === 'walking-in' ||
      treeStage === 'placing' ||
      treeStage === 'waving' ||
      treeStage === 'walking-out';

    let santaTargetLeft = stopLeft;
    if (staticMode) santaTargetLeft = waveLeft;
    else if (treeStage === 'placing') santaTargetLeft = placingX;
    else if (treeStage === 'waving') santaTargetLeft = waveLeft;
    else if (treeStage === 'walking-out') santaTargetLeft = offscreenLeft;

    const stageBoxClass = compact
      ? staticMode || showDeviceChrome
        ? 'w-full max-w-[348px] h-[clamp(250px,42dvh,338px)]'
        : 'w-full max-w-[min(94vw,380px)] h-[clamp(260px,44dvh,366px)]'
      : staticMode
        ? 'w-full max-w-[660px] h-[488px]'
        : 'w-full max-w-[min(94vw,720px)] h-[clamp(300px,50dvh,512px)]';

    return (
      <div
        className={`relative mx-auto flex items-center justify-center overflow-visible ${stageBoxClass}`}
      >
        {/* Subtle 360deg drag cue pill */}
        {!staticMode && !deliveryActive && (
          <div className="pointer-events-none absolute top-1 right-1 sm:right-2 z-20 px-2.5 py-1 rounded-full border border-[#386B5B]/70 bg-[#0A221B]/75 backdrop-blur-sm text-[10px] sm:text-[11px] font-medium text-[#BEE8D8]">
            🔄 Kéo xoay cây 360°
          </div>
        )}

        {/* Interactive 360deg Three.js WebGL2 Christmas Tree + Grounded Velvet Skirt + Direct 3D Raycasted Gift */}
        <LuxuryChristmasTree3D
          lit2026={lit2026}
          boxPlaced={boxPlaced}
          giftHovered={giftHovered}
          giftReady={treeStage === 'gift-ready'}
          deliveryActive={deliveryActive}
          staticMode={staticMode}
          compact={compact}
          onAnchorsUpdate={handleAnchorsUpdate}
          onGiftHoverChange={setGiftHovered}
          onGiftClick={() => {
            if (treeStage === 'gift-ready' || staticMode) onNext?.();
          }}
        />

        {/* Projected Crystal Memory Orb Hotspots (Occlude cleanly when rotated behind the tree!) */}
        <div className="pointer-events-none absolute inset-0 z-20">
          {anchors?.orbs.map((orb) => {
            const is2026 = orb.year === 2026;
            const isLit = !is2026 || lit2026;
            const orbPx = is2026 ? (compact ? 40 : 50) : compact ? 32 : 40;
            return (
              <button
                key={orb.year}
                type="button"
                onClick={() => {
                  if (staticMode || !orb.visible) return;
                  if (is2026 && !lit2026) handleIgnite2026();
                  else openYearMemory(orb.year);
                }}
                aria-label={`Kỷ niệm năm ${orb.year}`}
                style={{
                  left: orb.x,
                  top: orb.y,
                  width: orbPx,
                  height: orbPx,
                  opacity: orb.depthOpacity,
                  pointerEvents: orb.visible ? 'auto' : 'none',
                  transform: `translate(-50%, -50%) scale(${0.86 + orb.depthOpacity * 0.14})`,
                }}
                className={`absolute rounded-full flex items-center justify-center cursor-pointer transition-transform duration-150 hover:scale-110 active:scale-95 ${
                  isLit
                    ? 'border-[1.8px] border-[#FFF3CF] bg-gradient-to-br from-[#FCE7A2]/92 via-[#E7B657]/88 to-[#B87D24]/92 text-[#1A1003] shadow-[0_0_24px_rgba(244,208,138,0.62)]'
                    : 'border-[1.8px] border-[#9EC5FA] bg-gradient-to-br from-[#27557B]/88 to-[#122D45]/92 text-[#FFF6E5] shadow-[0_0_20px_rgba(138,180,248,0.45)]'
                }`}
              >
                {is2026 && !lit2026 && (
                  <span
                    aria-hidden
                    className="pointer-events-none absolute -inset-[5px] rounded-full border border-dashed border-[#F4D08A]/75 animate-spin"
                    style={{ animationDuration: '9s' }}
                  />
                )}
                <span
                  aria-hidden
                  className="pointer-events-none absolute top-[14%] left-[18%] w-[30%] h-[18%] rounded-full bg-white/55 -rotate-30"
                />
                <span
                  className={`font-bold tracking-tight ${
                    is2026
                      ? compact
                        ? 'text-[10.5px]'
                        : 'text-[12.5px]'
                      : compact
                        ? 'text-[9px]'
                        : 'text-[10.5px]'
                  }`}
                >
                  {orb.year}
                </span>
              </button>
            );
          })}
        </div>

        {/* Studio Multi-Frame Animated Santa Chibi Walking & Stepping Along 3D Tree Floor */}
        <AnimatePresence>
          {santaVisible && (
            <motion.div
              key="santa-tree-actor"
              initial={
                staticMode
                  ? { left: waveLeft, opacity: 1 }
                  : { left: offscreenLeft, opacity: 0 }
              }
              animate={{
                left: santaTargetLeft,
                opacity: treeStage === 'walking-out' ? [1, 1, 0] : 1,
              }}
              exit={{ opacity: 0 }}
              transition={{
                left: {
                  duration:
                    treeStage === 'walking-in'
                      ? 1.75
                      : treeStage === 'walking-out'
                        ? 1.45
                        : 0.45,
                  ease:
                    treeStage === 'walking-in'
                      ? [0.22, 1, 0.36, 1]
                      : 'easeInOut',
                },
                opacity: {
                  duration: treeStage === 'walking-out' ? 1.45 : 0.35,
                },
              }}
              style={{
                position: 'absolute',
                top: santaTopY,
                zIndex: 28,
              }}
              className="pointer-events-none"
            >
              <SantaChibiPuppet
                pose={staticMode ? 'waving' : (treeStage as SantaPose)}
                carryingGift={!boxPlaced && !staticMode}
                facing={treeStage === 'walking-out' ? 'left' : 'right'}
                size={santaSize}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  };

  // ── MINIMAL DRAFT YEAR MEMORY MODAL (04B) ───────────────────────────────────
  const renderDraftMemoryModal = () => {
    const overlayPos =
      !staticMode && !showDeviceChrome
        ? 'fixed inset-0 z-40 overflow-y-auto bg-[#040E0C]/92 p-4 flex items-start sm:items-center justify-center'
        : 'absolute inset-0 z-30 flex items-center justify-center bg-[#040E0C]/86 p-[14px] overflow-y-auto';

    const closeModal = () => {
      if (staticMode) return;
      setEditMode(false);
      setDrawerYear(null);
    };

    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="memory-drawer-title"
        onClick={closeModal}
        className={overlayPos}
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className={`w-full rounded-[24px] border-[1.5px] border-[#D9A44E] overflow-y-auto flex flex-col justify-between my-auto ${
            isMobile
              ? staticMode
                ? 'h-full p-[16px]'
                : 'max-h-full max-w-[440px] p-4 sm:p-5 gap-3'
              : 'max-h-[90dvh] max-w-[780px] p-6 xl:p-[30px]'
          }`}
          style={{
            background:
              'linear-gradient(155deg, rgba(16, 46, 39, 0.98) 0%, rgba(8, 24, 21, 0.99) 100%)',
            boxShadow: '0 28px 80px rgba(0, 0, 0, 0.65)',
          }}
        >
          <div className="flex items-center justify-between gap-2 flex-wrap mb-[10px]">
            <div className="flex items-center gap-[6px] flex-wrap">
              {[2023, 2024, 2025, 2026].map((yr) => (
                <button
                  key={yr}
                  type="button"
                  onClick={() => openYearMemory(yr)}
                  className={`min-h-[34px] px-[12px] py-[5px] rounded-full text-[11.5px] font-semibold border cursor-pointer transition-colors ${
                    activeMemory.year === yr
                      ? 'border-[#F4D08A] bg-[#F4D08A] text-[#1A1205]'
                      : 'border-[#255C4D] bg-[#0E2B24] text-[#D7EFE6] hover:border-[#7BE0BE]'
                  }`}
                >
                  {yr}
                </button>
              ))}
            </div>
            <span className="text-[10.5px] font-semibold tracking-[0.12em] text-[#7BE0BE] uppercase">
              KỶ NIỆM NĂM {activeMemory.year}
            </span>
          </div>

          {editMode && !staticMode ? (
            <form
              onSubmit={handleSaveForm}
              className={`grid gap-[16px] my-auto ${
                isMobile ? 'grid-cols-1' : 'grid-cols-2 items-center'
              }`}
            >
              <div className="flex flex-col items-center">
                <div className="w-[180px] rounded-[10px] bg-[#FAF3E6] p-[10px] pb-[14px] shadow-xl">
                  <div className="w-full h-[142px] rounded-[6px] overflow-hidden mb-[6px]">
                    <img
                      src={formImage || activeMemory.imageSrc}
                      alt="Xem trước"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="font-script text-[17px] text-[#4A1722] text-center">
                    {formTitle || activeMemory.title}
                  </div>
                </div>
                <label className="mt-[10px] px-[14px] py-[7px] rounded-full border border-[#D9A44E] bg-[#1B332B] text-[#F4D08A] text-[12px] font-semibold cursor-pointer">
                  📷 Thay ảnh năm {activeMemory.year}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="space-y-[10px]">
                <div>
                  <label className="block text-[11px] text-[#9CD8C4] mb-[4px]">
                    Tiêu đề năm {activeMemory.year}
                  </label>
                  <input
                    type="text"
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    className="w-full px-[12px] py-[8px] rounded-[10px] bg-[#0B1E19] border border-[#2A6252] text-[13px] text-[#FFF6E5]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[#9CD8C4] mb-[4px]">
                    Kỷ niệm đáng nhớ
                  </label>
                  <textarea
                    rows={3}
                    value={formNote}
                    onChange={(e) => setFormNote(e.target.value)}
                    className="w-full px-[12px] py-[8px] rounded-[10px] bg-[#0B1E19] border border-[#2A6252] text-[13px] text-[#FFF6E5]"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-[10px] rounded-full bg-[#F4D08A] text-[#1C1206] text-[13px] font-bold cursor-pointer"
                >
                  ✓ Lưu lại năm {activeMemory.year}
                </button>
              </div>
            </form>
          ) : (
            <div
              className={`flex items-center my-auto ${
                isMobile ? 'flex-col gap-[12px]' : 'gap-[28px]'
              }`}
            >
              <div
                className={`rounded-[12px] bg-[#FAF3E6] shadow-2xl shrink-0 -rotate-2 ${
                  isMobile ? 'w-[172px] p-[9px] pb-[14px]' : 'w-[228px] p-[12px] pb-[18px]'
                }`}
              >
                <div
                  className={`w-full rounded-[6px] overflow-hidden mb-[8px] ${
                    isMobile ? 'h-[138px]' : 'h-[196px]'
                  }`}
                >
                  <img
                    src={activeMemory.imageSrc}
                    alt={activeMemory.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="font-script text-[18px] text-[#4A1722] text-center">
                  Noel {activeMemory.year} ♥
                </div>
              </div>

              <div className="flex-1 text-center sm:text-left">
                <div className="inline-block px-[10px] py-[4px] rounded-full bg-[#1C473B] text-[#A8F0D8] text-[11px] font-semibold mb-[8px]">
                  {activeMemory.dateLabel} · {activeMemory.location}
                </div>
                <h3
                  id="memory-drawer-title"
                  className={`font-serif font-semibold text-[#FFF6E5] mb-[8px] ${
                    isMobile ? 'text-[20px]' : 'text-[26px]'
                  }`}
                >
                  {activeMemory.title}
                </h3>
                <p
                  className={`text-[#DCEEE7] font-light leading-[1.6] mb-[14px] ${
                    isMobile ? 'text-[12.5px]' : 'text-[14.5px]'
                  }`}
                >
                  “{activeMemory.note}”
                </p>

                {!staticMode && (
                  <button
                    type="button"
                    onClick={() => {
                      setFormTitle(activeMemory.title);
                      setFormNote(activeMemory.note);
                      setFormImage(activeMemory.imageSrc);
                      setEditMode(true);
                    }}
                    className="min-h-[38px] px-[16px] py-[7px] rounded-full border border-[#458B76] bg-[#14382E] hover:border-[#F4D08A] text-[#F4D08A] text-[12px] font-semibold cursor-pointer transition-colors"
                  >
                    ✏️ Sửa ảnh &amp; chữ năm {activeMemory.year}
                  </button>
                )}
              </div>
            </div>
          )}

          <div className="pt-[12px] mt-[10px] border-t border-[#1D473B] flex justify-center sm:justify-end">
            <button
              type="button"
              onClick={closeModal}
              className={`btn-gold-primary min-h-[44px] px-[28px] py-[11px] rounded-full text-[13.5px] font-bold cursor-pointer ${
                isMobile ? 'w-full' : ''
              }`}
            >
              Quay lại cây thông
            </button>
          </div>
        </div>
      </div>
    );
  };

  const rootClass = getScreenRootClass({
    isMobile,
    staticMode,
    showDeviceChrome,
    hasPreviewBar,
    mobilePadClass: 'px-[18px] py-[14px]',
    desktopPadYClass: 'lg:px-12 xl:px-[64px] pt-5 xl:pt-8',
  });

  // ── MOBILE LAYOUT ───────────────────────────────────────────────────────────
  if (isMobile) {
    return (
      <div className={rootClass} style={{ background: stageBg }}>
        {showDeviceChrome && (
          <PhoneStatusBar
            islandBgClass="bg-[#030A08]"
            islandBorderClass="border-[#193B32]"
          />
        )}

        <div className="relative z-10 w-full max-w-[440px] mx-auto flex-1 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between gap-2 mt-[4px] flex-wrap">
            <span className="text-[10px] sm:text-[10.5px] font-semibold tracking-[0.14em] text-[#7BE0BE]">
              04 / 07 · CÂY THÔNG 3D PHA LÊ
            </span>
            <span className="px-[10px] py-[4px] rounded-full border border-[#6E5629] bg-[#1C2115] text-[10px] font-bold text-[#F4D08A]">
              Chuỗi {lit2026 ? 4 : 3} mùa
            </span>
          </div>

          <div className="text-center mt-[2px]">
            <h1 className="font-serif text-[21px] sm:text-[23px] leading-[1.18] font-semibold text-[#FFF6E5]">
              Cây Thông <span className="italic text-[#F4D08A]">2023 → 2026</span>
            </h1>
            <p className="text-[11px] sm:text-[11.5px] text-[#A8D6C6] mt-[2px]">
              Chạm quả cầu xem kỷ niệm · Kéo xoay cây 360°
            </p>
          </div>

          <div className="my-auto">{renderLuxuryTree(true)}</div>

          <div className="flex flex-col gap-[8px] shrink-0">
            <div className="grid grid-cols-4 gap-[6px]">
              {[2023, 2024, 2025, 2026].map((yr) => {
                const isLit = yr !== 2026 || lit2026;
                return (
                  <button
                    key={yr}
                    type="button"
                    onClick={() => {
                      if (yr === 2026 && !lit2026) handleIgnite2026();
                      else openYearMemory(yr);
                    }}
                    className={`min-h-[40px] py-[7px] rounded-full border text-[11.5px] font-bold cursor-pointer transition-colors ${
                      isLit
                        ? 'border-[#D9A44E] bg-[#16362C] text-[#F4D08A] hover:bg-[#1E473A]'
                        : 'border-[#F4D08A] bg-[#2D2614] text-[#FFF6E5]'
                    }`}
                  >
                    {yr}
                  </button>
                );
              })}
            </div>

            {!lit2026 ? (
              <button
                type="button"
                onClick={handleIgnite2026}
                className="btn-gold-primary w-full min-h-[48px] py-[13px] rounded-full text-[13.5px] font-bold cursor-pointer"
              >
                Thắp sáng năm 2026
              </button>
            ) : treeStage === 'gift-ready' ? (
              <div className="flex items-center justify-center gap-2 py-[4px] flex-wrap text-center">
                <span className="text-[11.5px] text-[#FFE8B8]">
                  Chạm trực tiếp vào <strong>hộp quà ngay dưới gốc cây</strong> để mở!
                </span>
                {!staticMode && (
                  <button
                    type="button"
                    onClick={handleIgnite2026}
                    className="min-h-[34px] px-3 py-1 rounded-full border border-[#D9A44E]/50 bg-[#14332A] hover:border-[#F4D08A] text-[#F4D08A] text-[10.5px] font-semibold cursor-pointer transition-colors"
                  >
                    ↻ Xem lại Santa
                  </button>
                )}
              </div>
            ) : (
              <div className="text-center text-[11.5px] text-[#FFE8B8] py-[4px]">
                {treeStage === 'igniting' && 'Quả cầu 2026 đang bừng sáng rực rỡ...'}
                {treeStage === 'walking-in' && 'Cô nàng Santa đang bước lại gần gốc thông...'}
                {treeStage === 'placing' && 'Đang cúi người đặt hộp quà ngay dưới gốc cây...'}
                {treeStage === 'waving' && 'Đặt ngay gốc thông rồi nè! Santa đang vẫy tay...'}
                {treeStage === 'walking-out' && 'Hoàn thành nhiệm vụ! Santa đang rời đi...'}
              </div>
            )}

            {showDeviceChrome && (
              <PhoneHomeIndicator barClass="bg-[#2E6B5A]" className="pt-[2px]" />
            )}
          </div>
        </div>

        {drawerYear !== null && renderDraftMemoryModal()}
      </div>
    );
  }

  // ── DESKTOP / WIDE TABLET LAYOUT ────────────────────────────────────────────
  return (
    <div className={rootClass} style={{ background: stageBg }}>
      <div className="relative z-10 w-full max-w-[1320px] mx-auto flex-1 flex flex-col justify-between gap-3">
        <div className="flex items-center justify-center lg:justify-between gap-3 flex-wrap">
          <div className="inline-flex items-center gap-[10px] px-[14px] py-[6px] rounded-full border border-[#6E5629] bg-[#1C2115] text-[#F4D08A] text-[11.5px] xl:text-[12px] font-bold tracking-[0.12em]">
            <span>CHUỖI {lit2026 ? 4 : 3} MÙA GIÁNG SINH LIÊN TIẾP · 2023 → 2026</span>
          </div>

          <div className="flex items-center gap-[8px] flex-wrap justify-center">
            {[2023, 2024, 2025, 2026].map((yr) => {
              const isLit = yr !== 2026 || lit2026;
              return (
                <button
                  key={yr}
                  type="button"
                  onClick={() => {
                    if (yr === 2026 && !lit2026) handleIgnite2026();
                    else openYearMemory(yr);
                  }}
                  className={`min-h-[36px] px-[14px] py-[5px] rounded-full border text-[12px] font-bold cursor-pointer transition-colors ${
                    isLit
                      ? 'border-[#D9A44E] bg-[#14332A] text-[#F4D08A] hover:bg-[#1C4539]'
                      : 'border-[#F4D08A] bg-[#2D2614] text-[#FFF6E5] hover:bg-[#3A301A]'
                  }`}
                >
                  {yr}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col items-center my-auto w-full">
          <div className="text-center mb-[2px]">
            <h1 className="font-serif text-[clamp(24px,2.8vw,38px)] leading-[1.15] font-semibold text-[#FFF6E5]">
              Cây Thông Pha Lê 3D ·{' '}
              <span className="italic text-[#F4D08A]">Giữ Chuỗi 2023 → 2026</span>
            </h1>
            <p className="text-[12.5px] xl:text-[13.5px] text-[#A8D6C6] mt-[3px]">
              Kéo xoay tự do 360° để ngắm cây thông · Chạm quả cầu xem kỷ niệm rồi thắp sáng 2026 nha!
            </p>
          </div>

          {renderLuxuryTree(false)}

          {!lit2026 ? (
            <button
              type="button"
              onClick={handleIgnite2026}
              className="btn-gold-primary mt-[4px] min-h-[48px] px-[36px] py-[13px] rounded-full text-[14.5px] font-bold cursor-pointer"
            >
              Thắp sáng năm 2026
            </button>
          ) : treeStage === 'gift-ready' ? (
            <div className="mt-[4px] flex items-center justify-center gap-3 flex-wrap text-center">
              <div className="text-[13px] font-medium text-[#FFE8B8]">
                Hộp quà đã nằm ngay dưới gốc cây — bấm trực tiếp vào{' '}
                <strong>hộp quà trên thảm nhung</strong> để mở nhé!
              </div>
              {!staticMode && (
                <button
                  type="button"
                  onClick={handleIgnite2026}
                  className="min-h-[36px] px-3.5 py-1.5 rounded-full border border-[#D9A44E]/55 bg-[#14332A] hover:bg-[#1C4539] hover:border-[#F4D08A] text-[#F4D08A] text-[12px] font-semibold cursor-pointer transition-colors"
                >
                  ↻ Xem lại Santa
                </button>
              )}
            </div>
          ) : (
            <div className="mt-[4px] text-[13px] font-medium text-[#FFE8B8] text-center">
              {treeStage === 'igniting' && 'Dòng ánh sáng vàng đang xoáy thắp sáng toàn bộ cây thông 3D...'}
              {treeStage === 'walking-in' && 'Cô nàng Santa Chibi đang bước tới bên gốc cây thông...'}
              {treeStage === 'placing' && 'Santa đang cúi xuống đặt hộp quà ngay lên thảm nhung dưới gốc thông...'}
              {treeStage === 'waving' && 'Đặt quà ngay gốc cây rồi! Cô nàng đang nháy mắt vẫy tay chào anh đó...'}
              {treeStage === 'walking-out' && 'Santa đã hoàn thành nhiệm vụ và đang rời khỏi sân khấu...'}
            </div>
          )}
        </div>

        <ActProgressFooter
          activeStep={4}
          label="04 / 07 · Cây Thông Pha Lê 3D Giữ Chuỗi"
          hint="Kéo xoay 360° · Bấm quả cầu xem kỷ niệm · Chạm hộp quà dưới gốc cây để nhận quà"
          inactiveDotClass="bg-[#1F4A3E]"
          textClass="text-[#88B8A7]"
          labelClass="text-[#F4FFF9]"
        />
      </div>

      {drawerYear !== null && renderDraftMemoryModal()}
    </div>
  );
};

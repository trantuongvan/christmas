import { albumLink } from '../../useMemories';
import { MemoryCamera } from '../MemoryCamera';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { MemoryEntry, ScreenCommonProps } from '../../types/christmas';
import { SantaChibiPuppet } from '../animations/SantaChibiPuppet';
import {
  LuxuryChristmasTree3D,
  TreeScreenAnchors,
} from '../three/LuxuryChristmasTree3D';
import {
  ActProgress,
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
  storageFailed?: boolean;
  syncStatus?: string;
  onSync?: () => void;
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
  storageFailed,
  syncStatus,
  onSync,
  onSaveMemory,
  initialOpenMemoryYear = null,
  initialTreeStage = 'ready',
  onNext,
}) => {
  const [treeStage, setTreeStage] = useState<TreeSequenceStage>(
    initialTreeStage === 'santa-delivered' ? 'gift-ready' : 'ready'
  );
  const reduceMotion = useReducedMotion();
  const treeStageRef = useRef<HTMLDivElement>(null);
  const santaActorRef = useRef<HTMLDivElement>(null);
  const [entranceInset, setEntranceInset] = useState(0);
  const [exitDistance, setExitDistance] = useState(0);
  const [giftHovered, setGiftHovered] = useState(false);
  const [anchors, setAnchors] = useState<TreeScreenAnchors | null>(null);
  const [drawerYear, setDrawerYear] = useState<number | null>(initialOpenMemoryYear);
  const [editMode, setEditMode] = useState(false);
  useEffect(() => {
    const next = {
      igniting: { stage: 'walking-in', pause: 480 },
      placing: { stage: 'waving', pause: 280 },
      waving: { stage: 'walking-out', pause: 520 },
    } as const;
    if (treeStage !== 'igniting' && treeStage !== 'placing' && treeStage !== 'waving') return;

    const { stage, pause } = next[treeStage];
    const timer = window.setTimeout(() => {
      if (stage === 'walking-out') {
        const actor = santaActorRef.current;
        const screen = actor?.closest('[data-scene="tree"]');
        if (actor && screen) {
          setExitDistance(actor.getBoundingClientRect().right - screen.getBoundingClientRect().left + 12);
        }
      }
      setTreeStage(stage);
    }, pause);
    return () => window.clearTimeout(timer);
  }, [treeStage]);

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
  const deliveryActive = lit2026 && treeStage !== 'gift-ready';
  const boxPlaced = treeStage === 'waving' || treeStage === 'walking-out' || treeStage === 'gift-ready';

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
    setGiftHovered(false);
    const stage = treeStageRef.current;
    const screen = stage?.closest('[data-scene="tree"]');
    if (stage && screen) {
      setEntranceInset(stage.getBoundingClientRect().left - screen.getBoundingClientRect().left);
    }
    setTreeStage(reduceMotion ? 'gift-ready' : 'igniting');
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
      ...activeMemory,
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

  // ── 3D WEBGL CHRISTMAS TREE + 360° ROTATION + STUDIO ANIMATED SANTA + DIRECT 3D GIFT CLICK ──
  const renderLuxuryTree = (compact: boolean) => {
    const defaultScalePx = compact ? 44 : 70;
    const scalePx = anchors?.scalePx ?? defaultScalePx;
    const santaSize = Math.round(
      Math.min(compact ? 126 : 174, Math.max(compact ? 94 : 130, scalePx * 2.34))
    );
    const santaHeight = Math.round(santaSize * (640 / 560));

    const dropX = anchors?.giftDrop.x ?? (compact ? 188 : 352);
    const floorY = anchors?.floorY ?? (compact ? 290 : 420);

    // Boot soles sit at bottom pad (18/640) inside the 560x640 studio sprite -> align cleanly onto 3D floor plane
    const santaTopY = Math.round(
      floorY - santaHeight + Math.round(santaHeight * (18 / 640)) + 6
    );
    const placingX = dropX - santaSize * 0.72;
    const entranceDistance = entranceInset + placingX + santaSize + 12;
    const walkSpeed = compact ? 240 : 390;
    const walkingIn = treeStage === 'walking-in';
    const walkingOut = treeStage === 'walking-out';
    const santaPose = staticMode && initialTreeStage === 'santa-delivered'
      ? 'waving'
      : treeStage === 'ready' || treeStage === 'igniting' || treeStage === 'gift-ready'
        ? null
        : treeStage;

    const stageBoxClass = compact
      ? staticMode || showDeviceChrome
        ? 'w-full max-w-[348px] h-[clamp(250px,42dvh,338px)]'
        : 'w-full max-w-[min(94vw,380px)] h-[clamp(260px,44dvh,366px)]'
      : staticMode
        ? 'w-full max-w-[660px] h-[488px]'
        : 'w-full max-w-[min(94vw,720px)] h-[clamp(300px,50dvh,512px)]';

    return (
      <div
        ref={treeStageRef}
        className={`relative mx-auto flex items-center justify-center overflow-visible ${stageBoxClass}`}
      >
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
                  openYearMemory(orb.year);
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
          {santaPose && (
            <motion.div
              key="santa-tree-actor"
              ref={santaActorRef}
              data-santa-delivery={santaPose}
              initial={staticMode ? false : { x: -entranceDistance }}
              animate={{ x: walkingOut ? -exitDistance : 0 }}
              transition={{
                x: {
                  duration: Math.max(0.75, (walkingOut ? exitDistance : entranceDistance) / walkSpeed),
                  ease: walkingOut ? [0.35, 0, 0.6, 0.66] : 'linear',
                },
              }}
              onAnimationComplete={() => {
                if (walkingIn || walkingOut) {
                  setTreeStage((current) => {
                    if (walkingIn && current === 'walking-in') return 'placing';
                    if (walkingOut && current === 'walking-out') return 'gift-ready';
                    return current;
                  });
                }
              }}
              style={{
                position: 'absolute',
                left: placingX,
                top: santaTopY,
                zIndex: 28,
              }}
              className="pointer-events-none"
            >
              <SantaChibiPuppet
                pose={santaPose}
                carryingGift={!boxPlaced && !staticMode}
                facing={walkingOut ? 'left' : 'right'}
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
          className={`w-full rounded-[22px] border border-[rgba(244,208,138,0.3)] overflow-y-auto flex flex-col justify-between my-auto ${
            isMobile
              ? staticMode
                ? 'h-full p-[16px]'
                : 'max-h-full max-w-[440px] p-4 sm:p-5 gap-3'
              : 'max-h-[90dvh] max-w-[760px] p-6 xl:p-[30px]'
          }`}
          style={{
            background:
              'linear-gradient(155deg, rgba(16, 44, 38, 0.98) 0%, rgba(8, 22, 19, 0.99) 100%)',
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
                      : 'border-[rgba(244,208,138,0.2)] bg-[#0E2B24]/80 text-[#D7EFE6] hover:border-[rgba(244,208,138,0.5)]'
                  }`}
                >
                  {yr}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-3">
              <span className="hidden sm:inline editorial-eyebrow text-[#7BE0BE]">
                Năm {activeMemory.year}
              </span>
              {!staticMode && (
                <button
                  type="button"
                  onClick={closeModal}
                  aria-label="Đóng kỷ niệm"
                  className="w-[32px] h-[32px] rounded-full border border-white/15 text-[#DCEEE7] hover:border-[#F4D08A] hover:text-[#FFF6E5] flex items-center justify-center text-[15px] cursor-pointer transition-colors"
                >
                  ×
                </button>
              )}
            </div>
          </div>

          {activeMemory.year === 2026 ? (
            <MemoryCamera memory={activeMemory} onSave={onSaveMemory} />
          ) : editMode && !staticMode ? (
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
                <label className="mt-[10px] px-[14px] py-[7px] rounded-full border border-[rgba(244,208,138,0.45)] bg-[#143027] text-[#F4D08A] text-[12px] font-semibold cursor-pointer">
                  Thay ảnh năm {activeMemory.year}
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
                  className="btn-gold-primary w-full py-[10px] rounded-full text-[13px] font-bold cursor-pointer"
                >
                  Lưu lại năm {activeMemory.year}
                </button>
              </div>
            </form>
          ) : (
            <div
              className={`flex items-center my-auto ${
                isMobile ? 'flex-col gap-[12px]' : 'gap-[28px]'
              }`}
            >
              <MemoryPhotos key={activeMemory.year} memory={activeMemory} />

              <div className="flex-1 text-center sm:text-left">
                <div className="editorial-eyebrow text-[#94DFC7] mb-[6px]">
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
                    className="min-h-[36px] px-[14px] py-[6px] rounded-full border border-[rgba(244,208,138,0.28)] bg-[#14332A]/75 hover:border-[#F4D08A] text-[#F4D08A] text-[12px] font-medium cursor-pointer transition-colors"
                  >
                    Sửa kỷ niệm {activeMemory.year}
                  </button>
                )}
              </div>
            </div>
          )}

          {syncStatus && (
            <div role="status" className="text-center text-xs text-[#94DFC7]">
              <span>{syncStatus}</span>
              {syncStatus === 'Đã đồng bộ' && <CopyAlbumLink />}
              {!albumLink && (
                <button type="button" className="ml-2 underline text-[#F4D08A]" onClick={() => {
                  const input = window.prompt('Dán liên kết album riêng để kết nối. Trang sẽ tải lại.');
                  if (!input) return;
                  const match = input.trim().match(/#album=([a-f0-9-]{36})$/i);
                  if (!match) return window.alert('Liên kết album không hợp lệ.');
                  location.hash = 'album=' + match[1];
                  location.reload();
                }}>Kết nối album</button>
              )}
              {syncStatus === 'Chưa đồng bộ' && (
                <button type="button" onClick={onSync} className="ml-2 underline text-[#F4D08A]">Thử lại</button>
              )}
            </div>
          )}
          {storageFailed && activeMemory.isUserAdded && (
            <p role="alert" className="text-center text-sm text-[#F4D08A]">
              Trình duyệt không lưu được kỷ niệm. Thay đổi có thể mất khi tải lại trang.
            </p>
          )}
          <div className="pt-[12px] mt-[10px] border-t border-white/[0.08] flex justify-center sm:justify-end">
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
      <div className={rootClass} data-scene="tree" data-layout={isMobile ? 'compact' : 'wide'}>
        {showDeviceChrome && (
          <PhoneStatusBar
            islandBgClass="bg-[#030A08]"
            islandBorderClass="border-[#193B32]"
          />
        )}

        <div className="relative z-10 w-full max-w-[440px] mx-auto flex-1 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between gap-2 mt-[4px]">
            <ActProgress activeStep={4} />
            <span className="text-[11px] font-medium text-[#F4D08A]/90">
              Chuỗi {lit2026 ? 4 : 3} mùa
            </span>
          </div>

          <div className="text-center mt-[2px]">
            <h1 className="scene-title font-serif text-[21px] sm:text-[23px] leading-[1.18] font-semibold text-[#FFF6E5]">
              Cây Thông <span className="italic text-[#F4D08A]">2023 → 2026</span>
            </h1>
            <p className="text-[13px] text-[#C3E2D6] mt-2">
              Kéo xoay 360° · Chạm cầu xem kỷ niệm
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
                      openYearMemory(yr);
                    }}
                    className={`min-h-[44px] py-[6px] rounded-full border text-[13px] font-semibold cursor-pointer transition-colors ${
                      isLit
                        ? 'border-[rgba(244,208,138,0.34)] bg-[#112A22]/85 text-[#F4D08A] hover:bg-[#193D32]'
                        : 'border-[rgba(244,208,138,0.55)] bg-[#282012] text-[#FFF6E5]'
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
              <div className="flex items-center justify-center gap-2.5 py-[4px] flex-wrap text-center">
                <button type="button" onClick={onNext} className="btn-gold-primary min-h-[44px] rounded-full px-5 text-sm font-bold">
                  Mở hộp quà dưới cây
                </button>
                {!staticMode && (
                  <button
                    type="button"
                    onClick={handleIgnite2026}
                    className="min-h-[32px] px-3 py-1 rounded-full border border-[rgba(244,208,138,0.28)] bg-[#112A22]/80 hover:border-[#F4D08A] text-[#F4D08A] text-[10.5px] font-medium cursor-pointer transition-colors"
                  >
                    ↻ Xem lại
                  </button>
                )}
              </div>
            ) : (
              <div className="text-center text-[11.5px] text-[#FFE8B8]/90 py-[4px]">
                {treeStage === 'igniting' && 'Đang thắp sáng 2026...'}
                {treeStage === 'walking-in' && 'Santa đang bước lại gần gốc thông...'}
                {treeStage === 'placing' && 'Đặt hộp quà dưới gốc cây...'}
                {treeStage === 'waving' && 'Santa đang vẫy tay chào anh...'}
                {treeStage === 'walking-out' && 'Hoàn thành rồi...'}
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
    <div className={rootClass} data-scene="tree" data-layout={isMobile ? 'compact' : 'wide'}>
      <div className="relative z-10 w-full max-w-[1280px] mx-auto flex-1 flex flex-col justify-between gap-3">
        <div className="flex items-center justify-between gap-3 scene-heading flex-wrap">
          <ActProgress activeStep={4} />

          <div className="flex items-center gap-[8px] flex-wrap justify-center">
            {[2023, 2024, 2025, 2026].map((yr) => {
              const isLit = yr !== 2026 || lit2026;
              return (
                <button
                  key={yr}
                  type="button"
                  onClick={() => {
                    openYearMemory(yr);
                  }}
                  className={`min-h-[34px] px-[14px] py-[5px] rounded-full border text-[12px] font-semibold cursor-pointer transition-colors ${
                    isLit
                      ? 'border-[rgba(244,208,138,0.34)] bg-[#112A22]/85 text-[#F4D08A] hover:bg-[#193D32]'
                      : 'border-[rgba(244,208,138,0.55)] bg-[#282012] text-[#FFF6E5] hover:bg-[#362B19]'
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
            <h1 className="scene-title font-serif text-[clamp(24px,2.7vw,36px)] leading-[1.15] font-semibold text-[#FFF6E5]">
              Cây Thông Pha Lê ·{' '}
              <span className="italic text-[#F4D08A]">2023 → 2026</span>
            </h1>
            <p className="text-[14px] text-[#C3E2D6] mt-2">
              Kéo xoay 360° · Chạm quả cầu để mở kỷ niệm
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
              <button type="button" onClick={onNext} className="btn-gold-primary min-h-[44px] rounded-full px-6 text-sm font-bold">
                Mở hộp quà dưới cây
              </button>
              {!staticMode && (
                <button
                  type="button"
                  onClick={handleIgnite2026}
                  className="min-h-[34px] px-3.5 py-1 rounded-full border border-[rgba(244,208,138,0.28)] bg-[#112A22]/80 hover:bg-[#193D32] hover:border-[#F4D08A] text-[#F4D08A] text-[12px] font-medium cursor-pointer transition-colors"
                >
                  ↻ Xem lại
                </button>
              )}
            </div>
          ) : (
            <div className="mt-[4px] text-[13px] font-medium text-[#FFE8B8]/90 text-center">
              {treeStage === 'igniting' && 'Đang thắp sáng toàn bộ cây thông...'}
              {treeStage === 'walking-in' && 'Santa đang bước tới gốc thông...'}
              {treeStage === 'placing' && 'Đang đặt hộp quà dưới gốc cây...'}
              {treeStage === 'waving' && 'Đặt xong rồi, Santa đang vẫy tay chào anh...'}
              {treeStage === 'walking-out' && 'Hoàn thành rồi, tới giờ mở quà...'}
            </div>
          )}
        </div>
      </div>

      {drawerYear !== null && renderDraftMemoryModal()}
    </div>
  );
};

function MemoryPhotos({ memory }: { memory: MemoryEntry }) {
  const [index, setIndex] = useState(0);
  const photos = [memory.imageSrc, ...(memory.extraImages ?? [])];
  const move = (delta: number) => setIndex((i) => (i + delta + photos.length) % photos.length);

  return (
    <figure className="w-[min(100%,31dvh,280px)] shrink-0 rounded-xl bg-[#FAF3E6] p-2 pb-1 text-[#4A1722] shadow-2xl">
      <img
        src={photos[index]}
        alt={`Noel ${memory.year} · Ảnh ${index + 1} trên ${photos.length}`}
        className="aspect-[3/4] w-full rounded-md object-contain"
      />
      <figcaption className="flex min-h-10 items-center justify-center gap-2">
        {photos.length > 1 ? (
          <>
            <button type="button" aria-label="Ảnh trước" className="h-10 w-10 rounded-full text-2xl hover:bg-black/5" onClick={() => move(-1)}>‹</button>
            <span aria-live="polite" className="text-sm tabular-nums">{index + 1} / {photos.length}</span>
            <button type="button" aria-label="Ảnh sau" className="h-10 w-10 rounded-full text-2xl hover:bg-black/5" onClick={() => move(1)}>›</button>
          </>
        ) : <span className="font-script text-lg">Noel {memory.year} ♥</span>}
      </figcaption>
    </figure>
  );
}

function CopyAlbumLink() {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(albumLink);
      setCopied(true);
    } catch {
      window.prompt('Sao chép liên kết riêng. Người có liên kết có thể xem và sửa ảnh.', albumLink);
    }
  }
  return (
    <button type="button" className="ml-2 underline text-[#F4D08A]" onClick={copy}>
      {copied ? 'Đã sao chép' : 'Sao chép link riêng'}
    </button>
  );
}

import React from 'react';
import { ActId } from '../types/christmas';

export type PreviewDeviceMode = 'auto' | 'desktop' | 'mobile';

interface PreviewShellProps {
  activeAct: ActId;
  onSelectAct: (act: ActId) => void;
  deviceMode: PreviewDeviceMode;
  onChangeDeviceMode: (mode: PreviewDeviceMode) => void;
  isNarrowViewport: boolean;
  onResetMemories: () => void;
}

const ACTS: { id: ActId; label: string }[] = [
  { id: '01', label: 'Cửa' },
  { id: '02', label: 'Đố' },
  { id: '03', label: 'Thư' },
  { id: '04', label: 'Cây' },
  { id: '05', label: 'Quay' },
  { id: '06', label: 'Mở' },
  { id: '07', label: 'Quà' },
];

export const PreviewShell: React.FC<PreviewShellProps> = ({
  activeAct,
  onSelectAct,
  deviceMode,
  onChangeDeviceMode,
  isNarrowViewport,
  onResetMemories,
}) => {
  return (
    <nav
      aria-label="Thanh chuyển cảnh xem trước"
      className="no-scrollbar fixed bottom-[10px] left-1/2 -translate-x-1/2 z-50 px-[10px] py-[5px] rounded-full border border-[#2A2622] bg-[#0B0D14]/78 shadow-xl flex items-center gap-[5px] sm:gap-[7px] backdrop-blur-md max-w-[calc(100vw-16px)] overflow-x-auto"
    >
      {!isNarrowViewport && (
        <div className="flex items-center gap-[3px] pr-[8px] border-r border-[#262B3D] shrink-0">
          {(
            [
              { id: 'auto', label: 'Auto' },
              { id: 'desktop', label: 'Desktop' },
              { id: 'mobile', label: 'Phone' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={deviceMode === item.id}
              onClick={() => onChangeDeviceMode(item.id)}
              className={`min-h-[30px] px-[10px] py-[4px] rounded-full text-[11px] font-semibold cursor-pointer transition-colors ${
                deviceMode === item.id
                  ? 'bg-[#F4D08A] text-[#1A1205]'
                  : 'text-[#C6C9D4] hover:text-[#FFF6E5]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}

      <div className="flex items-center gap-[3px] shrink-0">
        {ACTS.map((act) => {
          const isCurrent = activeAct === act.id;
          return (
            <button
              key={act.id}
              type="button"
              aria-label={`Chương ${act.id} · ${act.label}`}
              aria-current={isCurrent ? 'page' : undefined}
              onClick={() => onSelectAct(act.id)}
              className={`min-h-[30px] px-[9px] py-[4px] rounded-full text-[11px] font-medium cursor-pointer whitespace-nowrap transition-colors ${
                isCurrent
                  ? 'bg-[#2C2418] border border-[#D9A44E] text-[#F4D08A]'
                  : 'text-[#9EA6B8] hover:text-[#FFF6E5]'
              }`}
            >
              {!isNarrowViewport && `${act.id} `}{act.label}
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={onResetMemories}
        aria-label="Khôi phục ảnh và chữ mặc định"
        title="Khôi phục ảnh/text mặc định"
        className="min-h-[30px] min-w-[30px] pl-[8px] border-l border-[#262B3D] text-[12px] text-[#9EA6B8] hover:text-[#FAD4DC] shrink-0 cursor-pointer flex items-center justify-center transition-colors"
      >
        ↺
      </button>
    </nav>
  );
};

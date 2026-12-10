import React from 'react';

interface PhoneStatusBarProps {
  islandBgClass?: string;
  islandBorderClass?: string;
  className?: string;
}

export const PhoneStatusBar: React.FC<PhoneStatusBarProps> = ({
  islandBgClass = 'bg-[#070305]',
  islandBorderClass = 'border-[#3B1823]',
  className = '',
}) => (
  <div className={`relative z-20 flex items-center justify-between pt-[2px] shrink-0 ${className}`}>
    <span className="text-[13px] font-semibold text-[#FFF6E5]">9:41</span>
    <div className={`w-[100px] h-[26px] rounded-full border ${islandBgClass} ${islandBorderClass}`} />
    <div className="flex items-center gap-[5px]" aria-hidden="true">
      <svg width="16" height="12" viewBox="0 0 16 12" fill="none">
        <rect x="1" y="7" width="2.5" height="4" rx="0.8" fill="#FFF6E5" />
        <rect x="5" y="5" width="2.5" height="6" rx="0.8" fill="#FFF6E5" />
        <rect x="9" y="3" width="2.5" height="8" rx="0.8" fill="#FFF6E5" />
        <rect x="13" y="1" width="2.5" height="10" rx="0.8" fill="#FFF6E5" />
      </svg>
      <svg width="22" height="11" viewBox="0 0 22 11" fill="none">
        <rect x="0.8" y="0.8" width="18.4" height="9.4" rx="2.5" stroke="#FFF6E5" strokeWidth="1.2" />
        <rect x="2.5" y="2.5" width="14" height="6" rx="1.2" fill="#FFF6E5" />
      </svg>
    </div>
  </div>
);

interface PhoneHomeIndicatorProps {
  barClass?: string;
  className?: string;
}

export const PhoneHomeIndicator: React.FC<PhoneHomeIndicatorProps> = ({
  barClass = 'bg-[#6E3B49]',
  className = '',
}) => (
  <div className={`relative z-20 flex justify-center shrink-0 ${className}`} aria-hidden="true">
    <div className={`w-[128px] h-[5px] rounded-full ${barClass}`} />
  </div>
);

interface ActProgressFooterProps {
  activeStep: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  label: string;
  hint?: string;
  inactiveDotClass: string;
  textClass: string;
  labelClass?: string;
}

export const ActProgressFooter: React.FC<ActProgressFooterProps> = ({
  activeStep,
  label,
  hint,
  inactiveDotClass,
  textClass,
  labelClass = 'text-[#FFF6E5]',
}) => (
  <footer className={`act-progress flex items-center justify-between text-[12px] gap-3 flex-wrap ${textClass}`}>
    <div className="flex items-center gap-[6px]" aria-label={`Chương ${activeStep} trên 7`}>
      {[1, 2, 3, 4, 5, 6, 7].map((step) => (
        <span
          key={step}
          aria-hidden="true"
          className={`h-[3px] rounded-full inline-block transition-all ${
            step === activeStep ? 'w-[22px] bg-[#F4D08A]' : `w-[6px] ${inactiveDotClass}`
          }`}
        />
      ))}
      <span className={`ml-[8px] font-medium tracking-[0.02em] ${labelClass}`}>{label}</span>
    </div>
    {hint ? <div className="text-[#9E9AA8]/80">{hint}</div> : null}
  </footer>
);

export function getScreenRootClass({
  isMobile,
  staticMode = false,
  showDeviceChrome = false,
  hasPreviewBar = false,
  mobilePadClass = 'px-[20px] py-[16px]',
  desktopPadYClass = 'xl:px-[64px] pt-6 xl:pt-8',
  allowMobileOverflowY = true,
}: {
  isMobile: boolean;
  staticMode?: boolean;
  showDeviceChrome?: boolean;
  hasPreviewBar?: boolean;
  mobilePadClass?: string;
  desktopPadYClass?: string;
  allowMobileOverflowY?: boolean;
}): string {
  if (isMobile) {
    if (staticMode) {
      return 'relative w-full h-full flex flex-col justify-between overflow-hidden px-[18px] py-[14px]';
    }
    if (showDeviceChrome) {
      return `relative w-full h-full flex flex-col justify-between ${
        allowMobileOverflowY ? 'overflow-y-auto ' : ''
      }overflow-x-hidden ${mobilePadClass}`;
    }
    return `relative w-full min-h-[100dvh] flex flex-col justify-between ${
      allowMobileOverflowY ? 'overflow-y-auto ' : ''
    }overflow-x-hidden px-5 pt-5 ${hasPreviewBar ? 'pb-[84px]' : 'pb-6'}`;
  }

  if (staticMode) {
    return 'relative w-full h-full flex flex-col justify-between overflow-hidden px-[64px] py-[40px]';
  }
  return `relative w-full min-h-[100dvh] flex flex-col justify-between overflow-y-auto overflow-x-hidden px-6 md:px-10 ${desktopPadYClass} ${
    hasPreviewBar ? 'pb-[84px]' : 'pb-8'
  }`;
}

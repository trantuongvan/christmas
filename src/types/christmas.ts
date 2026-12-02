export type ActId = '01' | '02' | '03' | '04' | '05' | '06' | '07';

export interface QuizQuestion {
  id: string;
  badge: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  wrongSass: string;
  rightPraise: string;
}

export interface MemoryEntry {
  id: string;
  year: number;
  title: string;
  dateLabel: string;
  location: string;
  note: string;
  imageSrc: string;
  isUserAdded?: boolean;
}

export interface GiftItem {
  id: string;
  name: string;
  subtitle: string;
  tag: string;
  note: string;
  iconType: 'sneaker' | 'keyboard' | 'watch' | 'perfume' | 'headphone';
}

export interface ScreenCommonProps {
  isMobile?: boolean;
  staticMode?: boolean;
  showDeviceChrome?: boolean;
  hasPreviewBar?: boolean;
}

export type ActId = '01' | '02' | '03' | '04' | '05';

export interface QuizQuestion {
  id: string;
  badge: string;
  question: string;
  options: [string, string, string, string];
  optionImages?: [string, string, string, string];
  correctIndex: number | 'all';
}

export interface MemoryEntry {
  id: string;
  year: number;
  title: string;
  dateLabel: string;
  location: string;
  note: string;
  imageSrc: string;
  extraImages?: string[];
  isUserAdded?: boolean;
}

export interface GiftItem {
  id: string;
  name: string;
  subtitle: string;
  tag: string;
  note: string;
  iconType: 'wig' | 'figure' | 'ticket' | 'uniqlo' | 'perfume';
}

export interface ScreenCommonProps {
  isMobile?: boolean;
  staticMode?: boolean;
  showDeviceChrome?: boolean;
  hasPreviewBar?: boolean;
}

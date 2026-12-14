export type AppView = 'rs-test' | 'cover' | 'diary';

export type DiaryPageKey =
  | 'yearly'
  | 'monthly'
  | 'week1'
  | 'week2'
  | 'week3'
  | 'week4'
  | 'memo';

export type CoverThemeId = 'mint' | 'butter' | 'sky' | 'peach' | 'lavender' | 'oat';

export interface CoverTheme {
  id: CoverThemeId;
  name: string;
  hex: string;
  rgb: [number, number, number];
  spineHex: string;
  ribbonHex: string;
  borderHex: string;
}

export interface RsQuestion {
  id: number;
  category: '자기조절' | '대인관계' | '긍정성';
  text: string;
}

export interface RsResult {
  answers: Record<number, number>;
  totalScore: number;
  completedAt: string;
}

export interface StickerDefinition {
  id: string;
  label: string;
  category: 'resilience-face' | 'emotion-face' | 'resilience-full' | 'emotion-full' | 'washi';
  sheet?: 'face' | 'full';
  /** Normalized crop rect (0..1) on source sprite sheet */
  crop?: { x: number; y: number; w: number; h: number };
  /** For SVG washi tapes */
  washiStyle?: {
    bg: string;
    pattern: 'check' | 'dots' | 'hearts' | 'stripes' | 'stars';
    accent: string;
    text?: string;
  };
}

export interface PlacedSticker {
  id: string;
  /** Scoped key e.g. '2026-m11-monthly', '2026-m3-week2' */
  pageKey: string;
  stickerId: string;
  /** Position in % (0..100) of spread canvas */
  x: number;
  y: number;
  scale: number;
  rotation: number;
  zIndex: number;
}

export interface BingoCell {
  text: string;
  checked: boolean;
}

export interface MonthlyData {
  month: number;
  calendarNotes: Record<string, string>;
  emotionGraph: Record<number, number>; // day (1..31) -> mood level (1..5, 5=best)
  clouds: {
    wellDone: string;
    hardest: string;
    happiest: string;
    recent: string;
  };
  bingo: BingoCell[];
}

export type DayKey = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';

export interface DayEntry {
  promptIndex1: number;
  promptIndex2: number;
  answer1: string;
  answer2: string;
  freeNote: string;
}

export interface StrengthCell {
  label: string;
  checked: boolean;
}

export interface WeeklyPageData {
  weekNumber: 1 | 2 | 3 | 4;
  days: Record<DayKey, DayEntry>;
  strengths: StrengthCell[];
}

export interface MemoPadData {
  leftTitle: string;
  leftText: string;
  rightTitle: string;
  rightText: string;
}

export interface MonthBundle {
  month: number;
  monthly: MonthlyData;
  weeks: Record<'week1' | 'week2' | 'week3' | 'week4', WeeklyPageData>;
  memo: MemoPadData;
}

export interface DiaryStore {
  year: number;
  selectedMonth: number; // 1..12
  rsResult: RsResult | null;
  coverTheme: CoverThemeId;
  ownerName: string;
  months: Record<number, MonthBundle>;
  stickers: PlacedSticker[];
}

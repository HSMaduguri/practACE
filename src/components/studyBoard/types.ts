export type NoteShape = 'square' | 'rectangle' | 'circle' | 'speech';
export type NoteSizePreset = 'sm' | 'md' | 'lg';
export type NoteColorKey = 'parchment' | 'gold' | 'sage' | 'sky' | 'rose' | 'lavender';
export type NoteFontStyle = 'kalam' | 'caveat' | 'patrick';

export interface StudyBoardNote {
  id: string;
  content: string;
  shape: NoteShape;
  sizePreset: NoteSizePreset;
  x: number;
  y: number;
  width: number;
  height: number;
  color: NoteColorKey;
  fontStyle: NoteFontStyle;
  zIndex: number;
  subjectId: string | null;
  isPinned: boolean;
  pinnedOrder: number | null;
  createdAt: number;
  updatedAt: number;
}

export interface NoteFontConfig {
  key: NoteFontStyle;
  label: string;
  fontFamily: string;
  bodySizePx: number;
  compactBodySizePx: number;
  h1SizePx: number;
  compactH1SizePx: number;
  h2SizePx: number;
  compactH2SizePx: number;
  lineHeight: number;
}

export const NOTE_FONTS: Record<NoteFontStyle, NoteFontConfig> = {
  kalam: {
    key: 'kalam',
    label: 'Neat Pen',
    fontFamily: "'Kalam', 'Comic Sans MS', cursive",
    bodySizePx: 15,
    compactBodySizePx: 14,
    h1SizePx: 18,
    compactH1SizePx: 16,
    h2SizePx: 16,
    compactH2SizePx: 15,
    lineHeight: 1.45,
  },
  caveat: {
    key: 'caveat',
    label: 'Marker',
    fontFamily: "'Caveat', 'Kalam', cursive",
    bodySizePx: 19,
    compactBodySizePx: 17.5,
    h1SizePx: 23,
    compactH1SizePx: 20,
    h2SizePx: 20.5,
    compactH2SizePx: 18.5,
    lineHeight: 1.3,
  },
  patrick: {
    key: 'patrick',
    label: 'Print Hand',
    fontFamily: "'Patrick Hand', 'Kalam', cursive",
    bodySizePx: 16,
    compactBodySizePx: 15,
    h1SizePx: 19,
    compactH1SizePx: 17,
    h2SizePx: 17.5,
    compactH2SizePx: 16,
    lineHeight: 1.4,
  },
};

export const NOTE_FONT_LIST: NoteFontConfig[] = [
  NOTE_FONTS.kalam,
  NOTE_FONTS.caveat,
  NOTE_FONTS.patrick,
];

export interface StudyBoardSubjectOption {
  code: string;
  shortName: string;
  fullName: string;
}

export interface NoteColorTheme {
  key: NoteColorKey;
  label: string;
  bg: string;
  border: string;
  headerBg: string;
  swatch: string;
  ink: string;
  mutedInk: string;
  highlightBg: string;
}

export const NOTE_COLORS: Record<NoteColorKey, NoteColorTheme> = {
  parchment: {
    key: 'parchment',
    label: 'Warm Parchment',
    bg: '#F6EFE0',
    border: '#DDD0B4',
    headerBg: '#EDE3CD',
    swatch: '#F6EFE0',
    ink: '#14202E',
    mutedInk: '#546170',
    highlightBg: 'rgba(201, 168, 76, 0.38)',
  },
  gold: {
    key: 'gold',
    label: 'Revision Gold',
    bg: '#F7E3A3',
    border: '#DEC26F',
    headerBg: '#EFE0A0',
    swatch: '#F7E3A3',
    ink: '#14202E',
    mutedInk: '#594D28',
    highlightBg: 'rgba(255, 255, 255, 0.68)',
  },
  sage: {
    key: 'sage',
    label: 'Sage Mist',
    bg: '#DCEBD9',
    border: '#B9D3B4',
    headerBg: '#CFE2CB',
    swatch: '#DCEBD9',
    ink: '#14202E',
    mutedInk: '#3E5B43',
    highlightBg: 'rgba(201, 168, 76, 0.38)',
  },
  sky: {
    key: 'sky',
    label: 'Powder Blue',
    bg: '#D8E8F5',
    border: '#B2CDE4',
    headerBg: '#C8DFEF',
    swatch: '#D8E8F5',
    ink: '#14202E',
    mutedInk: '#37536D',
    highlightBg: 'rgba(201, 168, 76, 0.42)',
  },
  rose: {
    key: 'rose',
    label: 'Blush Rose',
    bg: '#F6DFDF',
    border: '#DFBABA',
    headerBg: '#EDD0D0',
    swatch: '#F6DFDF',
    ink: '#14202E',
    mutedInk: '#6B4248',
    highlightBg: 'rgba(201, 168, 76, 0.4)',
  },
  lavender: {
    key: 'lavender',
    label: 'Soft Lavender',
    bg: '#E6DFF5',
    border: '#C8BCE4',
    headerBg: '#DAD1EE',
    swatch: '#E6DFF5',
    ink: '#14202E',
    mutedInk: '#4D446B',
    highlightBg: 'rgba(201, 168, 76, 0.42)',
  },
};

export const NOTE_COLOR_LIST: NoteColorTheme[] = [
  NOTE_COLORS.parchment,
  NOTE_COLORS.gold,
  NOTE_COLORS.sage,
  NOTE_COLORS.sky,
  NOTE_COLORS.rose,
  NOTE_COLORS.lavender,
];

export const NOTE_SHAPES: Array<{ key: NoteShape; label: string }> = [
  { key: 'square', label: 'Square' },
  { key: 'rectangle', label: 'Rectangle' },
  { key: 'circle', label: 'Circle' },
  { key: 'speech', label: 'Speech Bubble' },
];

export const NOTE_SIZE_PRESETS: Array<{ key: NoteSizePreset; label: string; short: string }> = [
  { key: 'sm', label: 'Small', short: 'S' },
  { key: 'md', label: 'Medium', short: 'M' },
  { key: 'lg', label: 'Large', short: 'L' },
];

export function getDimensionsForShapeAndSize(
  shape: NoteShape,
  size: NoteSizePreset
): { width: number; height: number } {
  if (shape === 'rectangle') {
    if (size === 'sm') return { width: 260, height: 175 };
    if (size === 'lg') return { width: 420, height: 270 };
    return { width: 335, height: 220 };
  }
  if (shape === 'circle') {
    if (size === 'sm') return { width: 220, height: 220 };
    if (size === 'lg') return { width: 330, height: 330 };
    return { width: 270, height: 270 };
  }
  if (shape === 'speech') {
    if (size === 'sm') return { width: 245, height: 195 };
    if (size === 'lg') return { width: 390, height: 295 };
    return { width: 305, height: 240 };
  }
  // square
  if (size === 'sm') return { width: 210, height: 210 };
  if (size === 'lg') return { width: 340, height: 340 };
  return { width: 265, height: 265 };
}

export const MIN_NOTE_WIDTH = 185;
export const MAX_NOTE_WIDTH = 560;
export const MIN_NOTE_HEIGHT = 165;
export const MAX_NOTE_HEIGHT = 520;
export const MAX_PINNED_NOTES = 3;

export function createNoteId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `sb_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export function sanitizeNoteRecord(raw: Partial<StudyBoardNote>): StudyBoardNote | null {
  if (!raw || typeof raw.id !== 'string' || !raw.id.trim()) return null;
  const shape: NoteShape =
    raw.shape === 'square' || raw.shape === 'rectangle' || raw.shape === 'circle' || raw.shape === 'speech'
      ? raw.shape
      : 'square';
  const sizePreset: NoteSizePreset =
    raw.sizePreset === 'sm' || raw.sizePreset === 'md' || raw.sizePreset === 'lg'
      ? raw.sizePreset
      : 'md';
  const color: NoteColorKey =
    raw.color && raw.color in NOTE_COLORS ? raw.color : 'parchment';
  const fontStyle: NoteFontStyle =
    raw.fontStyle && raw.fontStyle in NOTE_FONTS ? raw.fontStyle : 'kalam';
  const defaults = getDimensionsForShapeAndSize(shape, sizePreset);
  const width = clampNumber(Number(raw.width), MIN_NOTE_WIDTH, MAX_NOTE_WIDTH, defaults.width);
  const height = clampNumber(Number(raw.height), MIN_NOTE_HEIGHT, MAX_NOTE_HEIGHT, defaults.height);
  const x = clampNumber(Number(raw.x), 8, 4000, 40);
  const y = clampNumber(Number(raw.y), 8, 4000, 40);
  const zIndex = Number.isFinite(Number(raw.zIndex)) ? Math.max(1, Math.round(Number(raw.zIndex))) : 1;
  const createdAt = Number.isFinite(Number(raw.createdAt)) ? Number(raw.createdAt) : Date.now();
  const updatedAt = Number.isFinite(Number(raw.updatedAt)) ? Number(raw.updatedAt) : createdAt;

  return {
    id: raw.id.trim(),
    content: typeof raw.content === 'string' ? raw.content.slice(0, 8000) : '',
    shape,
    sizePreset,
    x,
    y,
    width,
    height,
    color,
    fontStyle,
    zIndex,
    subjectId: typeof raw.subjectId === 'string' && raw.subjectId.trim() ? raw.subjectId.trim() : null,
    isPinned: Boolean(raw.isPinned),
    pinnedOrder:
      raw.isPinned && Number.isFinite(Number(raw.pinnedOrder))
        ? Math.max(0, Math.min(2, Math.round(Number(raw.pinnedOrder))))
        : null,
    createdAt,
    updatedAt,
  };
}

function clampNumber(val: number, min: number, max: number, fallback: number): number {
  if (!Number.isFinite(val)) return fallback;
  return Math.max(min, Math.min(max, Math.round(val)));
}

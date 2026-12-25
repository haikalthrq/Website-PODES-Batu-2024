/**
 * Unified, semantic color system aligned with BPS Kota Batu identity.
 * Respects indicator polarity and adapts sequential scales cleanly for 1..5+ classes.
 */

export const SERIES_PALETTE = [
  '#005aa9', // BPS Deep Blue
  '#68b92e', // BPS Sensus Pertanian Green
  '#eb891b', // BPS Sensus Ekonomi Orange
  '#0093dd', // BPS Sensus Penduduk Sky Blue
  '#002b6a', // BPS Institutional Navy
  '#0d9488', // Highland Teal
  '#7c3aed', // Muted Violet
  '#e11d48'  // Crimson Accent
];

export const SEQUENTIAL_POSITIVE = [
  '#7dd3fc',
  '#38bdf8',
  '#0093dd',
  '#005aa9',
  '#002b6a'
];

export const SEQUENTIAL_NEGATIVE = [
  '#fde68a',
  '#fbbf24',
  '#eb891b',
  '#ea580c',
  '#b91c1c'
];

export const SEMANTIC_COLORS = {
  strongPositive: '#4d8f20',
  positive: '#68b92e',
  moderate: '#eb891b',
  weak: '#ea580c',
  negative: '#dc2626',
  neutral: '#94a3b8',
  empty: '#e2e8f0'
};

const POSITIVE_HIGH_PATTERNS = [
  'sangat kuat',
  '5g/4g/lte',
  'semua keluarga',
  'ada, digunakan',
  'ada, aktif',
  'ada, semua warga terlibat',
  'ada, sebagian besar',
  'sebagian besar warga',
  'sebagian besar keluarga'
];

const POSITIVE_MID_PATTERNS = [
  'kuat',
  'ada, sebagian warga terlibat',
  'ada',
  '3g'
];

const MODERATE_PATTERNS = [
  'sedang',
  'ada, sebagian kecil',
  'ada, tidak digunakan',
  'ada, tidak aktif',
  'sebagian kecil keluarga',
  'sebagian kecil warga',
  'lemah',
  '2g'
];

const ABSENT_PATTERNS = [
  'tidak ada',
  'tidak',
  'sangat lemah'
];

const UNDEFINED_PATTERNS = [
  'tidak terdefinisi',
  'tidak diketahui',
  'n/a',
  '-',
  ''
];

/**
 * Resolve semantic color for any qualitative value with polarity awareness.
 */
export function getSemanticCategoryColor(rawValue, { polarity = 'positive', index = 0 } = {}) {
  const normalized = String(rawValue ?? '').trim().toLowerCase();

  if (UNDEFINED_PATTERNS.includes(normalized)) {
    return SEMANTIC_COLORS.neutral;
  }

  if (polarity === 'negative') {
    if (normalized === 'ya' || normalized === 'ada' || normalized.startsWith('ada,')) {
      return SEMANTIC_COLORS.negative;
    }
    if (normalized === 'tidak' || normalized === 'tidak ada') {
      return SEMANTIC_COLORS.positive;
    }
  } else {
    if (normalized === 'ya') {
      return SEMANTIC_COLORS.positive;
    }
    if (POSITIVE_HIGH_PATTERNS.includes(normalized)) {
      return normalized === 'sangat kuat' || normalized === 'semua keluarga' || normalized === 'ada, sebagian besar'
        ? SEMANTIC_COLORS.strongPositive
        : SEMANTIC_COLORS.positive;
    }
    if (MODERATE_PATTERNS.includes(normalized)) {
      return SEMANTIC_COLORS.moderate;
    }
    if (ABSENT_PATTERNS.includes(normalized)) {
      return '#dc2626';
    }
    if (POSITIVE_MID_PATTERNS.includes(normalized)) {
      return '#005aa9';
    }
  }

  return SERIES_PALETTE[index % SERIES_PALETTE.length];
}

/**
 * Sample high-contrast sequential colors proportional to the actual number of numeric classes.
 * Prevents 1-class indicators (like 0 vs 1) from landing on a pale unreadable tint.
 */
export function getSequentialColorsForBreaks(breakCount, polarity = 'positive') {
  const palette = polarity === 'negative' ? SEQUENTIAL_NEGATIVE : SEQUENTIAL_POSITIVE;
  if (breakCount <= 0) return [];
  if (breakCount === 1) return [palette[3]]; // Strong primary blue/orange-red
  if (breakCount === 2) return [palette[1], palette[4]];
  if (breakCount === 3) return [palette[0], palette[2], palette[4]];
  if (breakCount === 4) return [palette[0], palette[1], palette[3], palette[4]];
  return palette;
}

/**
 * Resolve sequential color for numeric choropleth based on dynamic breaks.
 * Distinguishes missing/N/A values (neutral slate) from explicit zero values (empty light gray).
 */
export function getSequentialColor(value, breaks, polarity = 'positive') {
  if (value === undefined || value === null || value === '') {
    return SEMANTIC_COLORS.neutral;
  }
  const num = Number(value);
  if (!Number.isFinite(num)) {
    return SEMANTIC_COLORS.neutral;
  }
  if (num <= 0) {
    return SEMANTIC_COLORS.empty;
  }
  const colors = getSequentialColorsForBreaks(breaks?.length || 1, polarity);
  if (!breaks || breaks.length === 0) {
    return colors[colors.length - 1];
  }
  for (let i = breaks.length - 1; i >= 0; i -= 1) {
    if (num >= breaks[i].min) {
      return colors[Math.min(i, colors.length - 1)];
    }
  }
  return colors[0];
}

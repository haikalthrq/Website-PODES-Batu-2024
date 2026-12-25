/**
 * Unified, semantic color system for charts and choropleth map.
 * Respects indicator polarity so positive/negative statuses are colored accurately.
 */

export const SERIES_PALETTE = [
  '#0f4c81', // Deep civic blue
  '#0d9488', // Highland teal
  '#2563eb', // Cobalt blue
  '#d97706', // Warm amber
  '#7c3aed', // Muted violet
  '#0891b2', // Cyan slate
  '#059669', // Emerald
  '#e11d48'  // Crimson accent
];

export const SEQUENTIAL_POSITIVE = [
  '#e0f2fe',
  '#7dd3fc',
  '#38bdf8',
  '#0284c7',
  '#0f4c81'
];

export const SEQUENTIAL_NEGATIVE = [
  '#fef3c7',
  '#fcd34d',
  '#f59e0b',
  '#ea580c',
  '#b91c1c'
];

export const SEMANTIC_COLORS = {
  strongPositive: '#047857',
  positive: '#0d9488',
  moderate: '#d97706',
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

  // Negative polarity: presence ('Ada' / 'Ya') indicates risk, absence indicates safe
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
      return '#e11d48';
    }
    if (POSITIVE_MID_PATTERNS.includes(normalized)) {
      return '#0f4c81';
    }
  }

  return SERIES_PALETTE[index % SERIES_PALETTE.length];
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
  const palette = polarity === 'negative' ? SEQUENTIAL_NEGATIVE : SEQUENTIAL_POSITIVE;
  if (!breaks || breaks.length === 0) {
    return palette[palette.length - 1];
  }
  for (let i = breaks.length - 1; i >= 0; i -= 1) {
    if (num >= breaks[i].min) {
      return palette[Math.min(i, palette.length - 1)];
    }
  }
  return palette[0];
}

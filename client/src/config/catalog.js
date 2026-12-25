import catalogData from '@shared/podesCatalog.json';

export const CATALOG = catalogData;
export const REGION = catalogData.region;
export const FIELDS = catalogData.fields;
export const CATEGORIES = catalogData.categories;

export const ALL_INDICATORS = CATEGORIES.flatMap((category) =>
  category.indicators.map((indicator) => ({
    ...indicator,
    categoryId: category.id,
    categoryKey: category.key,
    categoryAccent: category.accent
  }))
);

export function getCategories() {
  return CATEGORIES;
}

export function getCategoryKeys() {
  return CATEGORIES.map((c) => c.key);
}

export function getCategoryByKey(keyOrId) {
  if (!keyOrId) return null;
  const normalized = String(keyOrId).trim().toLowerCase();
  return (
    CATEGORIES.find(
      (cat) =>
        cat.id.toLowerCase() === normalized ||
        cat.key.toLowerCase() === normalized ||
        cat.shortLabel.toLowerCase() === normalized
    ) || null
  );
}

export function getIndicatorsForCategory(categoryKey, { scope = 'analysis' } = {}) {
  const category = getCategoryByKey(categoryKey);
  if (!category) return [];

  if (scope === 'all') return category.indicators;
  const flagMap = {
    analysis: 'inAnalysis',
    comparison: 'inComparison',
    table: 'inTable',
    map: 'inMap'
  };
  const flag = flagMap[scope];
  if (!flag) return category.indicators;
  return category.indicators.filter((ind) => ind[flag] !== false);
}

export function findIndicator(identifier, categoryKey = null) {
  if (!identifier) return null;
  const target = String(identifier).trim().toLowerCase();
  const pool = categoryKey
    ? getIndicatorsForCategory(categoryKey, { scope: 'all' })
    : ALL_INDICATORS;

  return (
    pool.find(
      (ind) =>
        ind.key.toLowerCase() === target || ind.dataKey.toLowerCase() === target
    ) || null
  );
}

export function resolveIndicatorKey(rawIdentifier, categoryKey = null) {
  const found = findIndicator(rawIdentifier, categoryKey);
  return found ? found.key : rawIdentifier;
}

export function formatDisplayLabel(indicator, rawValue) {
  if (rawValue === null || rawValue === undefined || rawValue === '') return '-';
  const str = String(rawValue);
  if (indicator?.displayLabels && indicator.displayLabels[str]) {
    return indicator.displayLabels[str];
  }
  return str;
}

export function getTableColumnsForCategory(categoryKey) {
  const baseColumns = [
    {
      key: FIELDS.village,
      dataKey: FIELDS.village,
      label: 'Desa / Kelurahan',
      type: 'text',
      sticky: true,
      minWidth: 180
    },
    {
      key: FIELDS.district,
      dataKey: FIELDS.district,
      label: 'Kecamatan',
      type: 'text',
      minWidth: 130
    }
  ];

  const tableIndicators = getIndicatorsForCategory(categoryKey, { scope: 'table' });
  const indicatorColumns = tableIndicators.map((ind) => ({
    key: ind.dataKey,
    dataKey: ind.dataKey,
    label: ind.label,
    type: ind.type === 'quantitative' ? 'number' : 'text',
    unit: ind.unit,
    minWidth: ind.type === 'quantitative' ? 115 : 155
  }));

  return [...baseColumns, ...indicatorColumns];
}

import {
  CATEGORIES,
  FIELDS,
  formatDisplayLabel,
  getIndicatorsForCategory
} from '../config/catalog';
import { getSemanticCategoryColor } from '../theme/chartPalette';

export function normalizeName(name) {
  return String(name ?? '')
    .toUpperCase()
    .trim()
    .replace(/\s+/g, '');
}

export function parseNumericValue(raw) {
  if (raw === undefined || raw === null || raw === '') return null;
  const num = Number(raw);
  return Number.isFinite(num) ? num : null;
}

export function formatNumberID(value, maxFractionDigits = 2) {
  if (value === null || value === undefined || value === '' || !Number.isFinite(Number(value))) {
    return '-';
  }
  return new Intl.NumberFormat('id-ID', {
    maximumFractionDigits: maxFractionDigits
  }).format(Number(value));
}

export function formatPercentID(value, maxFractionDigits = 1) {
  if (value === null || value === undefined || !Number.isFinite(Number(value))) {
    return '-';
  }
  return `${formatNumberID(value, maxFractionDigits)}%`;
}

/**
 * Compute comprehensive analytics for any quantitative (numeric) indicator.
 * Null-safe: excludes missing/N/A entries (e.g. kelurahan without IKG) from averages, mins, and rankings.
 */
export function computeQuantitativeStats(rows, indicator) {
  const safeRows = Array.isArray(rows) ? rows : [];
  const dataKey = indicator?.dataKey;
  const villageField = FIELDS.village;
  const districtField = FIELDS.district;
  const isIndex = indicator?.aggregation === 'average';

  if (!safeRows.length || !dataKey) {
    return {
      isIndex,
      total: 0,
      average: 0,
      min: 0,
      nonZeroMin: 0,
      max: 0,
      count: 0,
      validCount: 0,
      missingCount: 0,
      withFacility: 0,
      withoutFacility: 0,
      coveragePct: 0,
      topVillage: null,
      lowestVillage: null,
      ranking: [],
      binaryDistribution: [],
      byDistrict: []
    };
  }

  const mapped = safeRows.map((row) => ({
    id: row[FIELDS.id],
    desa: row[villageField] || '-',
    kecamatan: row[districtField] || '-',
    value: parseNumericValue(row[dataKey])
  }));

  const validRows = mapped.filter((item) => item.value !== null);
  const missingCount = mapped.length - validRows.length;

  const ranking = [...validRows]
    .sort((a, b) => b.value - a.value || a.desa.localeCompare(b.desa, 'id'))
    .map((item, idx) => ({
      ...item,
      rank: idx + 1,
      shortLabel: `${item.desa}`
    }));

  const values = validRows.map((item) => item.value);
  const total = Math.round(values.reduce((sum, v) => sum + v, 0) * 100) / 100;
  const max = values.length > 0 ? Math.max(...values) : 0;
  const min = values.length > 0 ? Math.min(...values) : 0;
  const average = values.length > 0 ? Math.round((total / values.length) * 100) / 100 : 0;
  const nonZero = values.filter((v) => v > 0);
  const nonZeroMin = nonZero.length > 0 ? Math.min(...nonZero) : 0;
  const withFacility = nonZero.length;
  const withoutFacility = validRows.length - withFacility;
  const coveragePct = isIndex
    ? mapped.length > 0
      ? (validRows.length / mapped.length) * 100
      : 0
    : validRows.length > 0
      ? (withFacility / validRows.length) * 100
      : 0;
  const topVillage = ranking[0] || null;
  const lowestVillage = ranking.length > 0 ? ranking[ranking.length - 1] : null;

  const isNegative = indicator.polarity === 'negative';
  const binaryDistribution = isIndex
    ? [
        {
          category: 'Data Tersedia (Desa)',
          value: validRows.length,
          percentage: mapped.length > 0 ? (validRows.length / mapped.length) * 100 : 0,
          color: '#0f4c81'
        },
        ...(missingCount > 0
          ? [
              {
                category: 'Tidak Tersedia (Kelurahan)',
                value: missingCount,
                percentage: mapped.length > 0 ? (missingCount / mapped.length) * 100 : 0,
                color: '#94a3b8'
              }
            ]
          : [])
      ]
    : [
        {
          category: 'Ada (> 0)',
          value: withFacility,
          percentage: validRows.length > 0 ? (withFacility / validRows.length) * 100 : 0,
          color: isNegative ? '#dc2626' : '#0d9488'
        },
        {
          category: 'Tidak Ada (0)',
          value: withoutFacility,
          percentage: validRows.length > 0 ? (withoutFacility / validRows.length) * 100 : 0,
          color: isNegative ? '#0d9488' : '#e11d48'
        }
      ];

  // Aggregate by district dynamically from data (null-safe)
  const districtMap = new Map();
  for (const item of mapped) {
    const entry = districtMap.get(item.kecamatan) || {
      kecamatan: item.kecamatan,
      total: 0,
      villages: 0,
      validVillages: 0,
      missingVillages: 0,
      withFacility: 0
    };
    entry.villages += 1;
    if (item.value !== null) {
      entry.total = Math.round((entry.total + item.value) * 100) / 100;
      entry.validVillages += 1;
      if (item.value > 0) entry.withFacility += 1;
    } else {
      entry.missingVillages += 1;
    }
    districtMap.set(item.kecamatan, entry);
  }

  const byDistrict = Array.from(districtMap.values())
    .sort((a, b) => a.kecamatan.localeCompare(b.kecamatan, 'id'))
    .map((d) => ({
      ...d,
      average: d.validVillages > 0 ? Math.round((d.total / d.validVillages) * 100) / 100 : 0
    }));

  return {
    isIndex,
    total,
    average,
    min,
    nonZeroMin,
    max,
    count: mapped.length,
    validCount: validRows.length,
    missingCount,
    withFacility,
    withoutFacility,
    coveragePct,
    topVillage,
    lowestVillage,
    ranking,
    binaryDistribution,
    byDistrict
  };
}

/**
 * Compute comprehensive analytics for any qualitative (categorical) indicator.
 */
export function computeQualitativeStats(rows, indicator) {
  const safeRows = Array.isArray(rows) ? rows : [];
  const dataKey = indicator?.dataKey;
  const villageField = FIELDS.village;
  const districtField = FIELDS.district;
  const polarity = indicator?.polarity || 'positive';

  if (!safeRows.length || !dataKey) {
    return {
      dominantLabel: '-',
      dominantCount: 0,
      percentDominant: 0,
      totalCategories: 0,
      totalVillages: 0,
      villagesWithData: 0,
      distribution: [],
      byDistrict: [],
      categorySeries: [],
      detailRows: []
    };
  }

  const counts = new Map();
  const districtGroups = new Map();
  let villagesWithData = 0;

  for (const row of safeRows) {
    const raw = row[dataKey];
    const hasValue = raw !== undefined && raw !== null && String(raw).trim() !== '';
    const value = hasValue ? String(raw).trim() : 'Tidak Diketahui';
    if (hasValue) villagesWithData += 1;

    counts.set(value, (counts.get(value) || 0) + 1);

    const kec = row[districtField] || 'Tidak Diketahui';
    if (!districtGroups.has(kec)) {
      districtGroups.set(kec, new Map());
    }
    const kecMap = districtGroups.get(kec);
    kecMap.set(value, (kecMap.get(value) || 0) + 1);
  }

  const sortedEntries = Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
  const totalCount = safeRows.length;

  const distribution = sortedEntries.map(([rawLabel, count], idx) => ({
    rawLabel,
    label: formatDisplayLabel(indicator, rawLabel),
    value: count,
    percentage: totalCount > 0 ? (count / totalCount) * 100 : 0,
    color: getSemanticCategoryColor(rawLabel, { polarity, index: idx })
  }));

  const dominant = distribution[0];
  const districts = Array.from(districtGroups.keys()).sort((a, b) => a.localeCompare(b, 'id'));

  const categorySeries = distribution.map((item) => ({
    key: item.rawLabel,
    label: item.label,
    color: item.color
  }));

  const byDistrict = districts.map((kec) => {
    const kecMap = districtGroups.get(kec);
    const point = { kecamatan: kec };
    for (const item of distribution) {
      point[item.rawLabel] = kecMap.get(item.rawLabel) || 0;
    }
    return point;
  });

  const detailRows = safeRows
    .map((row) => ({
      id: row[FIELDS.id],
      desa: row[villageField] || '-',
      kecamatan: row[districtField] || '-',
      rawValue: row[dataKey] ?? '-',
      value: formatDisplayLabel(indicator, row[dataKey])
    }))
    .sort(
      (a, b) =>
        a.kecamatan.localeCompare(b.kecamatan, 'id') || a.desa.localeCompare(b.desa, 'id')
    );

  return {
    dominantLabel: dominant?.label || '-',
    dominantRawLabel: dominant?.rawLabel || '-',
    dominantCount: dominant?.value || 0,
    percentDominant: dominant?.percentage || 0,
    totalCategories: distribution.length,
    totalVillages: totalCount,
    villagesWithData,
    distribution,
    byDistrict,
    categorySeries,
    detailRows
  };
}

/**
 * Dynamically derive clean legend/choropleth breaks from actual data range.
 * Supports both integer counts and continuous decimal scores (e.g. IKG).
 */
export function computeDynamicNumericBreaks(rows, indicator) {
  const safeRows = Array.isArray(rows) ? rows : [];
  const positiveValues = safeRows
    .map((r) => parseNumericValue(r[indicator?.dataKey]))
    .filter((v) => v !== null && v > 0);

  if (positiveValues.length === 0) {
    return [];
  }

  const maxVal = Math.max(...positiveValues);
  const minVal = Math.min(...positiveValues);
  const hasDecimals =
    (indicator?.decimals || 0) > 0 || positiveValues.some((v) => !Number.isInteger(v));

  if (hasDecimals) {
    if (Math.abs(maxVal - minVal) < 0.001) {
      return [{ min: minVal, max: maxVal, label: formatNumberID(minVal, 2) }];
    }
    const steps = 4;
    const step = (maxVal - minVal) / steps;
    const breaks = [];
    for (let i = 0; i < steps; i += 1) {
      const start = i === 0 ? minVal : Math.round((minVal + step * i) * 100) / 100;
      const end = i === steps - 1 ? maxVal : Math.round((minVal + step * (i + 1)) * 100) / 100;
      breaks.push({
        min: start,
        max: end,
        label: `${formatNumberID(start, 2)}–${formatNumberID(end, 2)}`
      });
    }
    return breaks;
  }

  if (maxVal <= 4) {
    const breaks = [];
    for (let v = minVal; v <= maxVal; v += 1) {
      breaks.push({ min: v, max: v, label: `${v}` });
    }
    return breaks;
  }

  const steps = 4;
  const span = maxVal - minVal + 1;
  const stepSize = Math.max(1, Math.ceil(span / steps));
  const breaks = [];
  let cursor = minVal;

  while (cursor <= maxVal && breaks.length < 5) {
    const end = Math.min(maxVal, cursor + stepSize - 1);
    breaks.push({
      min: cursor,
      max: end,
      label: cursor === end ? `${cursor}` : `${cursor}–${end}`
    });
    cursor = end + 1;
  }

  return breaks;
}

/**
 * Compute live overview metrics for the Dashboard page directly from real API data.
 */
export function computeDashboardOverview(rows) {
  const safeRows = Array.isArray(rows) ? rows : [];
  const districtField = FIELDS.district;

  const districtMap = new Map();
  for (const row of safeRows) {
    const kec = row[districtField] || 'Lainnya';
    const current = districtMap.get(kec) || {
      name: kec,
      villages: 0,
      educationTotal: 0,
      healthTotal: 0,
      btsTotal: 0,
      sdTotal: 0
    };
    current.villages += 1;
    current.sdTotal += Number(row.jumlah_sd) || 0;
    current.educationTotal +=
      (Number(row.jumlah_tk) || 0) +
      (Number(row.jumlah_sd) || 0) +
      (Number(row.jumlah_smp) || 0) +
      (Number(row.jumlah_sma) || 0);
    current.healthTotal += (Number(row.jumlah_rs) || 0) + (Number(row.jumlah_puskesmas) || 0);
    current.btsTotal += Number(row.jumlah_bts) || 0;
    districtMap.set(kec, current);
  }

  const districts = Array.from(districtMap.values()).sort((a, b) =>
    a.name.localeCompare(b.name, 'id')
  );

  const totalEducation = districts.reduce((sum, d) => sum + d.educationTotal, 0);
  const totalHealth = districts.reduce((sum, d) => sum + d.healthTotal, 0);
  const totalBts = districts.reduce((sum, d) => sum + d.btsTotal, 0);
  const strongSignalCount = safeRows.filter(
    (r) => String(r.kekuatan_sinyal || '').toLowerCase() === 'sangat kuat'
  ).length;
  const earlyWarningCount = safeRows.filter(
    (r) => String(r.status_peringatan_dini || '').toLowerCase() === 'ada'
  ).length;
  const validIkgValues = safeRows
    .map((r) => parseNumericValue(r.ikg_total))
    .filter((v) => v !== null);
  const avgIkgTotal =
    validIkgValues.length > 0
      ? Math.round((validIkgValues.reduce((s, v) => s + v, 0) / validIkgValues.length) * 100) / 100
      : null;

  const totalAnalysisIndicators = CATEGORIES.reduce(
    (sum, cat) => sum + getIndicatorsForCategory(cat.key, { scope: 'analysis' }).length,
    0
  );
  const totalMapIndicators = CATEGORIES.reduce(
    (sum, cat) => sum + getIndicatorsForCategory(cat.key, { scope: 'map' }).length,
    0
  );

  const categorySummaries = CATEGORIES.map((cat) => {
    const analysisInds = getIndicatorsForCategory(cat.key, { scope: 'analysis' });
    let highlightValue = '-';
    let highlightLabel = '';

    if (safeRows.length > 0) {
      if (cat.id === 'pendidikan') {
        highlightValue = `${formatNumberID(totalEducation)} unit`;
        highlightLabel = 'Total TK, SD/Sederajat, SMP/Sederajat & SMA/Sederajat';
      } else if (cat.id === 'kesehatan') {
        highlightValue = `${formatNumberID(totalHealth)} faskes`;
        highlightLabel = 'Total RS & Puskesmas';
      } else if (cat.id === 'infrastruktur') {
        highlightValue = `${formatNumberID(totalBts)} BTS`;
        highlightLabel = `${strongSignalCount}/${safeRows.length} desa sinyal sangat kuat`;
      } else if (cat.id === 'lingkungan') {
        highlightValue = `${earlyWarningCount}/${safeRows.length} desa`;
        highlightLabel = 'Memiliki sistem peringatan dini';
      } else if (cat.id === 'ikg') {
        highlightValue = avgIkgTotal !== null ? `${formatNumberID(avgIkgTotal, 2)}` : '-';
        highlightLabel = `Rata-rata IKG Total (${validIkgValues.length}/${safeRows.length} desa)`;
      }
    }

    return {
      ...cat,
      indicatorCount: analysisInds.length,
      mapIndicatorCount: getIndicatorsForCategory(cat.key, { scope: 'map' }).length,
      highlightValue,
      highlightLabel
    };
  });

  return {
    totalVillages: safeRows.length,
    totalDistricts: districts.length,
    totalEducation,
    totalHealth,
    totalBts,
    avgIkgTotal,
    ikgDesaCount: validIkgValues.length,
    strongSignalPct: safeRows.length > 0 ? (strongSignalCount / safeRows.length) * 100 : 0,
    earlyWarningPct: safeRows.length > 0 ? (earlyWarningCount / safeRows.length) * 100 : 0,
    totalAnalysisIndicators,
    totalMapIndicators,
    districts,
    categorySummaries
  };
}

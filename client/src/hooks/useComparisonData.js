import { useMemo } from 'react';
import {
  FIELDS,
  getCategoryByKey,
  getIndicatorsForCategory
} from '../config/catalog';
import { COMPARISON_LIMITS } from '../constants';
import { SERIES_PALETTE } from '../theme/chartPalette';
import { parseNumericValue } from '../utils/indicatorAnalytics';

/**
 * Generalized comparison data hook driven 100% by shared catalog.
 * Supports pure quantitative, pure qualitative, and mixed indicator sets seamlessly.
 */
export default function useComparisonData(
  dataset,
  selectedVillages,
  selectedIndicators,
  categoryKey
) {
  return useMemo(() => {
    const empty = {
      series: [],
      categories: [],
      summaryData: [],
      indicatorConfigs: [],
      quantitativeIndicators: [],
      hasQuantitativeData: false,
      hasQualitativeData: false,
      hasIndexIndicators: false,
      showTotal: false,
      isValidForComparison: false
    };

    if (!Array.isArray(dataset) || !selectedVillages.length || !selectedIndicators.length) {
      return empty;
    }

    const category = getCategoryByKey(categoryKey);
    if (!category) return empty;

    const idField = FIELDS.id;
    const villageField = FIELDS.village;
    const districtField = FIELDS.district;

    const availableIndicators = getIndicatorsForCategory(category.key, { scope: 'comparison' });
    const indicatorConfigs = selectedIndicators
      .map((key, idx) => {
        const found = availableIndicators.find((ind) => ind.key === key);
        if (!found) return null;
        return {
          ...found,
          color: SERIES_PALETTE[idx % SERIES_PALETTE.length]
        };
      })
      .filter(Boolean);

    if (indicatorConfigs.length === 0) return empty;

    const quantitativeIndicators = indicatorConfigs.filter((ind) => ind.type === 'quantitative');
    const qualitativeIndicators = indicatorConfigs.filter((ind) => ind.type === 'qualitative');
    const hasQuantitativeData = quantitativeIndicators.length > 0;
    const hasQualitativeData = qualitativeIndicators.length > 0;
    const hasIndexIndicators = quantitativeIndicators.some((ind) => ind.aggregation === 'average');
    const showTotal = hasQuantitativeData && !hasQualitativeData && !hasIndexIndicators;

    const rowById = new Map(dataset.map((row) => [row[idField], row]));
    const villageLabels = selectedVillages.map(
      (v) => `${v[villageField]} (${v[districtField]})`
    );

    const series = quantitativeIndicators.map((ind) => ({
      name: ind.label,
      color: ind.color,
      decimals: ind.decimals ?? 0,
      data: selectedVillages.map((v) => {
        const row = rowById.get(v[idField]);
        return row ? parseNumericValue(row[ind.dataKey]) : null;
      })
    }));

    const summaryData = selectedVillages.map((v, idx) => {
      const row = rowById.get(v[idField]);
      const summaryRow = {
        no: idx + 1,
        id: v[idField],
        desa: v[villageField],
        kecamatan: v[districtField],
        desaKecamatan: `${v[villageField]} (${v[districtField]})`
      };

      let total = 0;
      for (const ind of indicatorConfigs) {
        if (ind.type === 'quantitative') {
          const val = row ? parseNumericValue(row[ind.dataKey]) : null;
          summaryRow[ind.key] = val;
          if (val !== null) total += val;
        } else {
          summaryRow[ind.key] = row?.[ind.dataKey] ?? '-';
        }
      }

      if (showTotal) {
        summaryRow.total = Math.round(total * 100) / 100;
      }

      return summaryRow;
    });

    if (showTotal) {
      summaryData.sort((a, b) => (b.total ?? 0) - (a.total ?? 0));
    } else if (hasIndexIndicators && quantitativeIndicators[0]) {
      const primaryKey = quantitativeIndicators[0].key;
      summaryData.sort((a, b) => (b[primaryKey] ?? -Infinity) - (a[primaryKey] ?? -Infinity));
    }

    return {
      series,
      categories: villageLabels,
      summaryData,
      indicatorConfigs,
      quantitativeIndicators,
      hasQuantitativeData,
      hasQualitativeData,
      hasIndexIndicators,
      showTotal,
      isValidForComparison:
        selectedVillages.length >= COMPARISON_LIMITS.MIN_VILLAGES &&
        selectedIndicators.length >= COMPARISON_LIMITS.MIN_INDICATORS
    };
  }, [dataset, selectedVillages, selectedIndicators, categoryKey]);
}

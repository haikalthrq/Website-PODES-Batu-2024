import { useMemo } from 'react';
import {
  FIELDS,
  getCategoryByKey,
  getIndicatorsForCategory
} from '../config/catalog';
import { COMPARISON_LIMITS } from '../constants';
import { SERIES_PALETTE } from '../theme/chartPalette';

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

    const rowById = new Map(dataset.map((row) => [row[idField], row]));
    const villageLabels = selectedVillages.map(
      (v) => `${v[villageField]} (${v[districtField]})`
    );

    const series = quantitativeIndicators.map((ind) => ({
      name: ind.label,
      color: ind.color,
      data: selectedVillages.map((v) => {
        const row = rowById.get(v[idField]);
        return row ? Number(row[ind.dataKey]) || 0 : 0;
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
          const val = row ? Number(row[ind.dataKey]) || 0 : 0;
          summaryRow[ind.key] = val;
          total += val;
        } else {
          summaryRow[ind.key] = row?.[ind.dataKey] ?? '-';
        }
      }

      if (hasQuantitativeData && !hasQualitativeData) {
        summaryRow.total = total;
      }

      return summaryRow;
    });

    if (hasQuantitativeData && !hasQualitativeData) {
      summaryData.sort((a, b) => (b.total ?? 0) - (a.total ?? 0));
    }

    return {
      series,
      categories: villageLabels,
      summaryData,
      indicatorConfigs,
      quantitativeIndicators,
      hasQuantitativeData,
      hasQualitativeData,
      isValidForComparison:
        selectedVillages.length >= COMPARISON_LIMITS.MIN_VILLAGES &&
        selectedIndicators.length >= COMPARISON_LIMITS.MIN_INDICATORS
    };
  }, [dataset, selectedVillages, selectedIndicators, categoryKey]);
}

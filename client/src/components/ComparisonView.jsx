import React, { useState, useEffect } from 'react';
import { Box, Typography, Alert, Paper } from '@mui/material';
import { CompareArrowsRounded } from '@mui/icons-material';
import VillageIndicatorSelectors from './VillageIndicatorSelectors';
import GroupedBarsComparisonChart from './charts/GroupedBarsComparisonChart';
import { ComparisonSummaryTable } from './ComparisonTables';
import useComparisonData from '../hooks/useComparisonData';
import { BRAND_TOKENS } from '../theme/theme';

export default function ComparisonView({
  villages = [],
  dataset = [],
  currentCategory
}) {
  const [selectedVillages, setSelectedVillages] = useState([]);
  const [selectedIndicators, setSelectedIndicators] = useState([]);

  // Reset selected indicators whenever category switches
  useEffect(() => {
    setSelectedIndicators([]);
  }, [currentCategory]);

  const comparison = useComparisonData(
    dataset,
    selectedVillages,
    selectedIndicators,
    currentCategory
  );

  return (
    <Paper sx={{ p: { xs: 2.5, sm: 3.5 } }}>
      <Box sx={{ mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
          <CompareArrowsRounded sx={{ color: BRAND_TOKENS.primary }} />
          <Typography variant="h4" sx={{ fontWeight: 700 }}>
            Perbandingan Antar Desa
          </Typography>
        </Box>
        <Typography variant="body2" color="text.secondary">
          Bandingkan hingga 5 desa secara berdampingan pada kategori <strong>{currentCategory}</strong>.
        </Typography>
      </Box>

      <VillageIndicatorSelectors
        villages={villages}
        selectedVillages={selectedVillages}
        selectedIndicators={selectedIndicators}
        currentCategory={currentCategory}
        onVillagesChange={setSelectedVillages}
        onIndicatorsChange={setSelectedIndicators}
      />

      {comparison.isValidForComparison && (
        <Box sx={{ mt: 3 }}>
          {comparison.hasQuantitativeData && (
            <GroupedBarsComparisonChart
              categories={comparison.categories}
              series={comparison.series}
              title="Grafik Perbandingan Indikator Kuantitatif"
              height={380}
            />
          )}

          {comparison.hasQualitativeData && !comparison.hasQuantitativeData && (
            <Alert severity="info" sx={{ mb: 2.5 }}>
              Indikator terpilih bertipe kualitatif (status/kategori), sehingga disajikan dalam bentuk matriks perbandingan di bawah.
            </Alert>
          )}

          <ComparisonSummaryTable
            summaryData={comparison.summaryData}
            indicatorConfigs={comparison.indicatorConfigs}
            title="Matriks Perbandingan Lengkap"
            showTotal={comparison.hasQuantitativeData && !comparison.hasQualitativeData}
          />
        </Box>
      )}
    </Paper>
  );
}

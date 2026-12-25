import React from 'react';
import { Box, Typography } from '@mui/material';
import { findIndicator } from '../../config/catalog';
import QuantitativeIndicatorView from './QuantitativeIndicatorView';
import QualitativeIndicatorView from './QualitativeIndicatorView';

/**
 * Single entry point that renders ANY quantitative or qualitative indicator from catalog.
 * Eliminates all per-category component branching.
 */
export default function UnifiedIndicatorView({ indicator, indicatorKey, categoryKey, dataset = [] }) {
  const resolved = indicator || findIndicator(indicatorKey, categoryKey);

  if (!resolved) {
    return (
      <Box sx={{ p: 3, textAlign: 'center', color: 'text.secondary' }}>
        <Typography variant="body2">
          Indikator &ldquo;{indicatorKey}&rdquo; tidak ditemukan pada katalog.
        </Typography>
      </Box>
    );
  }

  if (resolved.type === 'quantitative') {
    return <QuantitativeIndicatorView indicator={resolved} dataset={dataset} />;
  }

  return <QualitativeIndicatorView indicator={resolved} dataset={dataset} />;
}

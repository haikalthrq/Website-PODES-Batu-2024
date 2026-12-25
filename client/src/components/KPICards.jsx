import React from 'react';
import { Grid, Card, CardContent, Typography, Skeleton, Box } from '@mui/material';
import { BRAND_TOKENS } from '../theme/theme';
import { formatNumberID } from '../utils/indicatorAnalytics';

function MetricCard({ label, value, sub, accent = BRAND_TOKENS.primary, loading }) {
  return (
    <Card
      sx={{
        height: '100%',
        borderLeft: `3px solid ${accent}`
      }}
    >
      <CardContent sx={{ p: 2.25, '&:last-child': { pb: 2.25 } }}>
        <Typography variant="caption" sx={{ color: BRAND_TOKENS.textSecondary, fontWeight: 600 }}>
          {label}
        </Typography>
        <Typography
          variant="h4"
          className="tabular-nums"
          sx={{ fontWeight: 800, color: BRAND_TOKENS.textPrimary, mt: 0.5, lineHeight: 1.2 }}
        >
          {loading ? <Skeleton width="55%" /> : value}
        </Typography>
        {sub && (
          <Typography variant="caption" sx={{ color: BRAND_TOKENS.textMuted, display: 'block', mt: 0.5 }}>
            {loading ? <Skeleton width="75%" /> : sub}
          </Typography>
        )}
      </CardContent>
    </Card>
  );
}

export default function KPICards({ summary, loading = false }) {
  if (!summary) return null;

  return (
    <Box sx={{ mb: 3 }}>
      <Grid container spacing={2}>
        <Grid size={{ xs: 6, sm: 3 }}>
          <MetricCard
            label="Desa Dianalisis"
            value={formatNumberID(summary.totalVillages)}
            sub={summary.scopeLabel}
            accent={BRAND_TOKENS.primary}
            loading={loading}
          />
        </Grid>
        <Grid size={{ xs: 6, sm: 3 }}>
          <MetricCard
            label="Kecamatan Tercakup"
            value={formatNumberID(summary.totalDistricts)}
            sub="Wilayah administratif"
            accent={BRAND_TOKENS.secondary}
            loading={loading}
          />
        </Grid>
        <Grid size={{ xs: 6, sm: 3 }}>
          <MetricCard
            label="Kategori Aktif"
            value={summary.categoryShortLabel}
            sub={summary.categoryKey}
            accent="#2563eb"
            loading={loading}
          />
        </Grid>
        <Grid size={{ xs: 6, sm: 3 }}>
          <MetricCard
            label="Indikator Tersedia"
            value={formatNumberID(summary.indicatorsCount)}
            sub={summary.indicatorModeLabel}
            accent="#059669"
            loading={loading}
          />
        </Grid>
      </Grid>
    </Box>
  );
}

import React, { useMemo } from 'react';
import { Box, Grid, Typography, Chip, Stack, Paper, Alert } from '@mui/material';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
  LabelList
} from 'recharts';
import ResponsiveChartBox from './ResponsiveChartBox';
import {
  computeQuantitativeStats,
  formatNumberID,
  formatPercentID
} from '../../utils/indicatorAnalytics';
import { SERIES_PALETTE } from '../../theme/chartPalette';
import { BRAND_TOKENS } from '../../theme/theme';
import ChartCard from './ChartCard';

function MetricBox({ label, value, sub, accent = BRAND_TOKENS.primary }) {
  return (
    <Paper
      sx={{
        p: 2,
        height: '100%',
        borderTop: `3px solid ${accent}`,
        bgcolor: BRAND_TOKENS.surface
      }}
    >
      <Typography variant="caption" sx={{ color: BRAND_TOKENS.textSecondary, fontWeight: 600 }}>
        {label}
      </Typography>
      <Typography
        variant="h4"
        className="tabular-nums"
        sx={{ fontWeight: 800, color: BRAND_TOKENS.textPrimary, mt: 0.5, lineHeight: 1.2 }}
      >
        {value}
      </Typography>
      {sub && (
        <Typography variant="caption" sx={{ color: BRAND_TOKENS.textMuted, display: 'block', mt: 0.5 }}>
          {sub}
        </Typography>
      )}
    </Paper>
  );
}

function RankingTooltip({ active, payload, labelUnit }) {
  if (!active || !payload?.length) return null;
  const row = payload[0].payload;
  return (
    <Box
      sx={{
        bgcolor: 'background.paper',
        border: `1px solid ${BRAND_TOKENS.border}`,
        borderRadius: 2,
        p: 1.5,
        boxShadow: '0 8px 20px rgba(15, 76, 129, 0.14)'
      }}
    >
      <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
        #{row.rank} {row.desa}
      </Typography>
      <Typography variant="caption" color="text.secondary" display="block">
        Kec. {row.kecamatan}
      </Typography>
      <Typography variant="body2" className="tabular-nums" sx={{ mt: 0.5, fontWeight: 700, color: BRAND_TOKENS.primary }}>
        {formatNumberID(row.value)} {labelUnit || ''}
      </Typography>
    </Box>
  );
}

function DistrictTooltip({ active, payload, labelUnit, isIndex = false }) {
  if (!active || !payload?.length) return null;
  const row = payload[0].payload;
  return (
    <Box
      sx={{
        bgcolor: 'background.paper',
        border: `1px solid ${BRAND_TOKENS.border}`,
        borderRadius: 2,
        p: 1.5,
        boxShadow: '0 8px 20px rgba(15, 76, 129, 0.14)'
      }}
    >
      <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
        Kec. {row.kecamatan}
      </Typography>
      {isIndex ? (
        <>
          <Typography variant="caption" display="block" color="text.secondary" className="tabular-nums">
            Rata-rata: <strong>{formatNumberID(row.average, 2)} {labelUnit || ''}</strong>
          </Typography>
          <Typography variant="caption" display="block" color="text.secondary" className="tabular-nums">
            Desa terdata: <strong>{row.validVillages}</strong> dari {row.villages} wilayah
          </Typography>
        </>
      ) : (
        <>
          <Typography variant="caption" display="block" color="text.secondary" className="tabular-nums">
            Total: <strong>{formatNumberID(row.total)} {labelUnit || ''}</strong>
          </Typography>
          <Typography variant="caption" display="block" color="text.secondary" className="tabular-nums">
            Rata-rata: <strong>{formatNumberID(row.average)}</strong> ({row.validVillages} desa)
          </Typography>
        </>
      )}
    </Box>
  );
}

export default function QuantitativeIndicatorView({ indicator, dataset = [] }) {
  const stats = useMemo(
    () => computeQuantitativeStats(dataset, indicator),
    [dataset, indicator]
  );

  const isIndex = indicator?.aggregation === 'average';
  const decimals = indicator?.decimals ?? 0;
  const hasDecimals = decimals > 0;
  const topRows = useMemo(() => stats.ranking.slice(0, 12), [stats.ranking]);
  const xDomainMax = useMemo(() => {
    if (stats.max <= 0) return 1;
    if (hasDecimals) return Math.ceil(stats.max * 1.15);
    return stats.max <= 3 ? stats.max + 1 : Math.ceil(stats.max * 1.15);
  }, [stats.max, hasDecimals]);

  if (!dataset.length) {
    return (
      <Box sx={{ p: 4, textAlign: 'center', color: 'text.secondary' }}>
        <Typography variant="body2">Tidak ada data untuk filter yang dipilih.</Typography>
      </Box>
    );
  }

  if (stats.validCount === 0) {
    return (
      <Alert severity="info">
        Data <strong>{indicator.label}</strong> tidak tersedia untuk wilayah terpilih
        {isIndex ? ' (wilayah berstatus Kelurahan tidak dihitung Indeks Kesulitan Geografis oleh BPS).' : '.'}
      </Alert>
    );
  }

  const unit = indicator?.unit || '';
  const chartHeight = Math.max(260, topRows.length * 32 + 32);
  const districtDataKey = isIndex ? 'average' : 'total';
  const districtChartRows = isIndex
    ? stats.byDistrict.filter((d) => d.validVillages > 0)
    : stats.byDistrict;

  return (
    <Stack spacing={3}>
      {isIndex && stats.missingCount > 0 && (
        <Alert severity="info" sx={{ py: 0.5 }}>
          Skor <strong>{indicator.label}</strong> tersedia untuk <strong>{stats.validCount} desa</strong> ({stats.missingCount} kelurahan tidak dihitung IKG). Semakin tinggi nilai IKG, semakin tinggi tingkat kesulitan geografis.
        </Alert>
      )}

      {/* KPI Stat Strip */}
      <Grid container spacing={2}>
        <Grid size={{ xs: 6, md: 3 }}>
          {isIndex ? (
            <MetricBox
              label={`Rata-rata ${indicator.label}`}
              value={formatNumberID(stats.average, decimals)}
              sub={`Dari ${stats.validCount} desa terdata`}
              accent={BRAND_TOKENS.primary}
            />
          ) : (
            <MetricBox
              label={`Total ${indicator.label}`}
              value={formatNumberID(stats.total)}
              sub={unit ? `Akumulasi (${unit})` : `${stats.validCount} desa`}
              accent={BRAND_TOKENS.primary}
            />
          )}
        </Grid>
        <Grid size={{ xs: 6, md: 3 }}>
          <MetricBox
            label="Tertinggi"
            value={formatNumberID(stats.max, decimals)}
            sub={stats.topVillage ? `${stats.topVillage.desa} (${stats.topVillage.kecamatan})` : '-'}
            accent={indicator.polarity === 'negative' ? '#dc2626' : BRAND_TOKENS.secondary}
          />
        </Grid>
        <Grid size={{ xs: 6, md: 3 }}>
          {isIndex ? (
            <MetricBox
              label="Terendah"
              value={formatNumberID(stats.min, decimals)}
              sub={stats.lowestVillage ? `${stats.lowestVillage.desa} (${stats.lowestVillage.kecamatan})` : '-'}
              accent="#059669"
            />
          ) : (
            <MetricBox
              label="Rata-rata per Desa"
              value={formatNumberID(stats.average)}
              sub={`Min: ${formatNumberID(stats.min)} · Non-nol min: ${formatNumberID(stats.nonZeroMin)}`}
              accent="#2563eb"
            />
          )}
        </Grid>
        <Grid size={{ xs: 6, md: 3 }}>
          {isIndex ? (
            <MetricBox
              label="Cakupan Data IKG"
              value={`${stats.validCount}/${stats.count}`}
              sub={
                stats.missingCount > 0
                  ? `${stats.missingCount} kelurahan N/A (${formatPercentID(stats.coveragePct)})`
                  : 'Seluruh wilayah terdata'
              }
              accent="#b45309"
            />
          ) : (
            <MetricBox
              label="Cakupan Ketersediaan"
              value={formatPercentID(stats.coveragePct)}
              sub={`${stats.withFacility} dari ${stats.validCount} desa (> 0)`}
              accent={indicator.polarity === 'negative' ? '#dc2626' : '#059669'}
            />
          )}
        </Grid>
      </Grid>

      {/* Main Charts Row */}
      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, lg: 7 }}>
          <ChartCard
            title={`Peringkat Desa — ${indicator.label}`}
            subtitle={`Menampilkan ${topRows.length} teratas dari ${stats.validCount} desa terdata`}
            downloadFilename={`ranking-${indicator.key}`}
          >
            <ResponsiveChartBox height={chartHeight}>
              {(w, h) => (
                <BarChart
                  width={w}
                  height={h}
                  data={topRows}
                  layout="vertical"
                  margin={{ top: 4, right: hasDecimals ? 44 : 28, left: 8, bottom: 4 }}
                  barCategoryGap="24%"
                >
                  <CartesianGrid strokeDasharray="3 3" stroke={BRAND_TOKENS.border} horizontal={false} />
                  <XAxis
                    type="number"
                    domain={[0, xDomainMax]}
                    allowDecimals={hasDecimals}
                    tick={{ fontSize: 11, fill: BRAND_TOKENS.textSecondary }}
                    axisLine={{ stroke: BRAND_TOKENS.border }}
                    tickLine={false}
                  />
                  <YAxis
                    type="category"
                    dataKey="desa"
                    width={145}
                    interval={0}
                    tick={{ fontSize: 11, fill: BRAND_TOKENS.textPrimary, fontWeight: 500 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip content={<RankingTooltip labelUnit={unit} />} />
                  <Bar dataKey="value" radius={[0, 4, 4, 0]} maxBarSize={22}>
                    <LabelList
                      dataKey="value"
                      position="right"
                      formatter={(val) => formatNumberID(val, decimals)}
                      style={{ fontSize: 11, fontWeight: 600, fill: BRAND_TOKENS.textSecondary }}
                    />
                    {topRows.map((entry, idx) => (
                      <Cell
                        key={`${entry.desa}-${idx}`}
                        fill={idx === 0 ? BRAND_TOKENS.primary : SERIES_PALETTE[idx % 3]}
                        fillOpacity={idx === 0 ? 1 : 0.82}
                      />
                    ))}
                  </Bar>
                </BarChart>
              )}
            </ResponsiveChartBox>
          </ChartCard>
        </Grid>

        <Grid size={{ xs: 12, lg: 5 }}>
          <ChartCard
            title={isIndex ? 'Rata-rata per Kecamatan & Cakupan' : 'Distribusi per Kecamatan & Keberadaan'}
            subtitle={
              isIndex
                ? `Rata-rata skor ${indicator.label.toLowerCase()} pada desa terdata per kecamatan`
                : `Agregasi total ${indicator.label.toLowerCase()} per wilayah`
            }
            downloadFilename={`distribusi-${indicator.key}`}
            footer={
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                {stats.binaryDistribution.map((item) => (
                  <Chip
                    key={item.category}
                    size="small"
                    label={`${item.category}: ${item.value} wilayah (${formatPercentID(item.percentage)})`}
                    sx={{
                      bgcolor: `${item.color}16`,
                      color: item.color,
                      fontWeight: 600,
                      fontSize: '0.75rem'
                    }}
                  />
                ))}
              </Stack>
            }
          >
            <ResponsiveChartBox height={Math.max(260, Math.min(340, chartHeight))}>
              {(w, h) => (
                <BarChart
                  width={w}
                  height={h}
                  data={districtChartRows}
                  margin={{ top: 22, right: 16, left: -12, bottom: 8 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke={BRAND_TOKENS.border} vertical={false} />
                  <XAxis
                    dataKey="kecamatan"
                    tick={{ fontSize: 12, fill: BRAND_TOKENS.textPrimary, fontWeight: 600 }}
                    axisLine={{ stroke: BRAND_TOKENS.border }}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={hasDecimals}
                    tick={{ fontSize: 11, fill: BRAND_TOKENS.textSecondary }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip content={<DistrictTooltip labelUnit={unit} isIndex={isIndex} />} />
                  <Bar dataKey={districtDataKey} fill={BRAND_TOKENS.secondary} radius={[6, 6, 0, 0]} maxBarSize={56}>
                    <LabelList
                      dataKey={districtDataKey}
                      position="top"
                      formatter={(val) => formatNumberID(val, decimals)}
                      style={{ fontSize: 12, fontWeight: 700, fill: BRAND_TOKENS.textPrimary }}
                    />
                  </Bar>
                </BarChart>
              )}
            </ResponsiveChartBox>
          </ChartCard>
        </Grid>
      </Grid>
    </Stack>
  );
}

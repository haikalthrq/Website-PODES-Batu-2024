import React, { useMemo, useState } from 'react';
import {
  Box,
  Grid,
  Typography,
  Paper,
  Stack,
  Chip,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TableSortLabel
} from '@mui/material';
import { ExpandMoreRounded, TableChartRounded } from '@mui/icons-material';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  LabelList
} from 'recharts';
import ResponsiveChartBox from './ResponsiveChartBox';
import {
  computeQualitativeStats,
  formatNumberID,
  formatPercentID
} from '../../utils/indicatorAnalytics';
import { getSemanticCategoryColor } from '../../theme/chartPalette';
import { BRAND_TOKENS } from '../../theme/theme';
import ChartCard from './ChartCard';

function StatBox({ label, value, sub, accent = BRAND_TOKENS.primary }) {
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
        variant="h5"
        className="tabular-nums"
        sx={{
          fontWeight: 800,
          color: BRAND_TOKENS.textPrimary,
          mt: 0.5,
          lineHeight: 1.25,
          wordBreak: 'break-word'
        }}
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

function DonutTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const item = payload[0].payload;
  return (
    <Box
      sx={{
        bgcolor: 'background.paper',
        border: `1px solid ${BRAND_TOKENS.border}`,
        borderRadius: 2,
        p: 1.25,
        boxShadow: '0 8px 20px rgba(15, 76, 129, 0.14)'
      }}
    >
      <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
        {item.rawLabel}
      </Typography>
      <Typography variant="body2" className="tabular-nums" color="text.secondary">
        <strong>{item.value} desa</strong> ({formatPercentID(item.percentage)})
      </Typography>
    </Box>
  );
}

function StackedTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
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
      <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 0.75 }}>
        Kec. {label}
      </Typography>
      <Stack spacing={0.5}>
        {payload
          .filter((p) => p.value > 0)
          .map((entry) => (
            <Box key={entry.dataKey} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: entry.color }} />
              <Typography variant="caption" className="tabular-nums">
                {entry.name}: <strong>{entry.value} desa</strong>
              </Typography>
            </Box>
          ))}
      </Stack>
    </Box>
  );
}

export default function QualitativeIndicatorView({ indicator, dataset = [] }) {
  const [tableExpanded, setTableExpanded] = useState(false);
  const [sortConfig, setSortConfig] = useState({ key: 'kecamatan', direction: 'asc' });

  const stats = useMemo(
    () => computeQualitativeStats(dataset, indicator),
    [dataset, indicator]
  );

  const sortedDetailRows = useMemo(() => {
    const rows = [...stats.detailRows];
    const { key, direction } = sortConfig;
    rows.sort((a, b) => {
      const cmp = String(a[key] ?? '').localeCompare(String(b[key] ?? ''), 'id');
      return direction === 'desc' ? -cmp : cmp;
    });
    return rows;
  }, [stats.detailRows, sortConfig]);

  const handleSort = (key) => {
    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  if (!dataset.length) {
    return (
      <Box sx={{ p: 4, textAlign: 'center', color: 'text.secondary' }}>
        <Typography variant="body2">Tidak ada data untuk filter yang dipilih.</Typography>
      </Box>
    );
  }

  const polarity = indicator?.polarity || 'positive';

  return (
    <Stack spacing={3}>
      {/* Summary KPI Row */}
      <Grid container spacing={2}>
        <Grid size={{ xs: 6, md: 3 }}>
          <StatBox
            label="Kategori Dominan"
            value={stats.dominantLabel}
            sub={`${stats.dominantCount} dari ${stats.totalVillages} desa`}
            accent={stats.distribution[0]?.color || BRAND_TOKENS.primary}
          />
        </Grid>
        <Grid size={{ xs: 6, md: 3 }}>
          <StatBox
            label="Persentase Dominan"
            value={formatPercentID(stats.percentDominant)}
            sub="Proporsi desa kategori utama"
            accent={BRAND_TOKENS.primary}
          />
        </Grid>
        <Grid size={{ xs: 6, md: 3 }}>
          <StatBox
            label="Variasi Kategori"
            value={formatNumberID(stats.totalCategories)}
            sub="Nilai unik terdeteksi"
            accent={BRAND_TOKENS.secondary}
          />
        </Grid>
        <Grid size={{ xs: 6, md: 3 }}>
          <StatBox
            label="Cakupan Data"
            value={`${stats.villagesWithData}/${stats.totalVillages}`}
            sub="Desa/kelurahan terdata"
            accent="#2563eb"
          />
        </Grid>
      </Grid>

      {/* 3-Chart Responsive Grid */}
      <Grid container spacing={2.5}>
        {/* Donut Distribution */}
        <Grid size={{ xs: 12, md: 6, lg: 4 }}>
          <ChartCard
            title={`Proporsi ${indicator.label}`}
            subtitle="Distribusi kategori antar desa"
            downloadFilename={`proporsi-${indicator.key}`}
            footer={
              <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
                {stats.distribution.map((item) => (
                  <Chip
                    key={item.rawLabel}
                    size="small"
                    label={`${item.label}: ${item.value} (${formatPercentID(item.percentage, 0)})`}
                    sx={{
                      bgcolor: `${item.color}16`,
                      color: item.color,
                      fontWeight: 600,
                      fontSize: '0.7rem'
                    }}
                  />
                ))}
              </Stack>
            }
          >
            <Box sx={{ width: '100%', height: 240, position: 'relative' }}>
              <ResponsiveChartBox height={240}>
                {(w, h) => (
                  <PieChart width={w} height={h}>
                    <Pie
                      data={stats.distribution}
                      dataKey="value"
                      nameKey="label"
                      cx="50%"
                      cy="50%"
                      innerRadius={56}
                      outerRadius={88}
                      paddingAngle={stats.distribution.length > 1 ? 2 : 0}
                      stroke="#ffffff"
                      strokeWidth={2}
                    >
                      {stats.distribution.map((entry) => (
                        <Cell key={entry.rawLabel} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip content={<DonutTooltip />} />
                  </PieChart>
                )}
              </ResponsiveChartBox>
              {/* Centered total overlay */}
              <Box
                sx={{
                  position: 'absolute',
                  inset: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  pointerEvents: 'none'
                }}
              >
                <Typography variant="h4" className="tabular-nums" sx={{ fontWeight: 800, lineHeight: 1 }}>
                  {stats.totalVillages}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  desa
                </Typography>
              </Box>
            </Box>
          </ChartCard>
        </Grid>

        {/* Category Ranking Bar */}
        <Grid size={{ xs: 12, md: 6, lg: 4 }}>
          <ChartCard
            title="Jumlah Desa per Kategori"
            subtitle="Perbandingan frekuensi tiap status"
            downloadFilename={`frekuensi-${indicator.key}`}
          >
            <ResponsiveChartBox height={260}>
              {(w, h) => (
                <BarChart
                  width={w}
                  height={h}
                  data={stats.distribution}
                  margin={{ top: 20, right: 12, left: -16, bottom: 20 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke={BRAND_TOKENS.border} vertical={false} />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 11, fill: BRAND_TOKENS.textSecondary }}
                    interval={0}
                    angle={stats.distribution.length > 2 ? -15 : 0}
                    textAnchor={stats.distribution.length > 2 ? 'end' : 'middle'}
                    height={42}
                    axisLine={{ stroke: BRAND_TOKENS.border }}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 11, fill: BRAND_TOKENS.textSecondary }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip content={<DonutTooltip />} />
                  <Bar dataKey="value" radius={[5, 5, 0, 0]} maxBarSize={52}>
                    <LabelList
                      dataKey="value"
                      position="top"
                      style={{ fontSize: 12, fontWeight: 700, fill: BRAND_TOKENS.textPrimary }}
                    />
                    {stats.distribution.map((entry) => (
                      <Cell key={entry.rawLabel} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              )}
            </ResponsiveChartBox>
          </ChartCard>
        </Grid>

        {/* Stacked Distribution per Kecamatan */}
        <Grid size={{ xs: 12, lg: 4 }}>
          <ChartCard
            title="Sebaran per Kecamatan"
            subtitle="Komposisi status berdasarkan wilayah"
            downloadFilename={`kecamatan-${indicator.key}`}
          >
            <ResponsiveChartBox height={260}>
              {(w, h) => (
                <BarChart
                  width={w}
                  height={h}
                  data={stats.byDistrict}
                  margin={{ top: 16, right: 12, left: -16, bottom: 16 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke={BRAND_TOKENS.border} vertical={false} />
                  <XAxis
                    dataKey="kecamatan"
                    tick={{ fontSize: 11, fill: BRAND_TOKENS.textPrimary, fontWeight: 600 }}
                    axisLine={{ stroke: BRAND_TOKENS.border }}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 11, fill: BRAND_TOKENS.textSecondary }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip content={<StackedTooltip />} />
                  {stats.categorySeries.map((series) => (
                    <Bar
                      key={series.key}
                      dataKey={series.key}
                      name={series.label}
                      stackId="kec"
                      fill={series.color}
                      maxBarSize={48}
                    />
                  ))}
                </BarChart>
              )}
            </ResponsiveChartBox>
          </ChartCard>
        </Grid>
      </Grid>

      {/* Collapsible Detail Table per Desa */}
      <Accordion
        expanded={tableExpanded}
        onChange={(_, exp) => setTableExpanded(exp)}
        elevation={0}
        sx={{
          border: `1px solid ${BRAND_TOKENS.border}`,
          borderRadius: '10px !important',
          '&:before': { display: 'none' },
          overflow: 'hidden'
        }}
      >
        <AccordionSummary expandIcon={<ExpandMoreRounded />} sx={{ bgcolor: BRAND_TOKENS.canvas }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
            <TableChartRounded sx={{ color: BRAND_TOKENS.primary, fontSize: 20 }} />
            <Box>
              <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                Rincian Status per Desa ({sortedDetailRows.length} desa)
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Klik header kolom untuk mengurutkan
              </Typography>
            </Box>
          </Box>
        </AccordionSummary>
        <AccordionDetails sx={{ p: 0 }}>
          <TableContainer sx={{ maxHeight: 360 }} className="custom-scroll">
            <Table stickyHeader size="small">
              <TableHead>
                <TableRow>
                  {[
                    { key: 'desa', label: 'Desa / Kelurahan' },
                    { key: 'kecamatan', label: 'Kecamatan' },
                    { key: 'rawValue', label: indicator.label }
                  ].map((col) => (
                    <TableCell
                      key={col.key}
                      sortDirection={sortConfig.key === col.key ? sortConfig.direction : false}
                    >
                      <TableSortLabel
                        active={sortConfig.key === col.key}
                        direction={sortConfig.key === col.key ? sortConfig.direction : 'asc'}
                        onClick={() => handleSort(col.key)}
                      >
                        {col.label}
                      </TableSortLabel>
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {sortedDetailRows.map((row, idx) => {
                  const chipColor = getSemanticCategoryColor(row.rawValue, { polarity, index: idx });
                  return (
                    <TableRow key={row.id || `${row.desa}-${idx}`} hover>
                      <TableCell sx={{ fontWeight: 600 }}>{row.desa}</TableCell>
                      <TableCell>{row.kecamatan}</TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          label={row.rawValue}
                          sx={{
                            bgcolor: `${chipColor}16`,
                            color: chipColor,
                            fontWeight: 600,
                            fontSize: '0.75rem'
                          }}
                        />
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        </AccordionDetails>
      </Accordion>
    </Stack>
  );
}

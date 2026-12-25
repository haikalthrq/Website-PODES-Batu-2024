import React, { useMemo } from 'react';
import { Box, Typography, useTheme, useMediaQuery } from '@mui/material';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';
import ResponsiveChartBox from './ResponsiveChartBox';
import { BRAND_TOKENS } from '../../theme/theme';
import { formatNumberID } from '../../utils/indicatorAnalytics';
import ChartCard from './ChartCard';

function ComparisonTooltip({ active, payload, label }) {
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
        {label}
      </Typography>
      {payload.map((entry) => (
        <Box key={entry.dataKey} sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.25 }}>
          <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: entry.color }} />
          <Typography variant="caption" className="tabular-nums">
            {entry.name}:{' '}
            <strong>
              {entry.value === null || entry.value === undefined
                ? 'Tidak tersedia'
                : formatNumberID(entry.value, 2)}
            </strong>
          </Typography>
        </Box>
      ))}
    </Box>
  );
}

export default function GroupedBarsComparisonChart({
  categories = [],
  series = [],
  title = 'Perbandingan Indikator Kuantitatif',
  height = 400
}) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const hasDecimals = useMemo(
    () => series.some((s) => (s.decimals || 0) > 0 || s.data?.some((v) => typeof v === 'number' && !Number.isInteger(v))),
    [series]
  );

  const chartData = useMemo(
    () =>
      categories.map((category, idx) => {
        const point = { name: category };
        series.forEach((s) => {
          point[s.name] = s.data[idx] ?? null;
        });
        return point;
      }),
    [categories, series]
  );

  if (!chartData.length || !series.length) return null;

  return (
    <ChartCard
      title={title}
      subtitle={`Membandingkan ${categories.length} desa pada ${series.length} indikator kuantitatif`}
      downloadFilename="perbandingan-antar-desa"
      sx={{ mb: 3 }}
    >
      <ResponsiveChartBox height={height}>
        {(w, h) => (
          <BarChart
            width={w}
            height={h}
            data={chartData}
            margin={{ top: 12, right: 20, left: 4, bottom: isMobile ? 64 : 44 }}
            barCategoryGap="20%"
          >
            <CartesianGrid strokeDasharray="3 3" stroke={BRAND_TOKENS.border} vertical={false} />
            <XAxis
              dataKey="name"
              angle={isMobile ? -32 : -15}
              textAnchor="end"
              height={isMobile ? 74 : 52}
              interval={0}
              tick={{ fontSize: isMobile ? 10 : 12, fill: BRAND_TOKENS.textPrimary, fontWeight: 500 }}
              axisLine={{ stroke: BRAND_TOKENS.border }}
              tickLine={false}
            />
            <YAxis
              allowDecimals={hasDecimals}
              tick={{ fontSize: 11, fill: BRAND_TOKENS.textSecondary }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip content={<ComparisonTooltip />} />
            <Legend wrapperStyle={{ fontSize: '0.8rem', paddingTop: 8 }} />
            {series.map((serie) => (
              <Bar
                key={serie.name}
                dataKey={serie.name}
                fill={serie.color}
                radius={[4, 4, 0, 0]}
                maxBarSize={48}
              />
            ))}
          </BarChart>
        )}
      </ResponsiveChartBox>
    </ChartCard>
  );
}

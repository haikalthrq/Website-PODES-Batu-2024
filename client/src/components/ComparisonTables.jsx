import React from 'react';
import {
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Box,
  Chip,
  Button
} from '@mui/material';
import { FileDownloadRounded } from '@mui/icons-material';
import { BRAND_TOKENS } from '../theme/theme';
import { getSemanticCategoryColor } from '../theme/chartPalette';
import { formatNumberID } from '../utils/indicatorAnalytics';
import { exportRowsToCSV } from '../utils/exporters';

export function ComparisonSummaryTable({
  summaryData = [],
  indicatorConfigs = [],
  title = 'Tabel Ringkasan Perbandingan',
  showTotal = false
}) {
  if (!summaryData.length || !indicatorConfigs.length) return null;

  const handleExport = () => {
    const columns = [
      { key: 'rank', label: 'No', accessor: (_, idx) => idx + 1 },
      { key: 'desaKecamatan', label: 'Desa (Kecamatan)', dataKey: 'desaKecamatan' },
      ...indicatorConfigs.map((ind) => ({
        key: ind.key,
        label: ind.label,
        dataKey: ind.key
      }))
    ];
    if (showTotal) {
      columns.push({ key: 'total', label: 'Total', dataKey: 'total' });
    }
    const rowsWithRank = summaryData.map((r, i) => ({ ...r, rank: i + 1 }));
    exportRowsToCSV(
      rowsWithRank,
      columns.map((c) => (c.key === 'rank' ? { key: 'rank', label: 'No', dataKey: 'rank' } : c)),
      'perbandingan-antar-desa'
    );
  };

  return (
    <Paper sx={{ overflow: 'hidden' }}>
      <Box
        sx={{
          px: 2.5,
          py: 1.75,
          borderBottom: `1px solid ${BRAND_TOKENS.border}`,
          bgcolor: BRAND_TOKENS.canvas,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 1.5
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
            {title}
          </Typography>
          {showTotal && (
            <Chip
              label="Diurutkan berdasarkan total"
              size="small"
              sx={{ bgcolor: BRAND_TOKENS.primarySoft, color: BRAND_TOKENS.primary, fontWeight: 600 }}
            />
          )}
        </Box>
        <Button
          size="small"
          variant="outlined"
          startIcon={<FileDownloadRounded />}
          onClick={handleExport}
          sx={{ bgcolor: BRAND_TOKENS.surface }}
        >
          Unduh CSV
        </Button>
      </Box>

      <TableContainer
        tabIndex={0}
        role="region"
        aria-label={title}
        sx={{ maxHeight: 420 }}
        className="custom-scroll"
      >
        <Table stickyHeader size="small">
          <TableHead>
            <TableRow>
              <TableCell sx={{ width: 64 }}>#</TableCell>
              <TableCell sx={{ minWidth: 200 }}>Desa (Kecamatan)</TableCell>
              {indicatorConfigs.map((ind) => (
                <TableCell
                  key={ind.key}
                  align={ind.type === 'quantitative' ? 'right' : 'left'}
                  sx={{ minWidth: 140 }}
                >
                  {ind.label}
                </TableCell>
              ))}
              {showTotal && (
                <TableCell align="right" sx={{ minWidth: 100, color: BRAND_TOKENS.primary }}>
                  Total
                </TableCell>
              )}
            </TableRow>
          </TableHead>
          <TableBody>
            {summaryData.map((row, idx) => (
              <TableRow key={row.id || row.desa} hover>
                <TableCell className="tabular-nums" sx={{ fontWeight: 700, color: BRAND_TOKENS.textSecondary }}>
                  {idx + 1}
                </TableCell>
                <TableCell sx={{ fontWeight: 600 }}>{row.desaKecamatan}</TableCell>
                {indicatorConfigs.map((ind) => {
                  const val = row[ind.key];
                  if (ind.type === 'quantitative') {
                    return (
                      <TableCell key={ind.key} align="right" className="tabular-nums">
                        {formatNumberID(val)}
                      </TableCell>
                    );
                  }
                  const color = getSemanticCategoryColor(val, { polarity: ind.polarity || 'positive' });
                  return (
                    <TableCell key={ind.key}>
                      <Chip
                        size="small"
                        label={val || '-'}
                        sx={{
                          bgcolor: `${color}16`,
                          color,
                          fontWeight: 600,
                          fontSize: '0.75rem'
                        }}
                      />
                    </TableCell>
                  );
                })}
                {showTotal && (
                  <TableCell
                    align="right"
                    className="tabular-nums"
                    sx={{ fontWeight: 800, color: BRAND_TOKENS.primary, bgcolor: BRAND_TOKENS.primarySoft }}
                  >
                    {formatNumberID(row.total)}
                  </TableCell>
                )}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Paper>
  );
}

export default ComparisonSummaryTable;

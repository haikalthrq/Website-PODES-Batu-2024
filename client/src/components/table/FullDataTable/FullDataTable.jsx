import React, { useState, useMemo, useCallback } from 'react';
import {
  Box,
  Paper,
  Typography,
  Button,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  TableContainer,
  TextField,
  InputAdornment,
  Chip,
  Stack
} from '@mui/material';
import {
  FileDownloadRounded,
  KeyboardArrowUpRounded,
  KeyboardArrowDownRounded,
  UnfoldMoreRounded,
  SearchRounded,
  TableChartRounded
} from '@mui/icons-material';
import { FIELDS, findIndicator, getTableColumnsForCategory } from '../../../config/catalog';
import { multiSort, updateSortState } from '../../../utils/tableUtils';
import { exportRowsToCSV } from '../../../utils/exporters';
import { formatNumberID } from '../../../utils/indicatorAnalytics';
import { getSemanticCategoryColor } from '../../../theme/chartPalette';
import { BRAND_TOKENS } from '../../../theme/theme';

export default function FullDataTable({ categoryKey, rows = [] }) {
  const [sortState, setSortState] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');

  const columns = useMemo(() => getTableColumnsForCategory(categoryKey), [categoryKey]);

  const searchedRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((row) =>
      `${row[FIELDS.village] || ''} ${row[FIELDS.district] || ''}`.toLowerCase().includes(q)
    );
  }, [rows, searchQuery]);

  const sortedRows = useMemo(
    () => multiSort(searchedRows, sortState, columns),
    [searchedRows, sortState, columns]
  );

  const handleSortClick = useCallback((columnKey) => {
    setSortState((prev) => updateSortState(prev, columnKey, []));
  }, []);

  const handleExport = useCallback(() => {
    exportRowsToCSV(sortedRows, columns, `podes-tabel-${categoryKey}`);
  }, [sortedRows, columns, categoryKey]);

  const getSortDirection = (columnKey) =>
    sortState.find((s) => s.key === columnKey)?.direction || null;

  const getAriaSort = (columnKey) => {
    const dir = getSortDirection(columnKey);
    if (dir === 'asc') return 'ascending';
    if (dir === 'desc') return 'descending';
    return 'none';
  };

  const renderSortIcon = (columnKey) => {
    const dir = getSortDirection(columnKey);
    if (dir === 'asc') return <KeyboardArrowUpRounded sx={{ fontSize: 16, color: 'primary.main' }} />;
    if (dir === 'desc') return <KeyboardArrowDownRounded sx={{ fontSize: 16, color: 'primary.main' }} />;
    return <UnfoldMoreRounded sx={{ fontSize: 16, color: 'text.disabled' }} />;
  };

  return (
    <Paper sx={{ width: '100%', overflow: 'hidden' }}>
      {/* Table Header & Controls */}
      <Box
        sx={{
          px: { xs: 2, sm: 3 },
          py: 2,
          borderBottom: `1px solid ${BRAND_TOKENS.border}`,
          bgcolor: BRAND_TOKENS.canvas,
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          justifyContent: 'space-between',
          alignItems: { xs: 'stretch', sm: 'center' },
          gap: 1.5
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <TableChartRounded sx={{ color: BRAND_TOKENS.primary, fontSize: 22 }} />
          <Box>
            <Typography id="full-data-table-title" variant="h5" sx={{ fontWeight: 700, lineHeight: 1.25 }}>
              Tabel Data Lengkap ({sortedRows.length} desa)
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Kategori {categoryKey} · Klik header kolom untuk mengurutkan
            </Typography>
          </Box>
        </Box>

        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.25} alignItems={{ xs: 'stretch', sm: 'center' }}>
          <TextField
            size="small"
            placeholder="Cari desa atau kecamatan..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            sx={{ minWidth: { sm: 220 } }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchRounded fontSize="small" sx={{ color: 'text.secondary' }} />
                </InputAdornment>
              )
            }}
          />
          <Button
            variant="contained"
            color="secondary"
            size="small"
            startIcon={<FileDownloadRounded />}
            onClick={handleExport}
            disabled={sortedRows.length === 0}
            sx={{ whiteSpace: 'nowrap', px: 2, py: 0.95 }}
          >
            Unduh CSV
          </Button>
        </Stack>
      </Box>

      {/* Keyboard-scrollable table region with sticky header & sticky village column */}
      <TableContainer
        tabIndex={0}
        role="region"
        aria-labelledby="full-data-table-title"
        sx={{ maxHeight: 540, overflow: 'auto' }}
        className="custom-scroll"
      >
        <Table stickyHeader size="small" sx={{ borderCollapse: 'separate', borderSpacing: 0 }}>
          <TableHead>
            <TableRow>
              {columns.map((col) => (
                <TableCell
                  key={col.key}
                  align={col.type === 'number' ? 'right' : 'left'}
                  aria-sort={getAriaSort(col.key)}
                  onClick={() => handleSortClick(col.key)}
                  sx={{
                    minWidth: col.minWidth || 120,
                    cursor: 'pointer',
                    userSelect: 'none',
                    whiteSpace: 'nowrap',
                    borderBottom: `1px solid ${BRAND_TOKENS.border}`,
                    ...(col.sticky && {
                      position: 'sticky',
                      left: 0,
                      zIndex: 4,
                      bgcolor: BRAND_TOKENS.subtle,
                      boxShadow: '2px 0 4px rgba(15, 76, 129, 0.05)'
                    }),
                    '&:hover': { bgcolor: '#e2e8f0' }
                  }}
                >
                  <Box
                    sx={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 0.5,
                      justifyContent: col.type === 'number' ? 'flex-end' : 'flex-start'
                    }}
                  >
                    <span>{col.label}</span>
                    {renderSortIcon(col.key)}
                  </Box>
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {sortedRows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={columns.length} align="center" sx={{ py: 5, color: 'text.secondary' }}>
                  Tidak ada data desa yang cocok dengan pencarian &ldquo;{searchQuery}&rdquo;.
                </TableCell>
              </TableRow>
            ) : (
              sortedRows.map((row, idx) => (
                <TableRow
                  key={row[FIELDS.id] ?? idx}
                  hover
                  sx={{
                    '&:nth-of-type(even)': { bgcolor: '#fafbfd' }
                  }}
                >
                  {columns.map((col) => {
                    const rawVal = row[col.dataKey];
                    const isSticky = Boolean(col.sticky);
                    const cellSx = {
                      py: 1.15,
                      borderBottom: `1px solid ${BRAND_TOKENS.border}`,
                      ...(isSticky && {
                        position: 'sticky',
                        left: 0,
                        zIndex: 1,
                        bgcolor: idx % 2 === 1 ? '#fafbfd' : BRAND_TOKENS.surface,
                        fontWeight: 600,
                        boxShadow: '2px 0 4px rgba(15, 76, 129, 0.04)'
                      })
                    };

                    if (col.type === 'number') {
                      return (
                        <TableCell key={col.key} align="right" className="tabular-nums" sx={cellSx}>
                          {formatNumberID(rawVal)}
                        </TableCell>
                      );
                    }

                    // Render qualitative indicator columns with subtle semantic chips
                    if (col.key !== FIELDS.village && col.key !== FIELDS.district) {
                      const indMeta = findIndicator(col.dataKey, categoryKey);
                      const color = getSemanticCategoryColor(rawVal, {
                        polarity: indMeta?.polarity || 'positive'
                      });
                      return (
                        <TableCell key={col.key} sx={cellSx}>
                          <Chip
                            size="small"
                            label={rawVal ?? '-'}
                            sx={{
                              bgcolor: `${color}15`,
                              color,
                              fontWeight: 600,
                              fontSize: '0.72rem'
                            }}
                          />
                        </TableCell>
                      );
                    }

                    return (
                      <TableCell key={col.key} sx={cellSx}>
                        {rawVal ?? '-'}
                      </TableCell>
                    );
                  })}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Box
        sx={{
          px: { xs: 2, sm: 3 },
          py: 1.25,
          borderTop: `1px solid ${BRAND_TOKENS.border}`,
          bgcolor: BRAND_TOKENS.canvas,
          display: 'flex',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 1
        }}
      >
        <Typography variant="caption" color="text.secondary" className="tabular-nums">
          Menampilkan {sortedRows.length} dari {rows.length} desa/kelurahan
        </Typography>
        <Typography variant="caption" color="text.secondary">
          Gunakan scroll horizontal atau tombol panah untuk melihat seluruh kolom
        </Typography>
      </Box>
    </Paper>
  );
}

import React from 'react';
import {
  Box,
  Drawer,
  Typography,
  FormControl,
  Select,
  MenuItem,
  Button,
  Stack,
  IconButton,
  Divider
} from '@mui/material';
import {
  InsightsRounded,
  MapRounded,
  TuneRounded,
  RestartAltRounded,
  CloseRounded
} from '@mui/icons-material';
import { INDICATOR_ALL, VIEW_MODES } from '../constants';
import { BRAND_TOKENS } from '../theme/theme';

const SIDEBAR_WIDTH = 292;

export default function FilterSidebar({
  open,
  onClose,
  mobile,
  filters,
  onChange,
  onReset,
  categories = [],
  indicatorOptions = [],
  kecamatanList = [],
  desaList = [],
  viewMode,
  onViewModeChange
}) {
  const sidebarContent = (
    <Stack spacing={2.5} sx={{ p: 2.5 }}>
      {/* View Mode Switcher */}
      <Box>
        <Typography variant="caption" sx={{ fontWeight: 700, color: BRAND_TOKENS.textSecondary, letterSpacing: '0.04em', display: 'block', mb: 1 }}>
          MODE TAMPILAN
        </Typography>
        <Stack direction="row" spacing={1}>
          <Button
            fullWidth
            size="small"
            variant={viewMode === VIEW_MODES.ANALISIS ? 'contained' : 'outlined'}
            startIcon={<InsightsRounded fontSize="small" />}
            onClick={() => onViewModeChange?.(VIEW_MODES.ANALISIS)}
            sx={{
              py: 1,
              ...(viewMode !== VIEW_MODES.ANALISIS && {
                borderColor: BRAND_TOKENS.border,
                color: BRAND_TOKENS.textSecondary,
                bgcolor: BRAND_TOKENS.surface
              })
            }}
          >
            Analisis
          </Button>
          <Button
            fullWidth
            size="small"
            variant={viewMode === VIEW_MODES.PETA ? 'contained' : 'outlined'}
            color="secondary"
            startIcon={<MapRounded fontSize="small" />}
            onClick={() => onViewModeChange?.(VIEW_MODES.PETA)}
            sx={{
              py: 1,
              ...(viewMode !== VIEW_MODES.PETA && {
                borderColor: BRAND_TOKENS.border,
                color: BRAND_TOKENS.textSecondary,
                bgcolor: BRAND_TOKENS.surface
              })
            }}
          >
            Peta
          </Button>
        </Stack>
      </Box>

      {viewMode === VIEW_MODES.ANALISIS && (
        <>
          <Divider />

          {/* Category */}
          <Box>
            <Typography component="label" htmlFor="filter-category" variant="caption" sx={{ fontWeight: 700, color: BRAND_TOKENS.textPrimary, display: 'block', mb: 0.75 }}>
              Kategori Utama
            </Typography>
            <FormControl fullWidth size="small">
              <Select
                id="filter-category"
                value={filters.category}
                onChange={(e) => onChange('category', e.target.value)}
              >
                {categories.map((cat) => (
                  <MenuItem key={cat} value={cat}>
                    {cat}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>

          {/* Indicator */}
          <Box>
            <Typography component="label" htmlFor="filter-indicator" variant="caption" sx={{ fontWeight: 700, color: BRAND_TOKENS.textPrimary, display: 'block', mb: 0.75 }}>
              Indikator Spesifik
            </Typography>
            <FormControl fullWidth size="small">
              <Select
                id="filter-indicator"
                value={filters.indicator}
                onChange={(e) => onChange('indicator', e.target.value)}
              >
                <MenuItem value={INDICATOR_ALL}>
                  <em>Semua Indikator ({indicatorOptions.length})</em>
                </MenuItem>
                {indicatorOptions.map((ind) => (
                  <MenuItem key={ind.key} value={ind.key}>
                    {ind.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>

          {/* Kecamatan */}
          <Box>
            <Typography component="label" htmlFor="filter-kecamatan" variant="caption" sx={{ fontWeight: 700, color: BRAND_TOKENS.textPrimary, display: 'block', mb: 0.75 }}>
              Kecamatan
            </Typography>
            <FormControl fullWidth size="small">
              <Select
                id="filter-kecamatan"
                value={filters.kecamatan}
                onChange={(e) => onChange('kecamatan', e.target.value)}
                displayEmpty
                renderValue={(selected) => (selected ? selected : <Box component="span" sx={{ color: 'text.secondary' }}>Semua Kecamatan</Box>)}
              >
                <MenuItem value="">
                  <em>Semua Kecamatan</em>
                </MenuItem>
                {kecamatanList.map((kec) => (
                  <MenuItem key={kec} value={kec}>
                    {kec}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>

          {/* Desa */}
          <Box>
            <Typography component="label" htmlFor="filter-desa" variant="caption" sx={{ fontWeight: 700, color: BRAND_TOKENS.textPrimary, display: 'block', mb: 0.75 }}>
              Desa / Kelurahan
            </Typography>
            <FormControl fullWidth size="small">
              <Select
                id="filter-desa"
                value={filters.desa}
                onChange={(e) => onChange('desa', e.target.value)}
                displayEmpty
                renderValue={(selected) => (selected ? selected : <Box component="span" sx={{ color: 'text.secondary' }}>Semua Desa/Kelurahan</Box>)}
              >
                <MenuItem value="">
                  <em>Semua Desa/Kelurahan</em>
                </MenuItem>
                {desaList.map((desa) => (
                  <MenuItem key={desa} value={desa}>
                    {desa}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>
        </>
      )}

      <Divider />

      <Button
        fullWidth
        variant="outlined"
        size="small"
        startIcon={<RestartAltRounded />}
        onClick={() => {
          if (viewMode === VIEW_MODES.PETA) {
            onViewModeChange?.(VIEW_MODES.ANALISIS);
          }
          onReset?.();
          if (mobile) onClose?.();
        }}
        sx={{
          borderColor: BRAND_TOKENS.border,
          color: BRAND_TOKENS.textSecondary,
          bgcolor: BRAND_TOKENS.surface
        }}
      >
        Reset Semua Filter
      </Button>
    </Stack>
  );

  if (mobile) {
    return (
      <Drawer
        anchor="bottom"
        open={open}
        onClose={onClose}
        ModalProps={{ keepMounted: true }}
        PaperProps={{
          sx: {
            borderTopLeftRadius: 20,
            borderTopRightRadius: 20,
            maxHeight: '82dvh',
            bgcolor: BRAND_TOKENS.canvas
          }
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            px: 2.5,
            py: 2,
            borderBottom: `1px solid ${BRAND_TOKENS.border}`,
            bgcolor: BRAND_TOKENS.surface
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <TuneRounded sx={{ color: BRAND_TOKENS.primary, fontSize: 20 }} />
            <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
              Filter & Mode Analisis
            </Typography>
          </Box>
          <IconButton size="small" aria-label="Tutup panel filter" onClick={onClose}>
            <CloseRounded />
          </IconButton>
        </Box>
        <Box sx={{ overflowY: 'auto' }} className="custom-scroll">
          {sidebarContent}
        </Box>
      </Drawer>
    );
  }

  return (
    <Box
      component="aside"
      aria-label="Panel filter analisis"
      sx={{
        width: SIDEBAR_WIDTH,
        flexShrink: 0,
        display: { xs: 'none', md: 'block' }
      }}
    >
      <Box
        sx={{
          position: 'sticky',
          top: 84,
          borderRadius: 3,
          border: `1px solid ${BRAND_TOKENS.border}`,
          bgcolor: BRAND_TOKENS.surface,
          boxShadow: '0 2px 10px rgba(15, 76, 129, 0.05)',
          overflow: 'hidden'
        }}
      >
        <Box
          sx={{
            px: 2.5,
            py: 1.75,
            borderBottom: `1px solid ${BRAND_TOKENS.border}`,
            bgcolor: BRAND_TOKENS.canvas,
            display: 'flex',
            alignItems: 'center',
            gap: 1
          }}
        >
          <TuneRounded sx={{ color: BRAND_TOKENS.primary, fontSize: 20 }} />
          <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
            Filter & Mode Tampilan
          </Typography>
        </Box>
        {sidebarContent}
      </Box>
    </Box>
  );
}

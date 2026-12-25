import React, { useState, useMemo, useCallback } from 'react';
import {
  Box,
  Typography,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  OutlinedInput,
  TextField,
  Alert,
  Grid,
  InputAdornment,
  Checkbox,
  ListItemText,
  Divider
} from '@mui/material';
import {
  SearchRounded,
  LocationOnRounded,
  AnalyticsRounded,
  CloseRounded
} from '@mui/icons-material';
import { FIELDS, getIndicatorsForCategory } from '../config/catalog';
import { COMPARISON_LIMITS } from '../constants';
import { BRAND_TOKENS } from '../theme/theme';

export default function VillageIndicatorSelectors({
  villages = [],
  selectedVillages = [],
  selectedIndicators = [],
  currentCategory,
  onVillagesChange,
  onIndicatorsChange,
  maxVillages = COMPARISON_LIMITS.MAX_VILLAGES,
  maxIndicators = COMPARISON_LIMITS.MAX_INDICATORS
}) {
  const [villageSearch, setVillageSearch] = useState('');
  const [indicatorSearch, setIndicatorSearch] = useState('');

  const idField = FIELDS.id;
  const villageField = FIELDS.village;
  const districtField = FIELDS.district;

  const availableIndicators = useMemo(
    () => getIndicatorsForCategory(currentCategory, { scope: 'comparison' }),
    [currentCategory]
  );

  const selectedVillageIds = useMemo(
    () => new Set(selectedVillages.map((v) => v[idField])),
    [selectedVillages, idField]
  );

  const filteredVillages = useMemo(() => {
    const query = villageSearch.trim().toLowerCase();
    const list = query
      ? villages.filter((v) =>
          `${v[villageField]} ${v[districtField]}`.toLowerCase().includes(query)
        )
      : [...villages];

    list.sort((a, b) => {
      const aSel = selectedVillageIds.has(a[idField]);
      const bSel = selectedVillageIds.has(b[idField]);
      if (aSel !== bSel) return aSel ? -1 : 1;
      return (
        String(a[districtField]).localeCompare(String(b[districtField]), 'id') ||
        String(a[villageField]).localeCompare(String(b[villageField]), 'id')
      );
    });
    return list;
  }, [villages, villageSearch, selectedVillageIds, idField, villageField, districtField]);

  const filteredIndicators = useMemo(() => {
    const query = indicatorSearch.trim().toLowerCase();
    if (!query) return availableIndicators;
    return availableIndicators.filter((ind) => ind.label.toLowerCase().includes(query));
  }, [availableIndicators, indicatorSearch]);

  const toggleVillage = useCallback(
    (village) => {
      const exists = selectedVillageIds.has(village[idField]);
      if (exists) {
        onVillagesChange(selectedVillages.filter((v) => v[idField] !== village[idField]));
      } else if (selectedVillages.length < maxVillages) {
        onVillagesChange([...selectedVillages, village]);
      }
    },
    [selectedVillageIds, selectedVillages, onVillagesChange, maxVillages, idField]
  );

  const toggleIndicator = useCallback(
    (indicatorKey) => {
      if (selectedIndicators.includes(indicatorKey)) {
        onIndicatorsChange(selectedIndicators.filter((k) => k !== indicatorKey));
      } else if (selectedIndicators.length < maxIndicators) {
        onIndicatorsChange([...selectedIndicators, indicatorKey]);
      }
    },
    [selectedIndicators, onIndicatorsChange, maxIndicators]
  );

  const getVillageLabel = (v) => `${v[villageField]} (${v[districtField]})`;
  const getIndicatorLabel = (key) =>
    availableIndicators.find((ind) => ind.key === key)?.label || key;

  return (
    <Box sx={{ mb: 3 }}>
      <Grid container spacing={2.5}>
        {/* Village multi-select */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Typography
            variant="subtitle2"
            sx={{ fontWeight: 700, mb: 1, display: 'flex', alignItems: 'center', gap: 0.75 }}
          >
            <LocationOnRounded sx={{ fontSize: 18, color: BRAND_TOKENS.primary }} />
            Pilih Desa / Kelurahan (maks. {maxVillages})
          </Typography>
          <FormControl fullWidth size="small">
            <InputLabel id="cmp-village-label">Pilih desa untuk dibandingkan</InputLabel>
            <Select
              labelId="cmp-village-label"
              multiple
              value={selectedVillages}
              onChange={() => {}}
              input={<OutlinedInput label="Pilih desa untuk dibandingkan" />}
              renderValue={(selected) => (
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                  {selected.map((v) => (
                    <Chip
                      key={v[idField]}
                      size="small"
                      label={getVillageLabel(v)}
                      color="primary"
                      variant="outlined"
                      deleteIcon={<CloseRounded sx={{ fontSize: 15 }} />}
                      onDelete={(e) => {
                        e.stopPropagation();
                        onVillagesChange(selectedVillages.filter((x) => x[idField] !== v[idField]));
                      }}
                      onMouseDown={(e) => e.stopPropagation()}
                    />
                  ))}
                </Box>
              )}
              MenuProps={{ PaperProps: { sx: { maxHeight: 340 } } }}
            >
              <Box sx={{ p: 1.25, position: 'sticky', top: 0, bgcolor: 'background.paper', zIndex: 2 }}>
                <TextField
                  size="small"
                  fullWidth
                  placeholder="Cari desa atau kecamatan..."
                  value={villageSearch}
                  onChange={(e) => setVillageSearch(e.target.value)}
                  onKeyDown={(e) => e.stopPropagation()}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchRounded fontSize="small" />
                      </InputAdornment>
                    )
                  }}
                />
              </Box>
              <Divider />
              {filteredVillages.map((village) => {
                const isSelected = selectedVillageIds.has(village[idField]);
                const isDisabled = !isSelected && selectedVillages.length >= maxVillages;
                return (
                  <MenuItem
                    key={village[idField]}
                    disabled={isDisabled}
                    onClick={() => !isDisabled && toggleVillage(village)}
                  >
                    <Checkbox size="small" checked={isSelected} disabled={isDisabled} />
                    <ListItemText
                      primary={village[villageField]}
                      secondary={`Kec. ${village[districtField]}`}
                    />
                  </MenuItem>
                );
              })}
            </Select>
          </FormControl>
          {selectedVillages.length >= maxVillages && (
            <Typography variant="caption" color="error" sx={{ mt: 0.5, display: 'block' }} aria-live="polite">
              Batas maksimal {maxVillages} desa tercapai.
            </Typography>
          )}
        </Grid>

        {/* Indicator multi-select */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Typography
            variant="subtitle2"
            sx={{ fontWeight: 700, mb: 1, display: 'flex', alignItems: 'center', gap: 0.75 }}
          >
            <AnalyticsRounded sx={{ fontSize: 18, color: BRAND_TOKENS.secondary }} />
            Pilih Indikator (min. 2, maks. {maxIndicators})
          </Typography>
          <FormControl fullWidth size="small">
            <InputLabel id="cmp-indicator-label">Pilih indikator untuk dibandingkan</InputLabel>
            <Select
              labelId="cmp-indicator-label"
              multiple
              value={selectedIndicators}
              onChange={() => {}}
              input={<OutlinedInput label="Pilih indikator untuk dibandingkan" />}
              renderValue={(selected) => (
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                  {selected.map((key) => (
                    <Chip
                      key={key}
                      size="small"
                      label={getIndicatorLabel(key)}
                      color="secondary"
                      variant="outlined"
                      deleteIcon={<CloseRounded sx={{ fontSize: 15 }} />}
                      onDelete={(e) => {
                        e.stopPropagation();
                        onIndicatorsChange(selectedIndicators.filter((k) => k !== key));
                      }}
                      onMouseDown={(e) => e.stopPropagation()}
                    />
                  ))}
                </Box>
              )}
              MenuProps={{ PaperProps: { sx: { maxHeight: 340 } } }}
            >
              <Box sx={{ p: 1.25, position: 'sticky', top: 0, bgcolor: 'background.paper', zIndex: 2 }}>
                <TextField
                  size="small"
                  fullWidth
                  placeholder="Cari indikator..."
                  value={indicatorSearch}
                  onChange={(e) => setIndicatorSearch(e.target.value)}
                  onKeyDown={(e) => e.stopPropagation()}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchRounded fontSize="small" />
                      </InputAdornment>
                    )
                  }}
                />
              </Box>
              <Divider />
              {filteredIndicators.map((ind) => {
                const isSelected = selectedIndicators.includes(ind.key);
                const isDisabled = !isSelected && selectedIndicators.length >= maxIndicators;
                return (
                  <MenuItem
                    key={ind.key}
                    disabled={isDisabled}
                    onClick={() => !isDisabled && toggleIndicator(ind.key)}
                  >
                    <Checkbox size="small" checked={isSelected} disabled={isDisabled} />
                    <ListItemText
                      primary={ind.label}
                      secondary={ind.type === 'quantitative' ? 'Kuantitatif' : 'Kualitatif'}
                    />
                  </MenuItem>
                );
              })}
            </Select>
          </FormControl>
          {selectedIndicators.length >= maxIndicators && (
            <Typography variant="caption" color="error" sx={{ mt: 0.5, display: 'block' }} aria-live="polite">
              Batas maksimal {maxIndicators} indikator tercapai.
            </Typography>
          )}
        </Grid>
      </Grid>

      {selectedVillages.length === 0 && (
        <Alert severity="info" sx={{ mt: 2 }}>
          Pilih minimal 1 desa dan 2 indikator untuk membandingkan kinerja antar wilayah.
        </Alert>
      )}
      {selectedVillages.length > 0 && selectedIndicators.length < 2 && (
        <Alert severity="warning" sx={{ mt: 2 }}>
          Tambahkan minimal {2 - selectedIndicators.length} indikator lagi agar perbandingan dapat ditampilkan.
        </Alert>
      )}
    </Box>
  );
}

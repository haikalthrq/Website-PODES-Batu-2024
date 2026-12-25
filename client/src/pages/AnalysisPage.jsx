import React, { useState, useEffect, useMemo, useCallback, Suspense, lazy } from 'react';
import {
  Box,
  Container,
  Typography,
  Button,
  Alert,
  Stack,
  Chip,
  Paper,
  Skeleton,
  useTheme,
  useMediaQuery
} from '@mui/material';
import {
  FilterListRounded,
  RefreshRounded,
  AssessmentRounded,
  CloseRounded
} from '@mui/icons-material';
import FilterSidebar from '../components/FilterSidebar';
import KPICards from '../components/KPICards';
import { Accordion, AccordionItem } from '../components/accordion';
import UnifiedIndicatorView from '../components/charts/UnifiedIndicatorView';
import ComparisonView from '../components/ComparisonView';
import FullDataTable from '../components/table/FullDataTable';
import { DashboardSkeleton } from '../components/LoadingSkeletons';
import CategoryIcon from '../components/CategoryIcon';
import { podesService } from '../services/api';
import {
  FIELDS,
  REGION,
  findIndicator,
  getCategoryByKey,
  getCategoryKeys,
  getIndicatorsForCategory
} from '../config/catalog';
import { INDICATOR_ALL, PAGES, VIEW_MODES } from '../constants';
import { BRAND_TOKENS } from '../theme/theme';
import {
  computeQualitativeStats,
  computeQuantitativeStats,
  formatNumberID,
  formatPercentID
} from '../utils/indicatorAnalytics';

const GeospatialMap = lazy(() => import('../components/GeospatialMap'));

function getIndicatorPreviewMetric(indicator, rows) {
  if (!rows.length) return null;
  if (indicator.type === 'quantitative') {
    const s = computeQuantitativeStats(rows, indicator);
    if (indicator.aggregation === 'average') {
      if (s.validCount === 0) return 'Tidak tersedia (Kelurahan)';
      return `Rata-rata ${formatNumberID(s.average, indicator.decimals ?? 2)} (${s.validCount}/${s.count} desa)`;
    }
    return `Total ${formatNumberID(s.total)} ${indicator.unit || ''}`.trim();
  }
  const s = computeQualitativeStats(rows, indicator);
  return `${s.dominantLabel} (${formatPercentID(s.percentDominant, 0)})`;
}

export default function AnalysisPage({
  initialMode = VIEW_MODES.ANALISIS,
  initialFilters,
  onNavigate
}) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const categoryKeys = useMemo(() => getCategoryKeys(), []);
  const defaultCategory = categoryKeys[0];

  const [villages, setVillages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const [viewMode, setViewMode] = useState(initialMode);
  const [filters, setFilters] = useState(() => ({
    category: initialFilters?.category || defaultCategory,
    indicator: initialFilters?.indicator || INDICATOR_ALL,
    kecamatan: initialFilters?.kecamatan || '',
    desa: initialFilters?.desa || ''
  }));

  // Sync if parent route changes (e.g. header nav tab click or browser back/forward)
  useEffect(() => {
    setViewMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    if (!initialFilters) return;
    setFilters((prev) => ({
      category: initialFilters.category || prev.category || defaultCategory,
      indicator: initialFilters.indicator || INDICATOR_ALL,
      kecamatan: initialFilters.kecamatan ?? '',
      desa: initialFilters.desa ?? ''
    }));
  }, [initialFilters, defaultCategory]);

  const fetchData = useCallback(async (force = false) => {
    try {
      setLoading(true);
      setError('');
      const rows = await podesService.getAllVillages({}, { force });
      setVillages(Array.isArray(rows) ? rows : []);
    } catch {
      setError('Gagal memuat data PODES dari server API. Pastikan server aktif lalu klik Muat Ulang.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData(false);
  }, [fetchData]);

  // Dynamic kecamatan & desa lists from actual dataset
  const kecamatanList = useMemo(
    () =>
      [...new Set(villages.map((row) => row[FIELDS.district]).filter(Boolean))].sort((a, b) =>
        a.localeCompare(b, 'id')
      ),
    [villages]
  );

  const desaList = useMemo(() => {
    const subset = filters.kecamatan
      ? villages.filter((row) => row[FIELDS.district] === filters.kecamatan)
      : villages;
    return [...new Set(subset.map((row) => row[FIELDS.village]).filter(Boolean))].sort((a, b) =>
      a.localeCompare(b, 'id')
    );
  }, [villages, filters.kecamatan]);

  // Apply geographic filters uniformly across ALL visualizations (fixes old metadata.villages bug!)
  const filteredData = useMemo(() => {
    return villages.filter((row) => {
      if (filters.kecamatan && row[FIELDS.district] !== filters.kecamatan) return false;
      if (filters.desa && row[FIELDS.village] !== filters.desa) return false;
      return true;
    });
  }, [villages, filters.kecamatan, filters.desa]);

  const activeCategoryObj = useMemo(
    () => getCategoryByKey(filters.category) || getCategoryByKey(defaultCategory),
    [filters.category, defaultCategory]
  );

  const indicatorOptions = useMemo(
    () => getIndicatorsForCategory(activeCategoryObj?.key, { scope: 'analysis' }),
    [activeCategoryObj]
  );

  const selectedIndicatorObj = useMemo(() => {
    if (filters.indicator === INDICATOR_ALL) return null;
    return findIndicator(filters.indicator, activeCategoryObj?.key);
  }, [filters.indicator, activeCategoryObj]);

  const handleViewModeChange = useCallback(
    (nextMode) => {
      setViewMode(nextMode);
      onNavigate?.({ page: PAGES.ANALYSIS, mode: nextMode, ...filters });
    },
    [onNavigate, filters]
  );

  const handleFilterChange = useCallback(
    (key, value) => {
      const next = { ...filters, [key]: value };
      if (key === 'category') next.indicator = INDICATOR_ALL;
      if (key === 'kecamatan') next.desa = '';
      setFilters(next);
      onNavigate?.({ page: PAGES.ANALYSIS, mode: viewMode, ...next });
    },
    [filters, onNavigate, viewMode]
  );

  const handleResetFilters = useCallback(() => {
    const resetState = {
      category: defaultCategory,
      indicator: INDICATOR_ALL,
      kecamatan: '',
      desa: ''
    };
    setFilters(resetState);
    onNavigate?.({ page: PAGES.ANALYSIS, mode: VIEW_MODES.ANALISIS, ...resetState });
  }, [defaultCategory, onNavigate]);

  // Summary KPIs for header strip
  const kpiSummary = useMemo(() => {
    const districtsCount = new Set(filteredData.map((r) => r[FIELDS.district])).size;
    return {
      totalVillages: filteredData.length,
      totalDistricts: districtsCount,
      categoryShortLabel: activeCategoryObj?.shortLabel || '-',
      categoryKey: activeCategoryObj?.key || '-',
      indicatorsCount: indicatorOptions.length,
      scopeLabel: filters.desa
        ? `Desa ${filters.desa}`
        : filters.kecamatan
          ? `Kec. ${filters.kecamatan}`
          : `Seluruh ${REGION.name}`,
      indicatorModeLabel: selectedIndicatorObj
        ? `Fokus: ${selectedIndicatorObj.label}`
        : 'Semua indikator kategori'
    };
  }, [filteredData, activeCategoryObj, indicatorOptions, filters, selectedIndicatorObj]);

  const activeChips = useMemo(() => {
    const chips = [];
    if (filters.indicator !== INDICATOR_ALL && selectedIndicatorObj) {
      chips.push({
        key: 'indicator',
        label: `Indikator: ${selectedIndicatorObj.label}`,
        onDelete: () => handleFilterChange('indicator', INDICATOR_ALL)
      });
    }
    if (filters.kecamatan) {
      chips.push({
        key: 'kecamatan',
        label: `Kecamatan: ${filters.kecamatan}`,
        onDelete: () => handleFilterChange('kecamatan', '')
      });
    }
    if (filters.desa) {
      chips.push({
        key: 'desa',
        label: `Desa: ${filters.desa}`,
        onDelete: () => handleFilterChange('desa', '')
      });
    }
    return chips;
  }, [filters, selectedIndicatorObj, handleFilterChange]);

  const dynamicTitle = useMemo(() => {
    if (viewMode === VIEW_MODES.PETA) {
      return `Peta Geospasial ${REGION.name}`;
    }
    if (selectedIndicatorObj) {
      return `${selectedIndicatorObj.label} — ${activeCategoryObj?.shortLabel}`;
    }
    return `Analisis ${activeCategoryObj?.key || ''}`;
  }, [viewMode, selectedIndicatorObj, activeCategoryObj]);

  return (
    <Container maxWidth="xl" sx={{ py: { xs: 3, md: 4 }, maxWidth: '1360px !important' }}>
      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 3 }}>
        {/* Left Filter Rail (Desktop) */}
        <FilterSidebar
          open={false}
          mobile={false}
          filters={filters}
          onChange={handleFilterChange}
          onReset={handleResetFilters}
          categories={categoryKeys}
          indicatorOptions={indicatorOptions}
          kecamatanList={kecamatanList}
          desaList={desaList}
          viewMode={viewMode}
          onViewModeChange={handleViewModeChange}
        />

        {/* Mobile Bottom Filter Drawer */}
        <FilterSidebar
          open={mobileFilterOpen}
          onClose={() => setMobileFilterOpen(false)}
          mobile
          filters={filters}
          onChange={handleFilterChange}
          onReset={handleResetFilters}
          categories={categoryKeys}
          indicatorOptions={indicatorOptions}
          kecamatanList={kecamatanList}
          desaList={desaList}
          viewMode={viewMode}
          onViewModeChange={handleViewModeChange}
        />

        {/* Main Workspace */}
        <Box sx={{ flex: 1, minWidth: 0 }}>
          {/* Page Top Bar */}
          <Paper
            sx={{
              p: { xs: 2, sm: 2.5 },
              mb: 3,
              display: 'flex',
              flexDirection: { xs: 'column', sm: 'row' },
              alignItems: { xs: 'flex-start', sm: 'center' },
              justifyContent: 'space-between',
              gap: 2
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.75, minWidth: 0 }}>
              <Box
                sx={{
                  width: 44,
                  height: 44,
                  borderRadius: 2.5,
                  bgcolor: `${activeCategoryObj?.accent || BRAND_TOKENS.primary}14`,
                  color: activeCategoryObj?.accent || BRAND_TOKENS.primary,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}
              >
                <CategoryIcon name={activeCategoryObj?.iconName} />
              </Box>
              <Box sx={{ minWidth: 0 }}>
                <Typography variant="h3" sx={{ fontWeight: 800, lineHeight: 1.2 }}>
                  {dynamicTitle}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {REGION.subtitle} · {kpiSummary.scopeLabel} ({filteredData.length} desa)
                </Typography>
              </Box>
            </Box>

            <Stack direction="row" spacing={1} sx={{ flexShrink: 0, width: { xs: '100%', sm: 'auto' } }}>
              {isMobile && (
                <Button
                  variant="outlined"
                  size="small"
                  startIcon={<FilterListRounded />}
                  onClick={() => setMobileFilterOpen(true)}
                  sx={{ flex: { xs: 1, sm: 'none' }, whiteSpace: 'nowrap' }}
                >
                  Filter {activeChips.length > 0 ? `(${activeChips.length})` : ''}
                </Button>
              )}
              <Button
                variant="outlined"
                size="small"
                startIcon={<RefreshRounded />}
                onClick={() => fetchData(true)}
                disabled={loading}
                sx={{
                  borderColor: BRAND_TOKENS.border,
                  color: BRAND_TOKENS.textSecondary,
                  whiteSpace: 'nowrap',
                  flexShrink: 0
                }}
              >
                Segarkan
              </Button>
            </Stack>
          </Paper>

          {/* Active Filter Chips */}
          {viewMode === VIEW_MODES.ANALISIS && activeChips.length > 0 && (
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mb: 2.5 }}>
              {activeChips.map((chip) => (
                <Chip
                  key={chip.key}
                  label={chip.label}
                  size="small"
                  color="primary"
                  variant="outlined"
                  deleteIcon={<CloseRounded sx={{ fontSize: 15 }} />}
                  onDelete={chip.onDelete}
                  sx={{ bgcolor: BRAND_TOKENS.surface }}
                />
              ))}
            </Stack>
          )}

          {/* Error Banner */}
          {error && (
            <Alert
              severity="error"
              sx={{ mb: 3 }}
              action={
                <Button color="inherit" size="small" onClick={() => fetchData(true)}>
                  Muat Ulang
                </Button>
              }
            >
              {error}
            </Alert>
          )}

          {/* Main Content */}
          {loading ? (
            <DashboardSkeleton />
          ) : viewMode === VIEW_MODES.PETA ? (
            <Suspense
              fallback={
                <Paper sx={{ p: 3 }}>
                  <Skeleton variant="text" width="35%" height={34} sx={{ mb: 2 }} />
                  <Skeleton variant="rounded" height={520} />
                </Paper>
              }
            >
              <GeospatialMap podesData={villages} />
            </Suspense>
          ) : (
            <Stack spacing={4}>
              {/* KPI Strip */}
              <Box>
                <KPICards summary={kpiSummary} loading={loading} />
              </Box>

              {/* Indicator Analysis Section — Generalized for ALL categories */}
              <Box component="section">
                {filters.indicator === INDICATOR_ALL ? (
                  <>
                    <Box sx={{ mb: 2 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <AssessmentRounded sx={{ color: BRAND_TOKENS.primary, fontSize: 22 }} />
                        <Typography variant="h4" sx={{ fontWeight: 700 }}>
                          Ringkasan Seluruh Indikator
                        </Typography>
                      </Box>
                      <Typography variant="body2" color="text.secondary">
                        Klik indikator untuk membuka grafik distribusi, peringkat, dan statistik rinci.
                      </Typography>
                    </Box>

                    <Accordion
                      key={activeCategoryObj?.id}
                      type="multiple"
                      defaultOpenKeys={indicatorOptions[0] ? [indicatorOptions[0].key] : []}
                      persistKey={`podes-${activeCategoryObj?.id}`}
                      allowToggleAll
                      allKeys={indicatorOptions.map((ind) => ind.key)}
                    >
                      {indicatorOptions.map((indicator) => (
                        <AccordionItem
                          key={indicator.key}
                          id={indicator.key}
                          title={indicator.label}
                          typeLabel={indicator.type === 'quantitative' ? 'Kuantitatif' : 'Kualitatif'}
                          previewMetric={getIndicatorPreviewMetric(indicator, filteredData)}
                        >
                          <UnifiedIndicatorView indicator={indicator} dataset={filteredData} />
                        </AccordionItem>
                      ))}
                    </Accordion>
                  </>
                ) : (
                  <Paper sx={{ p: { xs: 2, sm: 3 } }}>
                    <UnifiedIndicatorView
                      indicator={selectedIndicatorObj}
                      indicatorKey={filters.indicator}
                      categoryKey={activeCategoryObj?.key}
                      dataset={filteredData}
                    />
                  </Paper>
                )}
              </Box>

              {/* Below-the-fold Comparison Section (content-visibility: auto) */}
              <Box component="section" className="deferred-section">
                <ComparisonView
                  villages={filteredData}
                  dataset={filteredData}
                  currentCategory={activeCategoryObj?.key}
                />
              </Box>

              {/* Below-the-fold Full Data Table (content-visibility: auto) */}
              <Box component="section" className="deferred-section">
                <FullDataTable
                  categoryKey={activeCategoryObj?.key}
                  rows={filteredData}
                />
              </Box>
            </Stack>
          )}
        </Box>
      </Box>
    </Container>
  );
}

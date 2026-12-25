import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Box,
  Container,
  Typography,
  Button,
  Grid,
  Card,
  CardContent,
  Chip,
  Stack,
  Alert,
  Skeleton,
  Divider
} from '@mui/material';
import {
  ArrowForwardRounded,
  MapRounded,
  InsightsRounded,
  LocationCityRounded,
  RefreshRounded,
  SignalCellularAltRounded,
  SchoolRounded,
  LocalHospitalRounded,
  CellTowerRounded,
  VerifiedRounded
} from '@mui/icons-material';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';
import { podesService } from '../services/api';
import { REGION } from '../config/catalog';
import { PAGES, VIEW_MODES } from '../constants';
import { BRAND_TOKENS } from '../theme/theme';
import {
  computeDashboardOverview,
  formatNumberID,
  formatPercentID
} from '../utils/indicatorAnalytics';
import CategoryIcon from '../components/CategoryIcon';
import ResponsiveChartBox from '../components/charts/ResponsiveChartBox';

function DistrictTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const row = payload[0].payload;
  return (
    <Box
      sx={{
        bgcolor: 'background.paper',
        border: `1px solid ${BRAND_TOKENS.border}`,
        borderRadius: 2,
        p: 1.5,
        boxShadow: '0 8px 20px rgba(0, 43, 106, 0.14)'
      }}
    >
      <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 0.5, color: BRAND_TOKENS.bpsNavy }}>
        Kecamatan {label}
      </Typography>
      <Typography variant="caption" display="block" color="text.secondary" className="tabular-nums">
        Desa/Kelurahan: <strong>{row.villages}</strong>
      </Typography>
      <Typography variant="caption" display="block" color="text.secondary" className="tabular-nums">
        Sekolah (TK–SMA/Sederajat): <strong>{row.educationTotal}</strong>
      </Typography>
      <Typography variant="caption" display="block" color="text.secondary" className="tabular-nums">
        Menara BTS: <strong>{row.btsTotal}</strong>
      </Typography>
    </Box>
  );
}

export default function Dashboard({ onNavigate }) {
  const [villages, setVillages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const inst = REGION.institution || {};

  const loadOverview = useCallback(async (force = false) => {
    try {
      setLoading(true);
      setError('');
      const rows = await podesService.getAllVillages({}, { force });
      setVillages(Array.isArray(rows) ? rows : []);
    } catch {
      setError('Tidak dapat terhubung ke server API PODES. Pastikan backend aktif dan coba lagi.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOverview(false);
  }, [loadOverview]);

  const overview = useMemo(() => computeDashboardOverview(villages), [villages]);

  const quickStats = useMemo(
    () => [
      {
        label: 'Satuan Pendidikan',
        value: formatNumberID(overview.totalEducation),
        sub: 'TK, SD, SMP & SMA/Sederajat',
        icon: SchoolRounded,
        color: BRAND_TOKENS.bpsBlue
      },
      {
        label: 'Fasilitas Kesehatan',
        value: formatNumberID(overview.totalHealth),
        sub: 'Rumah Sakit & Puskesmas',
        icon: LocalHospitalRounded,
        color: BRAND_TOKENS.bpsSky
      },
      {
        label: 'Menara BTS',
        value: formatNumberID(overview.totalBts),
        sub: 'Infrastruktur telekomunikasi',
        icon: CellTowerRounded,
        color: BRAND_TOKENS.bpsOrange
      },
      {
        label: 'Sinyal Sangat Kuat',
        value: formatPercentID(overview.strongSignalPct, 0),
        sub: `dari ${overview.totalVillages || '-'} desa/kelurahan`,
        icon: SignalCellularAltRounded,
        color: BRAND_TOKENS.bpsGreen
      }
    ],
    [overview]
  );

  return (
    <Box>
      {/* Official BPS Institutional Hero Section */}
      <Box
        component="section"
        className="bps-hero-pattern"
        sx={{
          color: '#ffffff',
          pt: { xs: 5, md: 7 },
          pb: { xs: 6, md: 8 },
          position: 'relative'
        }}
      >
        <Container maxWidth="xl" sx={{ maxWidth: '1360px !important' }}>
          {error && (
            <Alert
              severity="error"
              sx={{ mb: 3 }}
              action={
                <Button color="inherit" size="small" startIcon={<RefreshRounded />} onClick={() => loadOverview(true)}>
                  Coba Lagi
                </Button>
              }
            >
              {error}
            </Alert>
          )}

          <Grid container spacing={{ xs: 4, lg: 6 }} alignItems="center">
            {/* Left Institutional Narrative */}
            <Grid size={{ xs: 12, lg: 7 }}>
              <Stack spacing={2.5} alignItems="flex-start">
                <Chip
                  icon={<VerifiedRounded sx={{ fontSize: 16, color: '#84cc4e !important' }} />}
                  label={`${(inst.shortCode || REGION.source).toUpperCase()} · PENDATAAN PODES ${REGION.year}`}
                  size="small"
                  sx={{
                    bgcolor: 'rgba(255, 255, 255, 0.12)',
                    color: '#e0f2fe',
                    border: '1px solid rgba(255, 255, 255, 0.24)',
                    fontWeight: 700,
                    letterSpacing: '0.04em',
                    fontSize: '0.72rem',
                    px: 0.75
                  }}
                />

                <Typography variant="h1" sx={{ color: '#ffffff', maxWidth: '18ch' }}>
                  Portal Potensi Desa {REGION.name} {REGION.year}
                </Typography>

                <Typography
                  variant="body1"
                  sx={{
                    color: 'rgba(226, 232, 240, 0.92)',
                    maxWidth: '58ch',
                    fontSize: { xs: '0.975rem', md: '1.05rem' }
                  }}
                >
                  Disajikan oleh <strong>{REGION.source}</strong> untuk memudahkan analisis kondisi pendidikan,
                  kesehatan, infrastruktur konektivitas, mitigasi kebencanaan, dan Indeks Kesulitan Geografis (IKG)
                  di seluruh desa dan kelurahan {REGION.name}, {REGION.province}.
                </Typography>

                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ pt: 1, width: { xs: '100%', sm: 'auto' } }}>
                  <Button
                    variant="contained"
                    size="large"
                    startIcon={<InsightsRounded />}
                    endIcon={<ArrowForwardRounded />}
                    onClick={() => onNavigate({ page: PAGES.ANALYSIS, mode: VIEW_MODES.ANALISIS })}
                    sx={{
                      px: 3,
                      py: 1.35,
                      bgcolor: '#cf6f0a',
                      color: '#ffffff',
                      '&:hover': {
                        bgcolor: '#b45f07'
                      }
                    }}
                  >
                    Mulai Analisis Data
                  </Button>
                  <Button
                    variant="outlined"
                    size="large"
                    startIcon={<MapRounded />}
                    onClick={() => onNavigate({ page: PAGES.ANALYSIS, mode: VIEW_MODES.PETA })}
                    sx={{
                      px: 3,
                      py: 1.35,
                      borderColor: 'rgba(255, 255, 255, 0.45)',
                      color: '#ffffff',
                      bgcolor: 'rgba(255, 255, 255, 0.08)',
                      '&:hover': {
                        borderColor: '#ffffff',
                        bgcolor: 'rgba(255, 255, 255, 0.16)'
                      }
                    }}
                  >
                    Buka Peta Geospasial
                  </Button>
                </Stack>

                {/* Live Coverage Strip */}
                <Stack
                  direction="row"
                  divider={<Divider orientation="vertical" flexItem sx={{ borderColor: 'rgba(255, 255, 255, 0.22)' }} />}
                  spacing={{ xs: 2.5, sm: 4 }}
                  sx={{ pt: 2 }}
                >
                  <Box>
                    <Typography variant="h4" className="tabular-nums" sx={{ fontWeight: 800, color: '#ffffff' }}>
                      {loading ? <Skeleton width={40} sx={{ bgcolor: 'rgba(255,255,255,0.2)' }} /> : overview.totalVillages}
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#bfdbfe', fontWeight: 500 }}>
                      Desa / Kelurahan
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="h4" className="tabular-nums" sx={{ fontWeight: 800, color: '#84cc4e' }}>
                      {loading ? <Skeleton width={32} sx={{ bgcolor: 'rgba(255,255,255,0.2)' }} /> : overview.totalDistricts}
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#bfdbfe', fontWeight: 500 }}>
                      Kecamatan
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="h4" className="tabular-nums" sx={{ fontWeight: 800, color: '#fbbf24' }}>
                      {overview.totalMapIndicators}
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#bfdbfe', fontWeight: 500 }}>
                      Indikator Terpetakan
                    </Typography>
                  </Box>
                </Stack>
              </Stack>
            </Grid>

            {/* Right Elevated Live Regional Snapshot Card */}
            <Grid size={{ xs: 12, lg: 5 }}>
              <Card
                sx={{
                  overflow: 'hidden',
                  border: 'none',
                  boxShadow: '0 20px 44px rgba(0, 20, 56, 0.35)'
                }}
              >
                <Box className="bps-tri-bar" aria-hidden="true" />
                <CardContent sx={{ p: { xs: 2.5, sm: 3 } }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2.5 }}>
                    <Box>
                      <Typography variant="subtitle1" sx={{ fontWeight: 700, color: BRAND_TOKENS.bpsNavy }}>
                        Ringkasan Langsung {REGION.name}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Dihitung otomatis dari dataset PODES {REGION.year}
                      </Typography>
                    </Box>
                    <Chip
                      label="Data Resmi"
                      size="small"
                      sx={{
                        bgcolor: BRAND_TOKENS.secondarySoft,
                        color: '#3f7a16',
                        fontWeight: 700
                      }}
                    />
                  </Box>

                  <Grid container spacing={1.5} sx={{ mb: 3 }}>
                    {quickStats.map((stat) => {
                      const Icon = stat.icon;
                      return (
                        <Grid size={{ xs: 6 }} key={stat.label}>
                          <Box
                            sx={{
                              p: 1.75,
                              borderRadius: 2,
                              bgcolor: BRAND_TOKENS.canvas,
                              border: `1px solid ${BRAND_TOKENS.border}`,
                              borderLeft: `3px solid ${stat.color}`,
                              height: '100%'
                            }}
                          >
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mb: 0.75 }}>
                              <Icon sx={{ fontSize: 16, color: stat.color }} />
                              <Typography variant="caption" sx={{ color: BRAND_TOKENS.textSecondary, fontWeight: 600 }}>
                                {stat.label}
                              </Typography>
                            </Box>
                            <Typography variant="h4" className="tabular-nums" sx={{ fontWeight: 800, lineHeight: 1.15, color: BRAND_TOKENS.textPrimary }}>
                              {loading ? <Skeleton width={56} /> : stat.value}
                            </Typography>
                            <Typography variant="caption" sx={{ color: BRAND_TOKENS.textMuted, display: 'block', mt: 0.25 }}>
                              {stat.sub}
                            </Typography>
                          </Box>
                        </Grid>
                      );
                    })}
                  </Grid>

                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1, flexWrap: 'wrap', gap: 1 }}>
                    <Typography variant="caption" sx={{ fontWeight: 700, color: BRAND_TOKENS.textSecondary }}>
                      Sebaran Sekolah & Menara BTS per Kecamatan
                    </Typography>
                    <Stack direction="row" spacing={1.5}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <Box sx={{ width: 9, height: 9, borderRadius: '2px', bgcolor: BRAND_TOKENS.bpsBlue }} />
                        <Typography variant="caption" color="text.secondary">Sekolah</Typography>
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <Box sx={{ width: 9, height: 9, borderRadius: '2px', bgcolor: BRAND_TOKENS.bpsGreen }} />
                        <Typography variant="caption" color="text.secondary">BTS</Typography>
                      </Box>
                    </Stack>
                  </Box>

                  <Box sx={{ width: '100%', minWidth: 0 }}>
                    {loading ? (
                      <Skeleton variant="rounded" height={175} />
                    ) : (
                      <ResponsiveChartBox height={175}>
                        {(chartWidth, chartHeight) => (
                          <BarChart
                            width={chartWidth}
                            height={chartHeight}
                            data={overview.districts}
                            margin={{ top: 8, right: 12, left: -12, bottom: 4 }}
                            barCategoryGap="24%"
                            barGap={6}
                          >
                            <CartesianGrid strokeDasharray="3 3" stroke={BRAND_TOKENS.border} vertical={false} />
                            <XAxis
                              dataKey="name"
                              tick={{ fontSize: 11, fill: BRAND_TOKENS.textSecondary, fontWeight: 600 }}
                              axisLine={false}
                              tickLine={false}
                            />
                            <YAxis
                              allowDecimals={false}
                              tick={{ fontSize: 11, fill: BRAND_TOKENS.textMuted }}
                              axisLine={false}
                              tickLine={false}
                            />
                            <Tooltip content={<DistrictTooltip />} />
                            <Bar dataKey="educationTotal" name="Sekolah" fill={BRAND_TOKENS.bpsBlue} radius={[4, 4, 0, 0]} maxBarSize={26} />
                            <Bar dataKey="btsTotal" name="Menara BTS" fill={BRAND_TOKENS.bpsGreen} radius={[4, 4, 0, 0]} maxBarSize={26} />
                          </BarChart>
                        )}
                      </ResponsiveChartBox>
                    )}
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Domain Categories Section — Responsive Grid (auto-spans trailing odd card) */}
      <Container maxWidth="xl" component="section" sx={{ py: { xs: 6, md: 8 }, maxWidth: '1360px !important' }}>
        <Box sx={{ mb: 4, maxWidth: '64ch' }}>
          <Typography variant="overline" sx={{ color: BRAND_TOKENS.bpsBlue, fontWeight: 700, letterSpacing: '0.08em' }}>
            DOMAIN INDIKATOR PODES {REGION.year}
          </Typography>
          <Typography variant="h2" sx={{ mt: 0.5, mb: 1, color: BRAND_TOKENS.bpsNavy }}>
            {overview.categorySummaries.length} Fokus Analisis Potensi Desa
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Pilih kategori untuk langsung membuka ringkasan visualisasi, perbandingan antar desa, dan tabel data lengkap.
          </Typography>
        </Box>

        <Grid container spacing={2.5}>
          {overview.categorySummaries.map((cat, idx) => {
            const isTrailingOdd =
              overview.categorySummaries.length % 2 === 1 &&
              idx === overview.categorySummaries.length - 1;
            return (
              <Grid size={{ xs: 12, md: isTrailingOdd ? 12 : 6 }} key={cat.id}>
                <Card
                  sx={{
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    borderTop: `3px solid ${cat.accent}`,
                    transition: 'border-color 180ms ease, box-shadow 180ms ease, transform 180ms ease',
                    '&:hover': {
                      boxShadow: '0 10px 24px rgba(0, 43, 106, 0.1)',
                      transform: 'translateY(-2px)'
                    }
                  }}
                >
                  <CardContent sx={{ p: 3, flex: 1, display: 'flex', flexDirection: 'column' }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                      <Box
                        sx={{
                          width: 44,
                          height: 44,
                          borderRadius: 2.5,
                          bgcolor: `${cat.accent}18`,
                          color: cat.accent,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}
                      >
                        <CategoryIcon name={cat.iconName} />
                      </Box>
                      <Chip
                        label={`${cat.indicatorCount} indikator analisis`}
                        size="small"
                        sx={{ bgcolor: BRAND_TOKENS.subtle, color: BRAND_TOKENS.textSecondary, fontWeight: 600 }}
                      />
                    </Box>

                    <Typography variant="h4" sx={{ fontWeight: 700, mb: 1, color: BRAND_TOKENS.bpsNavy }}>
                      {cat.key}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5, flex: 1 }}>
                      {cat.description}
                    </Typography>

                    <Box
                      sx={{
                        p: 1.5,
                        mb: 2.5,
                        borderRadius: 2,
                        bgcolor: BRAND_TOKENS.canvas,
                        border: `1px solid ${BRAND_TOKENS.border}`,
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'baseline',
                        gap: 1
                      }}
                    >
                      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 500 }}>
                        {cat.highlightLabel || 'Ringkasan data'}
                      </Typography>
                      <Typography variant="subtitle2" className="tabular-nums" sx={{ fontWeight: 800, color: cat.accent }}>
                        {loading ? <Skeleton width={64} /> : cat.highlightValue}
                      </Typography>
                    </Box>

                    <Box sx={{ mt: 'auto' }}>
                      <Button
                        variant="text"
                        endIcon={<ArrowForwardRounded />}
                        onClick={() =>
                          onNavigate({
                            page: PAGES.ANALYSIS,
                            mode: VIEW_MODES.ANALISIS,
                            category: cat.key
                          })
                        }
                        sx={{
                          px: 0,
                          color: cat.accent,
                          '&:hover': { bgcolor: 'transparent', textDecoration: 'underline', boxShadow: 'none' }
                        }}
                      >
                        Eksplorasi {cat.shortLabel}
                      </Button>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      </Container>

      {/* District Coverage Band */}
      <Box
        component="section"
        className="deferred-section"
        sx={{
          bgcolor: BRAND_TOKENS.surface,
          borderTop: `1px solid ${BRAND_TOKENS.border}`,
          py: { xs: 5, md: 7 }
        }}
      >
        <Container maxWidth="xl" sx={{ maxWidth: '1360px !important' }}>
          <Box
            sx={{
              display: 'flex',
              flexDirection: { xs: 'column', sm: 'row' },
              justifyContent: 'space-between',
              alignItems: { xs: 'flex-start', sm: 'flex-end' },
              gap: 2,
              mb: 3.5
            }}
          >
            <Box>
              <Typography variant="overline" sx={{ color: BRAND_TOKENS.bpsGreen, fontWeight: 700, letterSpacing: '0.08em' }}>
                CAKUPAN WILAYAH ADMINISTRATIF
              </Typography>
              <Typography variant="h2" sx={{ mt: 0.5, color: BRAND_TOKENS.bpsNavy }}>
                Profil Ringkas per Kecamatan
              </Typography>
            </Box>
            <Button
              variant="outlined"
              size="small"
              startIcon={<MapRounded />}
              onClick={() => onNavigate({ page: PAGES.ANALYSIS, mode: VIEW_MODES.PETA })}
            >
              Lihat pada Peta
            </Button>
          </Box>

          <Grid container spacing={2.5}>
            {(loading ? [1, 2, 3] : overview.districts).map((dist, idx) => (
              <Grid size={{ xs: 12, md: 4 }} key={loading ? idx : dist.name}>
                <Card
                  sx={{
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    bgcolor: BRAND_TOKENS.canvas
                  }}
                >
                  <CardContent sx={{ p: 2.5, flex: 1, display: 'flex', flexDirection: 'column' }}>
                    {loading ? (
                      <Stack spacing={1.5}>
                        <Skeleton width="50%" height={28} />
                        <Skeleton width="100%" height={48} />
                      </Stack>
                    ) : (
                      <>
                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <LocationCityRounded sx={{ fontSize: 20, color: BRAND_TOKENS.bpsBlue }} />
                            <Typography variant="h5" sx={{ fontWeight: 700, color: BRAND_TOKENS.bpsNavy }}>
                              Kec. {dist.name}
                            </Typography>
                          </Box>
                          <Chip
                            label={`${dist.villages} desa`}
                            size="small"
                            sx={{ bgcolor: BRAND_TOKENS.surface, border: `1px solid ${BRAND_TOKENS.border}`, fontWeight: 600 }}
                          />
                        </Box>

                        <Grid container spacing={1.5} sx={{ mb: 2.5 }}>
                          <Grid size={{ xs: 4 }}>
                            <Typography variant="caption" color="text.secondary" display="block">
                              Sekolah
                            </Typography>
                            <Typography variant="h6" className="tabular-nums" sx={{ fontWeight: 700 }}>
                              {dist.educationTotal}
                            </Typography>
                          </Grid>
                          <Grid size={{ xs: 4 }}>
                            <Typography variant="caption" color="text.secondary" display="block">
                              Faskes
                            </Typography>
                            <Typography variant="h6" className="tabular-nums" sx={{ fontWeight: 700 }}>
                              {dist.healthTotal}
                            </Typography>
                          </Grid>
                          <Grid size={{ xs: 4 }}>
                            <Typography variant="caption" color="text.secondary" display="block">
                              BTS
                            </Typography>
                            <Typography variant="h6" className="tabular-nums" sx={{ fontWeight: 700 }}>
                              {dist.btsTotal}
                            </Typography>
                          </Grid>
                        </Grid>

                        <Box sx={{ mt: 'auto' }}>
                          <Button
                            size="small"
                            variant="outlined"
                            fullWidth
                            endIcon={<ArrowForwardRounded />}
                            onClick={() =>
                              onNavigate({
                                page: PAGES.ANALYSIS,
                                mode: VIEW_MODES.ANALISIS,
                                kecamatan: dist.name
                              })
                            }
                            sx={{ bgcolor: BRAND_TOKENS.surface }}
                          >
                            Filter Kecamatan {dist.name}
                          </Button>
                        </Box>
                      </>
                    )}
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>
    </Box>
  );
}

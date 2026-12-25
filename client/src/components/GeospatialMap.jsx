import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { MapContainer, TileLayer, GeoJSON, useMap } from 'react-leaflet';
import {
  Box,
  Paper,
  Typography,
  FormControl,
  Select,
  MenuItem,
  Alert,
  Grid,
  Chip,
  Stack,
  Skeleton,
  IconButton,
  Divider
} from '@mui/material';
import {
  CloseRounded,
  LocationOnRounded,
  LayersRounded
} from '@mui/icons-material';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import '../styles/leaflet-custom.css';
import {
  CATEGORIES,
  FIELDS,
  REGION,
  findIndicator,
  getIndicatorsForCategory
} from '../config/catalog';
import { INDICATOR_ALL } from '../constants';
import { podesService } from '../services/api';
import {
  computeDynamicNumericBreaks,
  formatNumberID,
  normalizeName,
  parseNumericValue
} from '../utils/indicatorAnalytics';
import {
  SEMANTIC_COLORS,
  getSemanticCategoryColor,
  getSequentialColor,
  getSequentialColorsForBreaks
} from '../theme/chartPalette';
import { BRAND_TOKENS } from '../theme/theme';

function FitBounds({ geojson }) {
  const map = useMap();

  useEffect(() => {
    if (geojson?.features?.length > 0) {
      const layer = L.geoJSON(geojson);
      const bounds = layer.getBounds();
      if (bounds.isValid()) {
        map.fitBounds(bounds, { padding: [20, 20], maxZoom: 14 });
      }
    }
  }, [geojson, map]);

  return null;
}

const MAP_CONFIG = REGION.map || {};
const BASEMAPS = MAP_CONFIG.basemaps || [];
const GEO_NAME_FIELD = MAP_CONFIG.geoNameField || 'nm_kelurahan';

export default function GeospatialMap({ podesData: externalData }) {
  const mapConfig = MAP_CONFIG;
  const basemaps = BASEMAPS;
  const geoNameField = GEO_NAME_FIELD;

  const [geoData, setGeoData] = useState(null);
  const [internalData, setInternalData] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(CATEGORIES[0]?.key || INDICATOR_ALL);
  const [selectedIndicatorKey, setSelectedIndicatorKey] = useState(
    getIndicatorsForCategory(CATEGORIES[0]?.key, { scope: 'map' })[0]?.key || INDICATOR_ALL
  );
  const [selectedBasemapId, setSelectedBasemapId] = useState(
    mapConfig?.defaultBasemap || basemaps[0]?.id || 'topo'
  );
  const [selectedVillage, setSelectedVillage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const podesData = externalData && externalData.length > 0 ? externalData : internalData;

  const activeBasemap = useMemo(() => {
    return (
      basemaps.find((b) => b.id === selectedBasemapId) ||
      basemaps[0] || {
        id: 'topo',
        label: 'Peta Topografi (Esri)',
        url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}',
        attribution: 'Tiles &copy; Esri'
      }
    );
  }, [basemaps, selectedBasemapId]);

  useEffect(() => {
    let active = true;

    async function loadResources() {
      try {
        setLoading(true);
        setError('');
        const tasks = [podesService.getGeoJson()];
        if (!externalData || externalData.length === 0) {
          tasks.push(podesService.getAllVillages());
        }
        const [geoJson, fetchedVillages] = await Promise.all(tasks);
        if (!active) return;
        setGeoData(geoJson);
        if (fetchedVillages) setInternalData(fetchedVillages);
      } catch (err) {
        if (active) {
          setError(err.message || 'Gagal memuat data peta geospasial.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadResources();
    return () => {
      active = false;
    };
  }, [externalData]);

  // Pre-index village data by normalized village name for O(1) polygon lookup
  const villageByNormalizedName = useMemo(() => {
    const map = new Map();
    for (const row of podesData) {
      map.set(normalizeName(row[FIELDS.village]), row);
    }
    return map;
  }, [podesData]);

  const categoryIndicators = useMemo(() => {
    if (selectedCategory === INDICATOR_ALL) return [];
    return getIndicatorsForCategory(selectedCategory, { scope: 'map' });
  }, [selectedCategory]);

  const activeIndicator = useMemo(() => {
    if (selectedIndicatorKey === INDICATOR_ALL) return null;
    return findIndicator(selectedIndicatorKey, selectedCategory);
  }, [selectedIndicatorKey, selectedCategory]);

  const handleCategoryChange = (nextCategory) => {
    setSelectedCategory(nextCategory);
    if (nextCategory === INDICATOR_ALL) {
      setSelectedIndicatorKey(INDICATOR_ALL);
      return;
    }
    const nextList = getIndicatorsForCategory(nextCategory, { scope: 'map' });
    setSelectedIndicatorKey(nextList[0]?.key || INDICATOR_ALL);
  };

  // Dynamic numeric breaks & qualitative legend entries derived strictly from dataset
  const numericBreaks = useMemo(() => {
    if (!activeIndicator || activeIndicator.type !== 'quantitative') return [];
    return computeDynamicNumericBreaks(podesData, activeIndicator);
  }, [podesData, activeIndicator]);

  const legendItems = useMemo(() => {
    if (!activeIndicator) {
      return [{ label: 'Batas wilayah administratif', color: '#94a3b8' }];
    }
    if (activeIndicator.type === 'quantitative') {
      const breakColors = getSequentialColorsForBreaks(numericBreaks.length, activeIndicator.polarity);
      const hasMissing = podesData.some((row) => parseNumericValue(row[activeIndicator.dataKey]) === null);
      const hasZero = podesData.some((row) => parseNumericValue(row[activeIndicator.dataKey]) === 0);
      const items = [];
      if (hasMissing) {
        items.push({ label: 'Tidak tersedia (Kelurahan)', color: SEMANTIC_COLORS.neutral });
      }
      if (hasZero || activeIndicator.aggregation !== 'average') {
        items.push({ label: `0 ${activeIndicator.unit || ''}`.trim(), color: SEMANTIC_COLORS.empty });
      }
      return [
        ...items,
        ...numericBreaks.map((brk, idx) => ({
          label: `${brk.label} ${activeIndicator.unit || ''}`.trim(),
          color: breakColors[Math.min(idx, breakColors.length - 1)]
        }))
      ];
    }

    const counts = new Map();
    for (const row of podesData) {
      const val = row[activeIndicator.dataKey] ?? 'Tidak Diketahui';
      counts.set(val, (counts.get(val) || 0) + 1);
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([val, count], idx) => ({
        label: `${val} (${count})`,
        color: getSemanticCategoryColor(val, {
          polarity: activeIndicator.polarity || 'positive',
          index: idx
        })
      }));
  }, [activeIndicator, numericBreaks, podesData]);

  const getFillColor = useCallback(
    (villageRow) => {
      if (!activeIndicator) return '#94a3b8';
      const val = villageRow?.[activeIndicator.dataKey];
      if (activeIndicator.type === 'quantitative') {
        return getSequentialColor(val, numericBreaks, activeIndicator.polarity);
      }
      return getSemanticCategoryColor(val, { polarity: activeIndicator.polarity || 'positive' });
    },
    [activeIndicator, numericBreaks]
  );

  const getFeatureStyle = useCallback(
    (feature) => {
      const geoName = feature.properties?.[geoNameField];
      const villageRow = villageByNormalizedName.get(normalizeName(geoName));
      const isSelected =
        selectedVillage &&
        normalizeName(selectedVillage[FIELDS.village]) === normalizeName(geoName);
      const isSatellite = selectedBasemapId === 'satellite';

      return {
        fillColor: getFillColor(villageRow),
        weight: isSelected ? 3 : 1.6,
        opacity: 0.95,
        color: isSelected ? BRAND_TOKENS.bpsOrange : isSatellite ? '#ffffff' : '#334155',
        fillOpacity: isSelected ? 0.92 : 0.78
      };
    },
    [geoNameField, villageByNormalizedName, selectedVillage, selectedBasemapId, getFillColor]
  );

  const onEachFeature = useCallback(
    (feature, layer) => {
      const geoName = feature.properties?.[geoNameField] || 'Wilayah';
      const villageRow = villageByNormalizedName.get(normalizeName(geoName));

      layer.on({
        mouseover: () => {
          const districtText = villageRow?.[FIELDS.district]
            ? `Kec. ${villageRow[FIELDS.district]}`
            : '';
          const rawVal = activeIndicator ? villageRow?.[activeIndicator.dataKey] : null;
          const isMissingQuant =
            activeIndicator?.type === 'quantitative' && parseNumericValue(rawVal) === null;
          const valueText = activeIndicator
            ? activeIndicator.type === 'quantitative'
              ? isMissingQuant
                ? 'Tidak tersedia (N/A)'
                : `${formatNumberID(rawVal, activeIndicator.decimals ?? 2)} ${activeIndicator.unit || ''}`.trim()
              : rawVal ?? 'Tidak tersedia'
            : 'Pilih indikator spesifik untuk melihat nilai';

          const tooltipHtml = `
            <div>
              <div style="font-weight:700;font-size:13px;">${geoName}</div>
              ${districtText ? `<div style="font-size:11px;opacity:0.8;margin-bottom:4px;">${districtText}</div>` : ''}
              <div style="font-size:12px;">
                ${activeIndicator ? `${activeIndicator.label}: <strong>${valueText}</strong>` : valueText}
              </div>
            </div>
          `;

          layer
            .bindTooltip(tooltipHtml, {
              permanent: false,
              direction: 'top',
              className: 'podes-map-tooltip'
            })
            .openTooltip();

          layer.setStyle({
            weight: 3,
            color: BRAND_TOKENS.bpsNavy,
            fillOpacity: 0.92
          });
        },
        mouseout: () => {
          layer.closeTooltip();
          layer.setStyle(getFeatureStyle(feature));
        },
        click: () => {
          if (villageRow) {
            setSelectedVillage(villageRow);
          }
        }
      });
    },
    [geoNameField, villageByNormalizedName, activeIndicator, getFeatureStyle]
  );

  if (loading) {
    return (
      <Paper sx={{ p: 3 }}>
        <Skeleton variant="text" width="35%" height={36} sx={{ mb: 1 }} />
        <Skeleton variant="text" width="55%" height={20} sx={{ mb: 3 }} />
        <Skeleton variant="rounded" height={520} />
      </Paper>
    );
  }

  if (error) {
    return <Alert severity="error">{error}</Alert>;
  }

  return (
    <Paper sx={{ p: { xs: 2, sm: 3 } }}>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Visualisasi choropleth {podesData.length} desa/kelurahan · Arahkan kursor untuk ringkasan cepat atau klik wilayah untuk membuka profil lengkap desa.
      </Typography>

      {/* Map Controls: Category, Indicator, and Basemap */}
      <Grid container spacing={2} sx={{ mb: 2.5 }}>
        <Grid size={{ xs: 12, sm: 4 }}>
          <Typography variant="caption" sx={{ fontWeight: 700, color: BRAND_TOKENS.textPrimary, display: 'block', mb: 0.5 }}>
            Kategori Utama
          </Typography>
          <FormControl fullWidth size="small">
            <Select value={selectedCategory} onChange={(e) => handleCategoryChange(e.target.value)}>
              <MenuItem value={INDICATOR_ALL}>Tampilkan Batas Wilayah Saja</MenuItem>
              {CATEGORIES.map((cat) => (
                <MenuItem key={cat.id} value={cat.key}>
                  {cat.key}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>

        <Grid size={{ xs: 12, sm: 5 }}>
          <Typography variant="caption" sx={{ fontWeight: 700, color: BRAND_TOKENS.textPrimary, display: 'block', mb: 0.5 }}>
            Indikator Peta ({categoryIndicators.length || 0} tersedia)
          </Typography>
          <FormControl fullWidth size="small" disabled={selectedCategory === INDICATOR_ALL}>
            <Select
              value={selectedIndicatorKey}
              onChange={(e) => setSelectedIndicatorKey(e.target.value)}
            >
              {selectedCategory === INDICATOR_ALL ? (
                <MenuItem value={INDICATOR_ALL}>Semua Batas Wilayah</MenuItem>
              ) : (
                categoryIndicators.map((ind) => (
                  <MenuItem key={ind.key} value={ind.key}>
                    {ind.label}
                  </MenuItem>
                ))
              )}
            </Select>
          </FormControl>
        </Grid>

        <Grid size={{ xs: 12, sm: 3 }}>
          <Typography variant="caption" sx={{ fontWeight: 700, color: BRAND_TOKENS.textPrimary, display: 'block', mb: 0.5 }}>
            Tampilan Peta Dasar
          </Typography>
          <FormControl fullWidth size="small">
            <Select
              value={selectedBasemapId}
              onChange={(e) => setSelectedBasemapId(e.target.value)}
            >
              {basemaps.map((bm) => (
                <MenuItem key={bm.id} value={bm.id}>
                  {bm.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>
      </Grid>

      {/* Dynamic Color Legend */}
      <Box
        sx={{
          mb: 2,
          px: 2,
          py: 1.25,
          borderRadius: 2,
          bgcolor: BRAND_TOKENS.canvas,
          border: `1px solid ${BRAND_TOKENS.border}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 1.5
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
          <LayersRounded sx={{ fontSize: 16, color: BRAND_TOKENS.bpsBlue }} />
          <Typography variant="caption" sx={{ fontWeight: 700, color: BRAND_TOKENS.textSecondary }}>
            Legenda{activeIndicator ? ` · ${activeIndicator.label}` : ''}:
          </Typography>
        </Box>
        <Stack direction="row" spacing={1.5} flexWrap="wrap" useFlexGap>
          {legendItems.map((item) => (
            <Box key={item.label} sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
              <Box
                sx={{
                  width: 13,
                  height: 13,
                  borderRadius: '3px',
                  bgcolor: item.color,
                  border: '1px solid rgba(15, 23, 42, 0.25)',
                  flexShrink: 0
                }}
              />
              <Typography variant="caption" className="tabular-nums" sx={{ color: BRAND_TOKENS.textPrimary, fontWeight: 600 }}>
                {item.label}
              </Typography>
            </Box>
          ))}
        </Stack>
      </Box>

      {/* Map + Optional Selected Village Inspector */}
      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, lg: selectedVillage ? 8 : 12 }}>
          <Box
            sx={{
              height: { xs: 440, md: 560 },
              width: '100%',
              borderRadius: 2.5,
              overflow: 'hidden',
              border: `1px solid ${BRAND_TOKENS.border}`
            }}
          >
            <MapContainer
              center={mapConfig.center}
              zoom={mapConfig.zoom}
              zoomSnap={0.25}
              minZoom={mapConfig.minZoom}
              maxZoom={mapConfig.maxZoom}
              maxBounds={mapConfig.maxBounds}
              maxBoundsViscosity={1.0}
              style={{ height: '100%', width: '100%' }}
              scrollWheelZoom
            >
              <TileLayer
                key={activeBasemap.id}
                attribution={activeBasemap.attribution}
                url={activeBasemap.url}
                {...(activeBasemap.subdomains ? { subdomains: activeBasemap.subdomains } : {})}
              />
              {activeBasemap.overlayUrl && (
                <TileLayer
                  key={`${activeBasemap.id}-overlay`}
                  url={activeBasemap.overlayUrl}
                  pane="overlayPane"
                  opacity={0.9}
                />
              )}
              {geoData && (
                <>
                  <GeoJSON
                    key={`${selectedCategory}-${selectedIndicatorKey}-${selectedBasemapId}-${selectedVillage?.[FIELDS.id] || 'none'}`}
                    data={geoData}
                    style={getFeatureStyle}
                    onEachFeature={onEachFeature}
                  />
                  <FitBounds geojson={geoData} />
                </>
              )}
            </MapContainer>
          </Box>
        </Grid>

        {selectedVillage && (
          <Grid size={{ xs: 12, lg: 4 }}>
            <Paper
              sx={{
                p: 2.5,
                height: { lg: 560 },
                display: 'flex',
                flexDirection: 'column',
                bgcolor: BRAND_TOKENS.canvas,
                borderTop: `3px solid ${BRAND_TOKENS.bpsBlue}`
              }}
            >
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1.5 }}>
                <Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                    <LocationOnRounded sx={{ color: BRAND_TOKENS.bpsBlue, fontSize: 20 }} />
                    <Typography variant="h5" sx={{ fontWeight: 700, color: BRAND_TOKENS.bpsNavy }}>
                      {selectedVillage[FIELDS.village]}
                    </Typography>
                  </Box>
                  <Typography variant="caption" color="text.secondary">
                    Kecamatan {selectedVillage[FIELDS.district]} · Kode {selectedVillage[FIELDS.id]}
                  </Typography>
                </Box>
                <IconButton
                  size="small"
                  aria-label="Tutup panel detail desa"
                  onClick={() => setSelectedVillage(null)}
                >
                  <CloseRounded fontSize="small" />
                </IconButton>
              </Box>

              {activeIndicator && (
                <Box
                  sx={{
                    p: 1.5,
                    mb: 2,
                    borderRadius: 2,
                    bgcolor: BRAND_TOKENS.primarySoft,
                    border: `1px solid ${BRAND_TOKENS.bpsBlue}30`
                  }}
                >
                  <Typography variant="caption" sx={{ color: BRAND_TOKENS.bpsBlue, fontWeight: 600 }}>
                    {activeIndicator.label}
                  </Typography>
                  <Typography variant="h5" className="tabular-nums" sx={{ fontWeight: 800, color: BRAND_TOKENS.bpsNavy }}>
                    {activeIndicator.type === 'quantitative'
                      ? parseNumericValue(selectedVillage[activeIndicator.dataKey]) === null
                        ? 'Tidak tersedia (N/A)'
                        : `${formatNumberID(selectedVillage[activeIndicator.dataKey], activeIndicator.decimals ?? 2)} ${activeIndicator.unit || ''}`.trim()
                      : selectedVillage[activeIndicator.dataKey] ?? '-'}
                  </Typography>
                </Box>
              )}

              <Divider sx={{ mb: 1.5 }} />

              <Typography variant="caption" sx={{ fontWeight: 700, color: BRAND_TOKENS.textSecondary, mb: 1 }}>
                Indikator Kategori {selectedCategory === INDICATOR_ALL ? 'Utama' : selectedCategory}
              </Typography>

              <Stack spacing={1} sx={{ overflowY: 'auto', flex: 1, pr: 0.5 }} className="custom-scroll">
                {(selectedCategory === INDICATOR_ALL
                  ? getIndicatorsForCategory(CATEGORIES[0].key, { scope: 'map' })
                  : categoryIndicators
                ).map((ind) => {
                  const val = selectedVillage[ind.dataKey];
                  return (
                    <Box
                      key={ind.key}
                      sx={{
                        p: 1.25,
                        borderRadius: 1.5,
                        bgcolor: BRAND_TOKENS.surface,
                        border: `1px solid ${BRAND_TOKENS.border}`,
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 1
                      }}
                    >
                      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 500 }}>
                        {ind.label}
                      </Typography>
                      {ind.type === 'quantitative' ? (
                        <Typography variant="caption" className="tabular-nums" sx={{ fontWeight: 700 }}>
                          {parseNumericValue(val) === null
                            ? 'N/A'
                            : `${formatNumberID(val, ind.decimals ?? 2)} ${ind.unit || ''}`.trim()}
                        </Typography>
                      ) : (
                        <Chip
                          size="small"
                          label={val ?? '-'}
                          sx={{
                            height: 22,
                            fontSize: '0.7rem',
                            fontWeight: 600,
                            bgcolor: `${getSemanticCategoryColor(val, { polarity: ind.polarity })}16`,
                            color: getSemanticCategoryColor(val, { polarity: ind.polarity })
                          }}
                        />
                      )}
                    </Box>
                  );
                })}
              </Stack>
            </Paper>
          </Grid>
        )}
      </Grid>
    </Paper>
  );
}

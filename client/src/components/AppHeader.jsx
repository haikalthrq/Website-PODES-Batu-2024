import React, { useState } from 'react';
import {
  Box,
  Container,
  Typography,
  Button,
  IconButton,
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Divider,
  Chip,
  useTheme,
  useMediaQuery
} from '@mui/material';
import {
  HomeRounded,
  InsightsRounded,
  MapRounded,
  MenuRounded,
  CloseRounded,
  OpenInNewRounded
} from '@mui/icons-material';
import { REGION } from '../config/catalog';
import { PAGES, VIEW_MODES } from '../constants';
import { BRAND_TOKENS } from '../theme/theme';
import bpsLogo from '../assets/bps-logo.svg';

const NAV_ITEMS = [
  { id: 'home', label: 'Beranda', page: PAGES.DASHBOARD, mode: null, icon: HomeRounded },
  { id: 'analysis', label: 'Analisis Data', page: PAGES.ANALYSIS, mode: VIEW_MODES.ANALISIS, icon: InsightsRounded },
  { id: 'map', label: 'Peta Geospasial', page: PAGES.ANALYSIS, mode: VIEW_MODES.PETA, icon: MapRounded }
];

export default function AppHeader({
  currentPage = PAGES.DASHBOARD,
  currentMode = VIEW_MODES.ANALISIS,
  onNavigate
}) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const inst = REGION.institution || {};

  const isActive = (item) => {
    if (item.page !== currentPage) return false;
    if (item.page === PAGES.DASHBOARD) return true;
    return item.mode === currentMode;
  };

  const handleSelect = (item) => {
    setMobileMenuOpen(false);
    onNavigate?.({
      page: item.page,
      mode: item.mode || undefined
    });
  };

  return (
    <Box
      component="header"
      sx={{
        position: 'sticky',
        top: 0,
        zIndex: 1200,
        bgcolor: BRAND_TOKENS.bpsNavy,
        color: '#ffffff',
        boxShadow: '0 4px 16px rgba(0, 29, 74, 0.2)'
      }}
    >
      {/* Signature BPS Tri-Color Top Ribbon (Blue - Green - Orange) */}
      <Box className="bps-tri-bar" aria-hidden="true" />

      <Container maxWidth="xl" sx={{ maxWidth: '1360px !important' }}>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            minHeight: 72,
            py: 1,
            gap: 2
          }}
        >
          {/* Official BPS Institutional Lockup */}
          <Box
            component="button"
            type="button"
            onClick={() => handleSelect(NAV_ITEMS[0])}
            aria-label={`Beranda ${inst.name || REGION.source} ${inst.unit || REGION.name}`}
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.5,
              border: 'none',
              background: 'transparent',
              p: 0.5,
              m: 0,
              cursor: 'pointer',
              textAlign: 'left',
              borderRadius: 2,
              '&:focus-visible': {
                outline: `2px solid ${BRAND_TOKENS.bpsSky}`,
                outlineOffset: 3
              }
            }}
          >
            <Box
              sx={{
                width: 48,
                height: 40,
                borderRadius: 1.75,
                bgcolor: 'rgba(255, 255, 255, 0.96)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                p: 0.65,
                flexShrink: 0,
                boxShadow: '0 2px 6px rgba(0, 0, 0, 0.18)'
              }}
            >
              <Box
                component="img"
                src={bpsLogo}
                alt="Logo Resmi Badan Pusat Statistik"
                sx={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }}
              />
            </Box>

            <Box sx={{ minWidth: 0 }}>
              <Typography
                variant="subtitle2"
                sx={{
                  fontWeight: 800,
                  fontStyle: 'italic',
                  color: '#ffffff',
                  lineHeight: 1.15,
                  letterSpacing: '0.02em',
                  textTransform: 'uppercase',
                  fontSize: { xs: '0.8rem', sm: '0.88rem' }
                }}
              >
                {inst.name || 'Badan Pusat Statistik'}
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap', mt: 0.15 }}>
                <Typography
                  variant="caption"
                  sx={{
                    fontWeight: 700,
                    fontStyle: 'italic',
                    color: '#93c5fd',
                    textTransform: 'uppercase',
                    letterSpacing: '0.03em',
                    fontSize: { xs: '0.72rem', sm: '0.78rem' },
                    lineHeight: 1.15
                  }}
                >
                  {inst.unit || REGION.name}
                </Typography>
                <Chip
                  label={`PODES ${REGION.year}`}
                  size="small"
                  sx={{
                    height: 18,
                    fontSize: '0.65rem',
                    fontWeight: 700,
                    bgcolor: 'rgba(235, 137, 27, 0.22)',
                    color: '#fde68a',
                    border: '1px solid rgba(235, 137, 27, 0.5)',
                    '& .MuiChip-label': { px: 0.85 }
                  }}
                />
              </Box>
            </Box>
          </Box>

          {/* Desktop Navigation */}
          {!isMobile ? (
            <Box
              component="nav"
              aria-label="Navigasi utama"
              sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}
            >
              {NAV_ITEMS.map((item) => {
                const active = isActive(item);
                const Icon = item.icon;
                return (
                  <Button
                    key={item.id}
                    onClick={() => handleSelect(item)}
                    startIcon={<Icon sx={{ fontSize: 18 }} />}
                    aria-current={active ? 'page' : undefined}
                    sx={{
                      px: 2,
                      py: 0.9,
                      borderRadius: 2,
                      fontSize: '0.875rem',
                      fontWeight: active ? 700 : 500,
                      color: active ? '#ffffff' : 'rgba(255, 255, 255, 0.82)',
                      bgcolor: active ? 'rgba(255, 255, 255, 0.16)' : 'transparent',
                      borderBottom: active ? `2px solid ${BRAND_TOKENS.bpsOrange}` : '2px solid transparent',
                      '&:hover': {
                        bgcolor: 'rgba(255, 255, 255, 0.12)',
                        color: '#ffffff',
                        boxShadow: 'none'
                      }
                    }}
                  >
                    {item.label}
                  </Button>
                );
              })}

              {inst.website && (
                <Button
                  component="a"
                  href={inst.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  size="small"
                  endIcon={<OpenInNewRounded sx={{ fontSize: 14 }} />}
                  sx={{
                    ml: 1,
                    px: 1.5,
                    py: 0.7,
                    fontSize: '0.78rem',
                    fontWeight: 600,
                    color: '#e0f2fe',
                    border: '1px solid rgba(255, 255, 255, 0.25)',
                    '&:hover': {
                      borderColor: '#ffffff',
                      bgcolor: 'rgba(255, 255, 255, 0.1)',
                      boxShadow: 'none'
                    }
                  }}
                >
                  Portal BPS
                </Button>
              )}
            </Box>
          ) : (
            <IconButton
              aria-label="Buka menu navigasi"
              onClick={() => setMobileMenuOpen(true)}
              sx={{
                color: '#ffffff',
                border: '1px solid rgba(255, 255, 255, 0.28)',
                borderRadius: 2
              }}
            >
              <MenuRounded />
            </IconButton>
          )}
        </Box>
      </Container>

      {/* Mobile Drawer */}
      <Drawer
        anchor="right"
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        PaperProps={{
          sx: {
            width: 290,
            borderRadius: '16px 0 0 16px',
            overflow: 'hidden'
          }
        }}
      >
        <Box className="bps-tri-bar" aria-hidden="true" />
        <Box sx={{ p: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Box
                component="img"
                src={bpsLogo}
                alt="Logo BPS"
                sx={{ width: 28, height: 24, objectFit: 'contain' }}
              />
              <Typography variant="subtitle2" sx={{ fontWeight: 800, color: BRAND_TOKENS.bpsNavy }}>
                BPS {REGION.name}
              </Typography>
            </Box>
            <IconButton aria-label="Tutup menu" onClick={() => setMobileMenuOpen(false)} size="small">
              <CloseRounded />
            </IconButton>
          </Box>
          <Divider sx={{ mb: 1.5 }} />
          <List disablePadding>
            {NAV_ITEMS.map((item) => {
              const active = isActive(item);
              const Icon = item.icon;
              return (
                <ListItemButton
                  key={item.id}
                  selected={active}
                  onClick={() => handleSelect(item)}
                  sx={{
                    borderRadius: 2,
                    mb: 0.5,
                    '&.Mui-selected': {
                      bgcolor: BRAND_TOKENS.primarySoft,
                      color: BRAND_TOKENS.bpsNavy
                    }
                  }}
                >
                  <ListItemIcon
                    sx={{ minWidth: 36, color: active ? BRAND_TOKENS.bpsBlue : BRAND_TOKENS.textSecondary }}
                  >
                    <Icon fontSize="small" />
                  </ListItemIcon>
                  <ListItemText
                    primary={item.label}
                    primaryTypographyProps={{ fontWeight: active ? 700 : 500, fontSize: '0.9375rem' }}
                  />
                </ListItemButton>
              );
            })}
          </List>
          {inst.website && (
            <>
              <Divider sx={{ my: 1.5 }} />
              <Button
                component="a"
                href={inst.website}
                target="_blank"
                rel="noopener noreferrer"
                fullWidth
                variant="outlined"
                size="small"
                endIcon={<OpenInNewRounded fontSize="small" />}
              >
                Website Resmi BPS {REGION.name}
              </Button>
            </>
          )}
        </Box>
      </Drawer>
    </Box>
  );
}

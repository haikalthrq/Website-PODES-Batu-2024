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
  useTheme,
  useMediaQuery
} from '@mui/material';
import {
  HomeRounded,
  InsightsRounded,
  MapRounded,
  MenuRounded,
  CloseRounded
} from '@mui/icons-material';
import { REGION } from '../config/catalog';
import { PAGES, VIEW_MODES } from '../constants';
import { BRAND_TOKENS } from '../theme/theme';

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

  const isActive = (item) => {
    if (item.page !== currentPage) return false;
    if (item.page === PAGES.DASHBOARD) return true;
    return item.mode === currentMode;
  };

  const handleSelect = (item) => {
    setMobileMenuOpen(false);
    if (onNavigate) {
      onNavigate({
        page: item.page,
        mode: item.mode || undefined
      });
    }
  };

  return (
    <Box
      component="header"
      sx={{
        position: 'sticky',
        top: 0,
        zIndex: 1200,
        bgcolor: 'rgba(255, 255, 255, 0.92)',
        backdropFilter: 'blur(10px)',
        borderBottom: `1px solid ${BRAND_TOKENS.border}`
      }}
    >
      <Container maxWidth="xl" sx={{ maxWidth: '1360px !important' }}>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            minHeight: 68,
            gap: 2
          }}
        >
          {/* Brand identity */}
          <Box
            component="button"
            type="button"
            onClick={() => handleSelect(NAV_ITEMS[0])}
            aria-label={`Kembali ke Beranda PODES ${REGION.name}`}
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
                outline: `2px solid ${BRAND_TOKENS.primary}`,
                outlineOffset: 2
              }
            }}
          >
            <Box
              component="img"
              src="/bps-logo.svg"
              alt={`Logo PODES ${REGION.name}`}
              width={36}
              height={36}
              sx={{ display: 'block', flexShrink: 0 }}
            />
            <Box>
              <Typography
                variant="subtitle1"
                sx={{
                  fontWeight: 800,
                  color: BRAND_TOKENS.textPrimary,
                  lineHeight: 1.15,
                  letterSpacing: '-0.02em'
                }}
              >
                PODES {REGION.name}
              </Typography>
              <Typography
                variant="caption"
                sx={{
                  color: BRAND_TOKENS.textSecondary,
                  fontWeight: 500,
                  display: 'block',
                  lineHeight: 1.2
                }}
              >
                {REGION.source} · {REGION.year}
              </Typography>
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
                      color: active ? BRAND_TOKENS.primary : BRAND_TOKENS.textSecondary,
                      bgcolor: active ? BRAND_TOKENS.primarySoft : 'transparent',
                      '&:hover': {
                        bgcolor: active ? BRAND_TOKENS.primarySoft : BRAND_TOKENS.subtle,
                        color: BRAND_TOKENS.primary,
                        boxShadow: 'none'
                      }
                    }}
                  >
                    {item.label}
                  </Button>
                );
              })}
            </Box>
          ) : (
            <IconButton
              aria-label="Buka menu navigasi"
              onClick={() => setMobileMenuOpen(true)}
              sx={{
                color: BRAND_TOKENS.textPrimary,
                border: `1px solid ${BRAND_TOKENS.border}`,
                borderRadius: 2
              }}
            >
              <MenuRounded />
            </IconButton>
          )}
        </Box>
      </Container>

      {/* Mobile Drawer Navigation */}
      <Drawer
        anchor="right"
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        PaperProps={{
          sx: {
            width: 280,
            borderRadius: '16px 0 0 16px',
            p: 2
          }
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
            Navigasi
          </Typography>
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
                    color: BRAND_TOKENS.primary
                  }
                }}
              >
                <ListItemIcon sx={{ minWidth: 36, color: active ? BRAND_TOKENS.primary : BRAND_TOKENS.textSecondary }}>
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
      </Drawer>
    </Box>
  );
}

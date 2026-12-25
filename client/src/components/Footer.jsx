import React from 'react';
import { Box, Container, Typography, Link, Stack, Grid, Divider } from '@mui/material';
import {
  LocationOnRounded,
  PhoneRounded,
  EmailRounded,
  ScheduleRounded,
  OpenInNewRounded
} from '@mui/icons-material';
import { REGION } from '../config/catalog';
import { PAGES, VIEW_MODES } from '../constants';
import { BRAND_TOKENS } from '../theme/theme';
import bpsLogo from '../assets/bps-logo.svg';

export default function Footer({ onNavigate }) {
  const inst = REGION.institution || {};

  return (
    <Box
      component="footer"
      sx={{
        bgcolor: BRAND_TOKENS.bpsNavyDark,
        color: '#e2e8f0',
        mt: 'auto'
      }}
    >
      {/* Signature BPS Tri-Color Top Stripe */}
      <Box className="bps-tri-bar" aria-hidden="true" />

      <Container maxWidth="xl" sx={{ py: { xs: 4.5, md: 5.5 }, maxWidth: '1360px !important' }}>
        <Grid container spacing={4}>
          {/* Column 1: Institutional Identity */}
          <Grid size={{ xs: 12, md: 5 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
              <Box
                sx={{
                  width: 50,
                  height: 42,
                  borderRadius: 1.75,
                  bgcolor: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  p: 0.7,
                  flexShrink: 0
                }}
              >
                <Box
                  component="img"
                  src={bpsLogo}
                  alt="Logo Resmi Badan Pusat Statistik"
                  sx={{ width: '100%', height: '100%', objectFit: 'contain' }}
                />
              </Box>
              <Box>
                <Typography
                  variant="subtitle1"
                  sx={{
                    fontWeight: 800,
                    fontStyle: 'italic',
                    color: '#ffffff',
                    lineHeight: 1.15,
                    textTransform: 'uppercase',
                    letterSpacing: '0.02em'
                  }}
                >
                  {inst.name || REGION.source}
                </Typography>
                <Typography
                  variant="body2"
                  sx={{
                    fontWeight: 700,
                    fontStyle: 'italic',
                    color: '#93c5fd',
                    textTransform: 'uppercase',
                    lineHeight: 1.2
                  }}
                >
                  {inst.unit || REGION.name}
                </Typography>
              </Box>
            </Box>

            <Typography variant="body2" sx={{ color: '#cbd5e1', maxWidth: '46ch', mb: 2 }}>
              {inst.tagline || 'Penyedia Data Statistik Berkualitas untuk Indonesia Maju.'} Portal ini menyajikan hasil resmi{' '}
              {REGION.subtitle} untuk mendukung perencanaan pembangunan desa di {REGION.name}, {REGION.province}.
            </Typography>
          </Grid>

          {/* Column 2: Official BPS Office Info */}
          <Grid size={{ xs: 12, sm: 7, md: 4 }}>
            <Typography
              variant="overline"
              sx={{ color: '#93c5fd', fontWeight: 700, letterSpacing: '0.08em', display: 'block', mb: 1.5 }}
            >
              Kontak & Layanan Statistik
            </Typography>
            <Stack spacing={1.25}>
              {inst.address && (
                <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
                  <LocationOnRounded sx={{ fontSize: 17, color: BRAND_TOKENS.bpsOrange, mt: 0.25, flexShrink: 0 }} />
                  <Typography variant="caption" sx={{ color: '#cbd5e1', lineHeight: 1.5 }}>
                    {inst.address}
                  </Typography>
                </Box>
              )}
              {inst.phone && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <PhoneRounded sx={{ fontSize: 16, color: BRAND_TOKENS.bpsGreen, flexShrink: 0 }} />
                  <Typography variant="caption" sx={{ color: '#cbd5e1' }}>
                    Telepon / Fax: {inst.phone}
                  </Typography>
                </Box>
              )}
              {inst.email && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <EmailRounded sx={{ fontSize: 16, color: BRAND_TOKENS.bpsSky, flexShrink: 0 }} />
                  <Link
                    href={`mailto:${inst.email}`}
                    underline="hover"
                    variant="caption"
                    sx={{ color: '#cbd5e1' }}
                  >
                    {inst.email}
                  </Link>
                </Box>
              )}
              {inst.serviceHours && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <ScheduleRounded sx={{ fontSize: 16, color: '#94a3b8', flexShrink: 0 }} />
                  <Typography variant="caption" sx={{ color: '#cbd5e1' }}>
                    Layanan PST: {inst.serviceHours}
                  </Typography>
                </Box>
              )}
            </Stack>
          </Grid>

          {/* Column 3: Portal & Official Links */}
          <Grid size={{ xs: 12, sm: 5, md: 3 }}>
            <Typography
              variant="overline"
              sx={{ color: '#93c5fd', fontWeight: 700, letterSpacing: '0.08em', display: 'block', mb: 1.5 }}
            >
              Tautan Portal
            </Typography>
            <Stack spacing={1} component="nav" aria-label="Navigasi footer">
              {onNavigate && (
                <>
                  <Link
                    component="button"
                    type="button"
                    variant="caption"
                    underline="hover"
                    onClick={() => onNavigate({ page: PAGES.DASHBOARD })}
                    sx={{ color: '#e2e8f0', textAlign: 'left', fontWeight: 500 }}
                  >
                    Beranda Ringkasan
                  </Link>
                  <Link
                    component="button"
                    type="button"
                    variant="caption"
                    underline="hover"
                    onClick={() => onNavigate({ page: PAGES.ANALYSIS, mode: VIEW_MODES.ANALISIS })}
                    sx={{ color: '#e2e8f0', textAlign: 'left', fontWeight: 500 }}
                  >
                    Analisis & Perbandingan Desa
                  </Link>
                  <Link
                    component="button"
                    type="button"
                    variant="caption"
                    underline="hover"
                    onClick={() => onNavigate({ page: PAGES.ANALYSIS, mode: VIEW_MODES.PETA })}
                    sx={{ color: '#e2e8f0', textAlign: 'left', fontWeight: 500 }}
                  >
                    Peta Geospasial PODES
                  </Link>
                </>
              )}
              {inst.website && (
                <Link
                  href={inst.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="caption"
                  underline="hover"
                  sx={{ color: '#7dd3fc', display: 'inline-flex', alignItems: 'center', gap: 0.5, fontWeight: 600 }}
                >
                  Website BPS {REGION.name}
                  <OpenInNewRounded sx={{ fontSize: 13 }} />
                </Link>
              )}
              {inst.nationalWebsite && (
                <Link
                  href={inst.nationalWebsite}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="caption"
                  underline="hover"
                  sx={{ color: '#7dd3fc', display: 'inline-flex', alignItems: 'center', gap: 0.5, fontWeight: 600 }}
                >
                  BPS Republik Indonesia
                  <OpenInNewRounded sx={{ fontSize: 13 }} />
                </Link>
              )}
            </Stack>
          </Grid>
        </Grid>

        <Divider sx={{ my: 3, borderColor: 'rgba(255, 255, 255, 0.12)' }} />

        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            justifyContent: 'space-between',
            alignItems: { xs: 'flex-start', sm: 'center' },
            gap: 1
          }}
        >
          <Typography variant="caption" sx={{ color: '#94a3b8' }}>
            &copy; {REGION.year} {REGION.source}. Sumber Data: {REGION.subtitle}.
          </Typography>
          <Typography variant="caption" sx={{ color: '#94a3b8' }}>
            {inst.shortCode || REGION.source} · {REGION.province}
          </Typography>
        </Box>
      </Container>
    </Box>
  );
}

import React from 'react';
import { Box, Container, Typography, Link, Stack } from '@mui/material';
import { REGION } from '../config/catalog';
import { PAGES, VIEW_MODES } from '../constants';
import { BRAND_TOKENS } from '../theme/theme';

export default function Footer({ onNavigate }) {
  return (
    <Box
      component="footer"
      sx={{
        bgcolor: BRAND_TOKENS.surface,
        borderTop: `1px solid ${BRAND_TOKENS.border}`,
        py: 3.5,
        mt: 'auto'
      }}
    >
      <Container maxWidth="xl" sx={{ maxWidth: '1360px !important' }}>
        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            alignItems: { xs: 'flex-start', sm: 'center' },
            justifyContent: 'space-between',
            gap: 2
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box
              component="img"
              src="/Logo-BPS.png"
              alt={`Logo ${REGION.source}`}
              sx={{ height: 32, width: 'auto', display: 'block', flexShrink: 0, objectFit: 'contain' }}
            />
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700, color: BRAND_TOKENS.textPrimary }}>
                {REGION.source}
              </Typography>
              <Typography variant="caption" sx={{ color: BRAND_TOKENS.textSecondary }}>
                Portal {REGION.subtitle} · {REGION.name}, {REGION.province}
              </Typography>
            </Box>
          </Box>

          {onNavigate && (
            <Stack direction="row" spacing={3} component="nav" aria-label="Navigasi footer">
              <Link
                component="button"
                type="button"
                variant="caption"
                underline="hover"
                onClick={() => onNavigate({ page: PAGES.DASHBOARD })}
                sx={{ color: BRAND_TOKENS.textSecondary, fontWeight: 600 }}
              >
                Beranda
              </Link>
              <Link
                component="button"
                type="button"
                variant="caption"
                underline="hover"
                onClick={() => onNavigate({ page: PAGES.ANALYSIS, mode: VIEW_MODES.ANALISIS })}
                sx={{ color: BRAND_TOKENS.textSecondary, fontWeight: 600 }}
              >
                Analisis Data
              </Link>
              <Link
                component="button"
                type="button"
                variant="caption"
                underline="hover"
                onClick={() => onNavigate({ page: PAGES.ANALYSIS, mode: VIEW_MODES.PETA })}
                sx={{ color: BRAND_TOKENS.textSecondary, fontWeight: 600 }}
              >
                Peta Geospasial
              </Link>
            </Stack>
          )}
        </Box>
      </Container>
    </Box>
  );
}

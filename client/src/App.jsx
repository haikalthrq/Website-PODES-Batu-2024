import React, { useState, useEffect, useCallback, Suspense, lazy } from 'react';
import { ThemeProvider } from '@mui/material/styles';
import { CssBaseline, Box, Container, Skeleton, Stack } from '@mui/material';
import appTheme from './theme/theme';
import ErrorBoundary from './components/ErrorBoundary';
import AppHeader from './components/AppHeader';
import Footer from './components/Footer';
import Dashboard from './pages/Dashboard';
import { PAGES, VIEW_MODES, INDICATOR_ALL } from './constants';
import { getCategoryKeys, getCategoryByKey, resolveIndicatorKey } from './config/catalog';

const AnalysisPage = lazy(() => import('./pages/AnalysisPage'));

function parseRouteFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const rawPage = params.get('page');
  const rawMode = params.get('mode');
  const rawCategory = params.get('category');
  const rawIndicator = params.get('indicator');
  const rawKecamatan = params.get('kecamatan') || '';
  const rawDesa = params.get('desa') || '';

  const page = rawPage === PAGES.ANALYSIS || rawMode || rawCategory ? PAGES.ANALYSIS : PAGES.DASHBOARD;
  const mode = rawMode === VIEW_MODES.PETA ? VIEW_MODES.PETA : VIEW_MODES.ANALISIS;
  const defaultCategory = getCategoryKeys()[0];
  const matchedCat = getCategoryByKey(rawCategory);
  const category = matchedCat ? matchedCat.key : defaultCategory;
  const indicator = rawIndicator && rawIndicator !== INDICATOR_ALL
    ? resolveIndicatorKey(rawIndicator, category)
    : INDICATOR_ALL;

  return {
    page,
    mode,
    initialFilters: {
      category,
      indicator,
      kecamatan: rawKecamatan,
      desa: rawDesa
    }
  };
}

function PageFallback() {
  return (
    <Container maxWidth="xl" sx={{ py: 5, maxWidth: '1360px !important' }}>
      <Stack spacing={3}>
        <Skeleton variant="rounded" height={56} width="45%" />
        <Skeleton variant="rounded" height={120} />
        <Skeleton variant="rounded" height={360} />
      </Stack>
    </Container>
  );
}

export default function App() {
  const [route, setRoute] = useState(() => parseRouteFromUrl());

  useEffect(() => {
    const onPopState = () => {
      setRoute(parseRouteFromUrl());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((next = {}) => {
    setRoute((prev) => {
      const targetPage = next.page ?? prev.page;
      const targetMode = next.mode ?? (targetPage === PAGES.ANALYSIS ? prev.mode : VIEW_MODES.ANALISIS);
      const nextFilters = {
        ...prev.initialFilters,
        ...(next.category ? { category: next.category, indicator: next.indicator || INDICATOR_ALL } : {}),
        ...(next.indicator !== undefined ? { indicator: next.indicator } : {}),
        ...(next.kecamatan !== undefined ? { kecamatan: next.kecamatan, desa: '' } : {}),
        ...(next.desa !== undefined ? { desa: next.desa } : {})
      };

      const url = new URL(window.location.href);
      if (targetPage === PAGES.DASHBOARD) {
        url.search = '';
      } else {
        url.searchParams.set('page', PAGES.ANALYSIS);
        url.searchParams.set('mode', targetMode);
        if (nextFilters.category) url.searchParams.set('category', nextFilters.category);
        if (nextFilters.indicator && nextFilters.indicator !== INDICATOR_ALL) {
          url.searchParams.set('indicator', nextFilters.indicator);
        } else {
          url.searchParams.delete('indicator');
        }
        if (nextFilters.kecamatan) url.searchParams.set('kecamatan', nextFilters.kecamatan);
        else url.searchParams.delete('kecamatan');
        if (nextFilters.desa) url.searchParams.set('desa', nextFilters.desa);
        else url.searchParams.delete('desa');
      }

      if (url.toString() !== window.location.href) {
        window.history.pushState({}, '', url.toString());
      }

      if (targetPage !== prev.page) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }

      return {
        page: targetPage,
        mode: targetMode,
        initialFilters: nextFilters
      };
    });
  }, []);

  return (
    <ErrorBoundary>
      <ThemeProvider theme={appTheme}>
        <CssBaseline />
        <a href="#main-content" className="skip-link">
          Lewati ke konten utama
        </a>
        <Box
          sx={{
            minHeight: '100dvh',
            display: 'flex',
            flexDirection: 'column',
            bgcolor: 'background.default'
          }}
        >
          <AppHeader
            currentPage={route.page}
            currentMode={route.mode}
            onNavigate={navigate}
          />
          <Box component="main" id="main-content" sx={{ flex: 1 }}>
            {route.page === PAGES.DASHBOARD ? (
              <Dashboard onNavigate={navigate} />
            ) : (
              <Suspense fallback={<PageFallback />}>
                <AnalysisPage
                  initialMode={route.mode}
                  initialFilters={route.initialFilters}
                  onNavigate={navigate}
                />
              </Suspense>
            )}
          </Box>
          <Footer onNavigate={navigate} />
        </Box>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

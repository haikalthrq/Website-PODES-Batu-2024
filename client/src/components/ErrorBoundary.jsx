import React from 'react';
import { Box, Typography, Button, Paper, Container, Stack } from '@mui/material';
import { ErrorOutlineRounded, RefreshRounded, HomeRounded } from '@mui/icons-material';
import { BRAND_TOKENS } from '../theme/theme';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    if (import.meta.env.DEV) {
      console.error('ErrorBoundary caught an error:', error, errorInfo);
    }
  }

  handleReload = () => {
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  handleGoHome = () => {
    this.setState({ hasError: false, error: null });
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      return (
        <Container maxWidth="sm" sx={{ py: 10 }}>
          <Paper
            sx={{
              p: { xs: 3, sm: 5 },
              textAlign: 'center',
              borderColor: BRAND_TOKENS.border
            }}
          >
            <Box
              sx={{
                width: 56,
                height: 56,
                borderRadius: 3,
                bgcolor: '#fef2f2',
                color: '#dc2626',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                mb: 2.5
              }}
            >
              <ErrorOutlineRounded sx={{ fontSize: 32 }} />
            </Box>

            <Typography variant="h4" gutterBottom sx={{ fontWeight: 700 }}>
              Terjadi kesalahan saat menampilkan halaman
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3, mx: 'auto', maxWidth: '42ch' }}>
              Aplikasi mengalami kendala tak terduga. Muat ulang halaman atau kembali ke beranda untuk melanjutkan.
            </Typography>

            {this.state.error && (
              <Box
                sx={{
                  bgcolor: BRAND_TOKENS.subtle,
                  border: `1px solid ${BRAND_TOKENS.border}`,
                  borderRadius: 2,
                  p: 1.5,
                  mb: 3,
                  textAlign: 'left',
                  overflowX: 'auto'
                }}
              >
                <Typography
                  variant="caption"
                  sx={{ fontFamily: '"JetBrains Mono", monospace', color: BRAND_TOKENS.textSecondary }}
                >
                  {String(this.state.error)}
                </Typography>
              </Box>
            )}

            <Stack direction="row" spacing={1.5} justifyContent="center">
              <Button variant="contained" startIcon={<RefreshRounded />} onClick={this.handleReload}>
                Muat Ulang
              </Button>
              <Button variant="outlined" startIcon={<HomeRounded />} onClick={this.handleGoHome}>
                Beranda
              </Button>
            </Stack>
          </Paper>
        </Container>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;

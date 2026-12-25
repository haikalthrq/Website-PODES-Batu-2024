import { createTheme } from '@mui/material/styles';

export const BRAND_TOKENS = {
  primary: '#0f4c81',
  primaryHover: '#0b3a63',
  primarySoft: '#e8f1f8',
  secondary: '#0d9488',
  secondarySoft: '#e6f7f5',
  canvas: '#f6f8fa',
  surface: '#ffffff',
  subtle: '#eef2f6',
  border: '#dfe5ec',
  textPrimary: '#0f172a',
  textSecondary: '#475569',
  textMuted: '#64748b'
};

export const appTheme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: BRAND_TOKENS.primary,
      light: '#2b6cb0',
      dark: BRAND_TOKENS.primaryHover,
      contrastText: '#ffffff'
    },
    secondary: {
      main: BRAND_TOKENS.secondary,
      light: '#14b8a6',
      dark: '#0f766e',
      contrastText: '#ffffff'
    },
    background: {
      default: BRAND_TOKENS.canvas,
      paper: BRAND_TOKENS.surface
    },
    text: {
      primary: BRAND_TOKENS.textPrimary,
      secondary: BRAND_TOKENS.textSecondary
    },
    success: {
      main: '#059669',
      light: '#34d399',
      dark: '#047857'
    },
    warning: {
      main: '#d97706',
      light: '#fbbf24',
      dark: '#b45309'
    },
    error: {
      main: '#dc2626',
      light: '#f87171',
      dark: '#b91c1c'
    },
    divider: BRAND_TOKENS.border
  },
  typography: {
    fontFamily: '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    h1: {
      fontWeight: 800,
      fontSize: 'clamp(1.85rem, 1.35rem + 2.2vw, 3rem)',
      lineHeight: 1.15,
      letterSpacing: '-0.025em'
    },
    h2: {
      fontWeight: 700,
      fontSize: 'clamp(1.45rem, 1.15rem + 1.2vw, 2.125rem)',
      lineHeight: 1.2,
      letterSpacing: '-0.02em'
    },
    h3: {
      fontWeight: 700,
      fontSize: '1.375rem',
      lineHeight: 1.3,
      letterSpacing: '-0.015em'
    },
    h4: {
      fontWeight: 700,
      fontSize: '1.125rem',
      lineHeight: 1.35,
      letterSpacing: '-0.01em'
    },
    h5: {
      fontWeight: 600,
      fontSize: '1rem',
      lineHeight: 1.4
    },
    h6: {
      fontWeight: 600,
      fontSize: '0.9375rem',
      lineHeight: 1.45
    },
    body1: {
      fontSize: '0.95rem',
      lineHeight: 1.6
    },
    body2: {
      fontSize: '0.875rem',
      lineHeight: 1.55
    },
    caption: {
      fontSize: '0.75rem',
      lineHeight: 1.45
    }
  },
  shape: {
    borderRadius: 10
  },
  shadows: [
    'none',
    '0 1px 2px rgba(15, 76, 129, 0.05)',
    '0 4px 12px rgba(15, 76, 129, 0.06)',
    '0 8px 24px rgba(15, 76, 129, 0.08)',
    '0 14px 32px rgba(15, 76, 129, 0.11)',
    '0 20px 44px rgba(15, 76, 129, 0.14)',
    ...Array(19).fill('0 20px 44px rgba(15, 76, 129, 0.14)')
  ],
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: BRAND_TOKENS.canvas,
          color: BRAND_TOKENS.textPrimary
        }
      }
    },
    MuiCard: {
      defaultProps: {
        elevation: 0
      },
      styleOverrides: {
        root: {
          borderRadius: 12,
          border: `1px solid ${BRAND_TOKENS.border}`,
          backgroundColor: BRAND_TOKENS.surface,
          boxShadow: '0 1px 2px rgba(15, 76, 129, 0.04)'
        }
      }
    },
    MuiPaper: {
      defaultProps: {
        elevation: 0
      },
      styleOverrides: {
        root: {
          borderRadius: 12,
          border: `1px solid ${BRAND_TOKENS.border}`
        }
      }
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          textTransform: 'none',
          fontWeight: 600,
          boxShadow: 'none',
          transition: 'transform 160ms ease, background-color 160ms ease, border-color 160ms ease, box-shadow 160ms ease',
          '&:hover': {
            boxShadow: '0 4px 12px rgba(15, 76, 129, 0.12)'
          },
          '&:active': {
            transform: 'scale(0.985)'
          },
          '&:focus-visible': {
            outline: `2px solid ${BRAND_TOKENS.primary}`,
            outlineOffset: 2
          }
        }
      }
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          '&:focus-visible': {
            outline: `2px solid ${BRAND_TOKENS.primary}`,
            outlineOffset: 2
          }
        }
      }
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          backgroundColor: BRAND_TOKENS.surface,
          '& .MuiOutlinedInput-notchedOutline': {
            borderColor: BRAND_TOKENS.border
          },
          '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: '#94a3b8'
          },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
            borderColor: BRAND_TOKENS.primary,
            borderWidth: 1.5
          }
        }
      }
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 6,
          fontWeight: 500
        }
      }
    },
    MuiTableCell: {
      styleOverrides: {
        head: {
          fontWeight: 600,
          color: BRAND_TOKENS.textPrimary,
          backgroundColor: BRAND_TOKENS.subtle
        }
      }
    }
  }
});

export default appTheme;

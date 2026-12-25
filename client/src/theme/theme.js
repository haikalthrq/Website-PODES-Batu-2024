import { createTheme } from '@mui/material/styles';

export const BRAND_TOKENS = {
  // Official BPS institutional palette
  bpsNavy: '#002b6a',
  bpsNavyDark: '#001d4a',
  bpsBlue: '#005aa9',
  bpsSky: '#0093dd',
  bpsGreen: '#68b92e',
  bpsOrange: '#eb891b',
  bpsOrangeHover: '#d37612',
  bpsTriStripe:
    'linear-gradient(90deg, #0093dd 0%, #0093dd 33.33%, #68b92e 33.33%, #68b92e 66.66%, #eb891b 66.66%, #eb891b 100%)',
  bpsHeroGradient:
    'linear-gradient(135deg, #001f4d 0%, #003478 52%, #005aa9 100%)',

  // Semantic UI surface tokens
  primary: '#005aa9',
  primaryHover: '#004482',
  primarySoft: '#e6f2fb',
  secondary: '#68b92e',
  secondarySoft: '#edf8e4',
  accentOrangeSoft: '#fef3e6',
  canvas: '#f4f6f9',
  surface: '#ffffff',
  subtle: '#edf1f6',
  border: '#d9e1eb',
  textPrimary: '#0f172a',
  textSecondary: '#475569',
  textMuted: '#64748b'
};

export const appTheme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: BRAND_TOKENS.bpsBlue,
      light: BRAND_TOKENS.bpsSky,
      dark: BRAND_TOKENS.bpsNavy,
      contrastText: '#ffffff'
    },
    secondary: {
      main: '#3f7a16',
      light: BRAND_TOKENS.bpsGreen,
      dark: '#2f5e10',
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
      main: BRAND_TOKENS.bpsGreen,
      light: '#84cc4e',
      dark: '#4d8f20'
    },
    warning: {
      main: BRAND_TOKENS.bpsOrange,
      light: '#f5ad56',
      dark: BRAND_TOKENS.bpsOrangeHover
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
      fontSize: 'clamp(1.85rem, 1.35rem + 2.1vw, 2.85rem)',
      lineHeight: 1.15,
      letterSpacing: '-0.025em'
    },
    h2: {
      fontWeight: 700,
      fontSize: 'clamp(1.4rem, 1.12rem + 1.1vw, 2rem)',
      lineHeight: 1.22,
      letterSpacing: '-0.02em'
    },
    h3: {
      fontWeight: 700,
      fontSize: '1.35rem',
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
    '0 1px 2px rgba(0, 43, 106, 0.05)',
    '0 4px 12px rgba(0, 43, 106, 0.07)',
    '0 8px 24px rgba(0, 43, 106, 0.1)',
    '0 14px 32px rgba(0, 43, 106, 0.14)',
    '0 20px 44px rgba(0, 43, 106, 0.18)',
    ...Array(19).fill('0 20px 44px rgba(0, 43, 106, 0.18)')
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
          boxShadow: '0 1px 3px rgba(0, 43, 106, 0.05)'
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
            boxShadow: '0 4px 12px rgba(0, 43, 106, 0.14)'
          },
          '&:active': {
            transform: 'scale(0.985)'
          },
          '&:focus-visible': {
            outline: `2px solid ${BRAND_TOKENS.bpsSky}`,
            outlineOffset: 2
          }
        }
      }
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          '&:focus-visible': {
            outline: `2px solid ${BRAND_TOKENS.bpsSky}`,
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
            borderColor: BRAND_TOKENS.bpsBlue,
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

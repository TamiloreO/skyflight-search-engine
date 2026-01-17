/**
 * Material UI Theme Configuration
 * @author Tami
 * 
 * Custom MUI theme with SkySearch brand colors
 * Using calm, trustworthy blue palette based on UX research
 * Reference: Classic Blue (Pantone 2020) for trust and professionalism
 */

import { createTheme } from '@mui/material/styles';

// Brand colors - Calm, trustworthy palette
// Based on UX research: muted blues evoke trust, clarity, and serene professionalism
const brandColors = {
  primary: {
    main: '#0f4c81', // Classic Blue - calm, trustworthy
    light: '#1a5a96', // Lighter for hover states
    dark: '#0a3d6a', // Darker for pressed states
    contrastText: '#ffffff',
  },
  secondary: {
    main: '#64748b', // Slate 500 - neutral, professional
    light: '#94a3b8', // Slate 400
    dark: '#475569', // Slate 600
    contrastText: '#ffffff',
  },
  background: {
    default: '#f8fafc', // Slate 50 - subtle off-white
    paper: '#ffffff',
  },
  text: {
    primary: '#1e293b', // Slate 800 - strong but not harsh
    secondary: '#64748b', // Slate 500 - muted
  },
};

export const theme = createTheme({
  palette: {
    mode: 'light',
    primary: brandColors.primary,
    secondary: brandColors.secondary,
    background: brandColors.background,
    text: brandColors.text,
    error: {
      main: '#dc2626', // Red 600 - clear error state
    },
    warning: {
      main: '#d97706', // Amber 600
    },
    success: {
      main: '#059669', // Emerald 600
    },
    divider: '#e2e8f0', // Slate 200
  },
  typography: {
    fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    h1: {
      fontWeight: 700,
      letterSpacing: '-0.025em',
    },
    h2: {
      fontWeight: 700,
      letterSpacing: '-0.02em',
    },
    h3: {
      fontWeight: 600,
      letterSpacing: '-0.015em',
    },
    h4: {
      fontWeight: 600,
      letterSpacing: '-0.01em',
    },
    h5: {
      fontWeight: 600,
    },
    h6: {
      fontWeight: 600,
    },
    body1: {
      lineHeight: 1.6,
    },
    body2: {
      lineHeight: 1.5,
    },
    button: {
      textTransform: 'none',
      fontWeight: 600,
    },
  },
  shape: {
    borderRadius: 12,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          padding: '12px 24px',
          fontSize: '0.9375rem',
          boxShadow: 'none',
          transition: 'all 0.2s ease',
          '&:hover': {
            boxShadow: '0 4px 12px rgba(15, 76, 129, 0.15)',
            transform: 'translateY(-1px)',
          },
          '&:active': {
            transform: 'translateY(0)',
          },
        },
        contained: {
          '&:hover': {
            boxShadow: '0 6px 20px rgba(15, 76, 129, 0.25)',
          },
        },
        outlined: {
          borderWidth: '1.5px',
          '&:hover': {
            borderWidth: '1.5px',
            backgroundColor: 'rgba(15, 76, 129, 0.04)',
          },
        },
        sizeLarge: {
          padding: '14px 28px',
          fontSize: '1rem',
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.04), 0 1px 2px rgba(0, 0, 0, 0.06)',
          border: '1px solid #e2e8f0',
          transition: 'all 0.2s ease',
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
        },
        elevation1: {
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.04), 0 1px 2px rgba(0, 0, 0, 0.06)',
        },
        elevation2: {
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.04), 0 2px 4px rgba(0, 0, 0, 0.06)',
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 10,
            backgroundColor: '#ffffff',
            transition: 'all 0.2s ease',
            '& fieldset': {
              borderColor: '#e2e8f0',
              borderWidth: '1.5px',
            },
            '&:hover fieldset': {
              borderColor: '#cbd5e1',
            },
            '&.Mui-focused fieldset': {
              borderColor: '#0f4c81',
              borderWidth: '2px',
            },
          },
          '& .MuiInputLabel-root': {
            color: '#64748b',
            '&.Mui-focused': {
              color: '#0f4c81',
            },
          },
        },
      },
    },
    MuiAutocomplete: {
      styleOverrides: {
        paper: {
          borderRadius: 12,
          boxShadow: '0 10px 40px rgba(0, 0, 0, 0.12), 0 4px 12px rgba(0, 0, 0, 0.08)',
          border: '1px solid #e2e8f0',
          marginTop: 4,
          backgroundColor: '#ffffff',
        },
        option: {
          padding: '12px 16px',
          transition: 'background-color 0.15s ease',
          color: '#1e293b', // Ensure text is visible
          '&:hover': {
            backgroundColor: '#f1f5f9',
          },
          '&[aria-selected="true"]': {
            backgroundColor: '#e8f4fc',
          },
          '& .MuiTypography-root': {
            color: '#1e293b', // Force text color
          },
          '& .MuiTypography-body2': {
            color: '#475569', // Secondary text slightly lighter but still visible
          },
        },
        listbox: {
          padding: '8px',
          backgroundColor: '#ffffff',
        },
        noOptions: {
          color: '#64748b',
          padding: '14px 16px',
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          fontWeight: 500,
          fontSize: '0.8125rem',
        },
        outlined: {
          borderWidth: '1.5px',
        },
      },
    },
    MuiSkeleton: {
      styleOverrides: {
        root: {
          backgroundColor: '#f1f5f9',
          borderRadius: 8,
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: 20,
          boxShadow: '0 25px 50px rgba(0, 0, 0, 0.12)',
        },
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: {
          borderRadius: '20px 20px 0 0',
        },
      },
    },
    MuiSlider: {
      styleOverrides: {
        root: {
          '& .MuiSlider-thumb': {
            width: 20,
            height: 20,
            backgroundColor: '#ffffff',
            border: '2px solid currentColor',
            '&:hover, &.Mui-focusVisible': {
              boxShadow: '0 0 0 8px rgba(15, 76, 129, 0.12)',
            },
          },
          '& .MuiSlider-track': {
            height: 6,
            borderRadius: 3,
          },
          '& .MuiSlider-rail': {
            height: 6,
            borderRadius: 3,
            backgroundColor: '#e2e8f0',
          },
        },
      },
    },
    MuiToggleButton: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          textTransform: 'none',
          fontWeight: 500,
          padding: '10px 20px',
          border: '1.5px solid #e2e8f0',
          '&.Mui-selected': {
            backgroundColor: '#0f4c81',
            color: '#ffffff',
            '&:hover': {
              backgroundColor: '#1a5a96',
            },
          },
        },
      },
    },
    MuiToggleButtonGroup: {
      styleOverrides: {
        root: {
          backgroundColor: '#f8fafc',
          borderRadius: 12,
          padding: 4,
          gap: 4,
          '& .MuiToggleButton-root': {
            border: 'none',
            borderRadius: '8px !important',
            margin: 0,
          },
        },
      },
    },
    MuiSelect: {
      styleOverrides: {
        root: {
          borderRadius: 10,
        },
      },
    },
    MuiInputBase: {
      styleOverrides: {
        root: {
          '& .MuiInputAdornment-root': {
            color: '#64748b',
          },
        },
      },
    },
  },
});

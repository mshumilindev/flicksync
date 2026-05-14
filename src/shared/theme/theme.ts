import { createTheme } from '@mui/material/styles'

export const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#FF7A1A',
    },
    background: {
      default: '#0F1115',
      paper: '#151821',
    },
    text: {
      primary: '#E8ECF3',
      secondary: '#98A2B3',
    },
    divider: 'rgba(255,255,255,0.08)',
  },
  shape: {
    borderRadius: 16,
  },
  typography: {
    fontFamily: ['Inter', 'system-ui', 'sans-serif'].join(','),
    button: {
      textTransform: 'none',
      fontWeight: 600,
    },
  },
  components: {
    MuiTooltip: {
      defaultProps: {
        disableInteractive: true,
        enterDelay: 120,
        enterNextDelay: 0,
        leaveDelay: 0,
        enterTouchDelay: 0,
        leaveTouchDelay: 0,
        slotProps: {
          popper: {
            keepMounted: false,
          },
        },
      },
    },
  },
})

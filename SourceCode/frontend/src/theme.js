import { createTheme } from '@mui/material/styles';

// Renk sistemi: ink (koyu yeşil), signal (turuncu vurgu), paper (krem zemin), mint (açık yeşil)
export const colors = {
  ink: '#2D4A3E',
  signal: '#E07A3F',
  paper: '#F6F3EC',
  mint: '#DDE8DF',
  line: '#D5D9CF',
};

const headingFont = '"Bricolage Grotesque", "IBM Plex Sans", sans-serif';

const theme = createTheme({
  palette: {
    primary: { main: colors.ink },
    secondary: { main: colors.signal, contrastText: '#fff' },
    background: { default: colors.paper, paper: '#ffffff' },
    text: { primary: '#1F2A24', secondary: '#55625B' },
    divider: colors.line,
  },
  shape: { borderRadius: 6 },
  typography: {
    fontFamily: '"IBM Plex Sans", system-ui, sans-serif',
    h1: { fontFamily: headingFont, fontWeight: 800, letterSpacing: '-0.02em' },
    h2: { fontFamily: headingFont, fontWeight: 700, letterSpacing: '-0.02em' },
    h3: { fontFamily: headingFont, fontWeight: 700 },
    h4: { fontFamily: headingFont, fontWeight: 700 },
    h5: { fontFamily: headingFont, fontWeight: 700 },
    h6: { fontFamily: headingFont, fontWeight: 600 },
    button: { textTransform: 'none', fontWeight: 600 },
  },
  components: {
    MuiButton: { defaultProps: { disableElevation: true } },
    MuiCard: { defaultProps: { variant: 'outlined' } },
    MuiPaper: { defaultProps: { elevation: 0 } },
    MuiCssBaseline: {
      styleOverrides: {
        'a:focus-visible, button:focus-visible': { outline: `3px solid ${colors.signal}`, outlineOffset: 2 },
      },
    },
  },
});

export default theme;

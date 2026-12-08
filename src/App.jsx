import { useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { CacheProvider } from '@emotion/react';
import { ThemeProvider, CssBaseline } from '@mui/material';
import { BrowserRouter } from 'react-router-dom';
import { createAppTheme, rtlCache, ltrCache } from './core/theme';
import { AuthProvider } from './features/auth/context/AuthContext';
import AppRouter from './app/AppRouter';

function App() {
  const { i18n } = useTranslation();
  const dir = i18n.dir();

  const theme = useMemo(
    () => createAppTheme(i18n.language, dir),
    [i18n.language, dir]
  );

  useEffect(() => {
    document.documentElement.dir = dir;
    document.documentElement.lang = i18n.language;
  }, [dir, i18n.language]);

  return (
    <CacheProvider value={dir === 'rtl' ? rtlCache : ltrCache}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <AuthProvider>
          <BrowserRouter>
            <AppRouter />
          </BrowserRouter>
        </AuthProvider>
      </ThemeProvider>
    </CacheProvider>
  );
}

export default App;

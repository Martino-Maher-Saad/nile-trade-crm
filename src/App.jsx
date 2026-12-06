import { useEffect, useMemo, useState } from "react"
import { useTranslation } from "react-i18next";
import { CacheProvider } from "@emotion/react";
import { ThemeProvider, CssBaseLine, Box, Button, Drawer, Typography, Stack } from "@mui/material";
import { createAppTheme, rtlCache, ltrCache } from './core/theme';


function App() {
  const { t, i18n } = useTranslation();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const dir = i18n.dir();
  const theme = useMemo(() => createAppTheme(i18n.language, dir), [i18n.language, dir]);

  useEffect(() => {
    document.documentElement.dir = dir;
    document.documentElement.lang = i18n.language;
  }, [dir, i18n.language]);

  const toogleLang = () => {
    i18n.changeLanguage(i18n.language === 'ar' ? 'en' : 'ar');
  };

  return (
    <></>
  )
}

export default App

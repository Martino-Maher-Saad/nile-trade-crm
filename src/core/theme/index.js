import '@fontsource/cairo/400.css';
import '@fontsource/cairo/600.css';
import '@fontsource/cairo/700.css';
import '@fontsource/inter/400.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';

import { createTheme } from "@mui/material/styles";
import createCache from "@emotion/cache";
import { prefixer } from "stylis";
import rtlPlugin from 'stylis-plugin-rtl';
import { getPalette } from './palette';
import { getTypography } from './typography';

export const rtlCache = createCache({
    key: 'muirtl',
    stylisPlugins: [prefixer, rtlPlugin]
});

export const ltrCache = createCache({
    key: 'muiltr'
});


export const createAppTheme = (lang = 'ar', dir = 'rtl', mode = 'light') => createTheme({
    direction: dir,
    palette: getPalette(mode),
    typography: getTypography(lang),
    shape: { borderRadius: 10 },
    components: {
        MuiCard: {
            styleOverrides: {
                root: {
                    border: '1px solid #E2E8F0',
                    boxShadow: 'none',
                },
            },
        },
        MuiButton: {
            defaultProps: {
                disableElevation: true,
            },
            styleOverrides: {
                root: {
                    borderRadius: 8,
                },
            },
        },
        MuiTextField: {
            defaultProps: {
                size: 'small',
            },
        },
        MuiInputBase: {
            styleOverrides: {
                root: {
                    fontSize: '0.95rem',
                    '@media (min-width:900px)': {
                        fontSize: '0.875rem',
                    },
                },
            },
        },
        MuiInputLabel: {
            styleOverrides: {
                root: {
                    fontSize: '0.925rem',
                    '@media (min-width:900px)': {
                        fontSize: '0.85rem',
                    },
                },
            },
        },
    },

});
export const getTypography = (lang = 'ar') => ({
    fontFamily: lang === 'ar' ? "Cairo" : "Inter",
    h4: { fontSize: '1.5rem', fontWeight: 700, lineHeight: 1.4 },
    h6: { fontSize: '1.125rem', fontWeight: 700, lineHeight: 1.5 },
    subtitle1: { fontSize: '0.95rem', fontWeight: 600 },
    body1: { fontSize: '0.875rem', fontWeight: 400 },
    body2: { fontSize: '0.8125rem', fontWeight: 400 },
    caption: { fontSize: '0.75rem', fontWeight: 500 },
    button: { fontSize: '0.875rem', fontWeight: 600, textTransform: 'none' },
});
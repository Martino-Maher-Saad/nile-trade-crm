export const getPalette = (mode = 'light') => ({
    mode,
    primary: {
        main: '#0068A8',
        light: '#E6F2FA',
        dark: '#004E80',
    },
    secondary: {
        main: '#5C8D2E',
        light: '#EDF5E5',
        dark: '#3F631E',
    },
    accent: {
        main: '#1B9ED4',
    },
    background: {
        default: '#F6F8FA',
        paper: '#FFFFFF',
    },
    text: {
        primary: '#0F172A',
        secondary: '#475569',
    },
    divider: '#E2E8F0',
    requestTypes: {
        sales: { bg: '#E6F2FA', text: '#0068A8' },
        maintenance: { bg: '#FEF3C7', text: '#92400E' },
        complaint: { bg: '#FEE2E2', text: '#991B1B' },
    },
});
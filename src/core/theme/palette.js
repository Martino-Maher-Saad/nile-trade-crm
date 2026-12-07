export const getPalette = (mode = 'light') => ({
  mode,
  primary: {
    main: '#0068A8',      // أزرق لوجو Nile Trade
    light: '#E6F2FA',     // خلفية هادية للعنصر النشط
    dark: '#004E80',
  },
  secondary: {
    main: '#5C8D2E',      // أخضر أوراق الشجر في اللوجو
    light: '#EDF5E5',
    dark: '#3F631E',
  },
  accent: {
    main: '#1B9ED4',      // سماوي الترس
  },
  background: {
    default: '#F6F8FA',   // خلفية التطبيق المريحة للعين
    paper: '#FFFFFF',     // خلفية الكروت والجداول
    subtle: '#F8FAFC',    // خلفية ناعمة داخل الصناديق الفرعية
  },
  text: {
    primary: '#0F172A',
    secondary: '#475569',
    muted: '#94A3B8',
  },
  divider: '#E2E8F0',
  // ألوان دلالية موحدة لأنواع الطلبات والحالات والتنبيهات
  requestTypes: {
    sales: { bg: '#E6F2FA', text: '#0068A8' },
    maintenance: { bg: '#FEF3C7', text: '#92400E' },
    complaint: { bg: '#FEE2E2', text: '#991B1B' },
  },
  statuses: {
    success: { bg: '#EDF5E5', text: '#3F631E', border: '#C7DFB0' },
    info: { bg: '#E6F2FA', text: '#0068A8', border: '#BAE0F5' },
    warning: { bg: '#FEF3C7', text: '#92400E', border: '#FDE68A' },
    error: { bg: '#FEE2E2', text: '#991B1B', border: '#FECACA' },
    neutral: { bg: '#F1F5F9', text: '#475569', border: '#E2E8F0' },
  },
});

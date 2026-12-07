import { useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { CacheProvider } from '@emotion/react';
import { ThemeProvider, CssBaseline, Button, Stack, Grid, Typography, Box } from '@mui/material';
import SyncIcon from '@mui/icons-material/Sync';
import AssignmentOutlinedIcon from '@mui/icons-material/AssignmentOutlined';
import BuildOutlinedIcon from '@mui/icons-material/BuildOutlined';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import { createAppTheme, rtlCache, ltrCache } from './core/theme';
import Layout from './shared/layout/Layout';
import InfoBanner from './shared/components/InfoBanner';
import StatCard from './shared/components/StatCard';
import StatusChip from './shared/components/StatusChip';

function App() {
  const { i18n } = useTranslation();
  const dir = i18n.dir();

  const theme = useMemo(
    () => createAppTheme(i18n.language, dir),
    [i18n.language, dir],
  );

  useEffect(() => {
    document.documentElement.dir = dir;
    document.documentElement.lang = i18n.language;
  }, [dir, i18n.language]);

  return (
    <CacheProvider value={dir === "rtl" ? rtlCache : ltrCache}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <Layout>
          <Stack spacing={2.5}>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: 1,
              }}
            >
              <Box>
                <Typography variant="h4">سجل الطلبات</Typography>
                <Typography variant="body2" color="text.secondary">
                  معاينة المكونات المشتركة بألوان شعار Nile Trade
                </Typography>
              </Box>
              <Stack direction="row" spacing={1}>
                <StatusChip label="بيع SAL" tone="info" />
                <StatusChip label="صيانة MNT" tone="warning" />
                <StatusChip label="شكوى CMP" tone="error" />
                <StatusChip label="تم التعاقد" tone="success" />
              </Stack>
            </Box>

            <InfoBanner
              tone="info"
              icon={<SyncIcon fontSize="small" />}
              message="يوجد تحديثات جديدة: 1 إضافة • 2 تعديل"
              actions={
                <Button
                  size="small"
                  variant="outlined"
                  sx={{ bgcolor: "background.paper" }}
                >
                  تحديث الجدول الآن
                </Button>
              }
            />

            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 4 }}>
                <StatCard
                  title="طلبات البيع المفتوحة"
                  value="48"
                  subtitle="+7 طلبات جديدة هذا الأسبوع"
                  tone="info"
                  icon={<AssignmentOutlinedIcon />}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <StatCard
                  title="الصيانة والشكاوى"
                  value="19"
                  subtitle="14 صيانة • 5 شكاوى"
                  tone="warning"
                  icon={<BuildOutlinedIcon />}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <StatCard
                  title="تقارير اليوم"
                  value="8 / 11"
                  subtitle="3 تقارير متأخرة بانتظار الاعتماد"
                  tone="success"
                  icon={<CheckCircleOutlinedIcon />}
                />
              </Grid>
            </Grid>
          </Stack>
        </Layout>
      </ThemeProvider>
    </CacheProvider>
  );
}

export default App;

import { memo, useState } from 'react';
import {
  Box,
  Button,
  IconButton,
  InputBase,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import SearchIcon from '@mui/icons-material/Search';
import LanguageIcon from '@mui/icons-material/Language';
import { useTranslation } from 'react-i18next';
import StatusChip from './StatusChip';
import { useAuth } from '../../features/auth/context/AuthContext';

const Topbar = memo(function Topbar({ drawerOpen, onOpenDrawer, onSearch }) {
  const { t, i18n } = useTranslation();
  const { user, switchRole } = useAuth();

  // حالة البحث معزولة هنا عشان ما تعملش Re-render لباقي الصفحة أثناء الكتابة
  const [searchMode, setSearchMode] = useState('phone');
  const [searchText, setSearchText] = useState('');

  const toggleLang = () => {
    i18n.changeLanguage(i18n.language === 'ar' ? 'en' : 'ar');
  };

  const handleSearchChange = (e) => {
    const val = e.target.value;
    setSearchText(val);
    onSearch?.({ mode: searchMode, query: val });
  };

  return (
    <Box
      component="header"
      sx={{
        height: 64,
        px: 2.5,
        bgcolor: 'background.paper',
        borderBottom: 1,
        borderColor: 'divider',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 2,
        flexShrink: 0,
      }}
    >
      {/* يمين التوب بار: زرار فتح الدراور + شريط البحث المقسّم */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexGrow: 1, maxWidth: 680 }}>
        {!drawerOpen && (
          <IconButton onClick={onOpenDrawer} size="small" sx={{ border: 1, borderColor: 'divider', borderRadius: 2 }}>
            <MenuIcon fontSize="small" />
          </IconButton>
        )}

        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            flexGrow: 1,
            bgcolor: 'background.subtle',
            border: 1,
            borderColor: 'divider',
            borderRadius: 99,
            px: 1.5,
            py: 0.5,
            gap: 1,
          }}
        >
          <SearchIcon fontSize="small" sx={{ color: 'text.muted' }} />

          <InputBase
            value={searchText}
            onChange={handleSearchChange}
            placeholder={t('topbar.searchPlaceholder')}
            sx={{ flexGrow: 1, fontSize: '0.85rem' }}
          />

          <ToggleButtonGroup
            value={searchMode}
            exclusive
            onChange={(_, next) => next && setSearchMode(next)}
            size="small"
            sx={{
              '& .MuiToggleButton-root': {
                border: 0,
                borderRadius: 99,
                px: 1.25,
                py: 0.35,
                fontSize: '0.75rem',
                color: 'text.secondary',
                '&.Mui-selected': {
                  bgcolor: 'primary.main',
                  color: 'background.paper',
                  '&:hover': { bgcolor: 'primary.dark' },
                },
              },
            }}
          >
            <ToggleButton value="phone">{t('topbar.searchByPhone')}</ToggleButton>
            <ToggleButton value="org">{t('topbar.searchByOrg')}</ToggleButton>
            <ToggleButton value="code">{t('topbar.searchByCode')}</ToggleButton>
          </ToggleButtonGroup>
        </Box>
      </Box>

      {/* يسار التوب بار: حالة الاتصال + تبديل الدور للتجربة + زرار اللغة */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexShrink: 0 }}>
        <StatusChip label={t('topbar.connectedLive')} tone="success" dot />

        <ToggleButtonGroup
          value={user?.role || 'sales_manager'}
          exclusive
          onChange={(_, next) => next && switchRole(next)}
          size="small"
          sx={{
            display: { xs: 'none', lg: 'inline-flex' },
            bgcolor: 'background.subtle',
            borderRadius: 2,
            p: 0.35,
            '& .MuiToggleButton-root': {
              border: 0,
              borderRadius: 1.5,
              px: 1.25,
              py: 0.35,
              fontSize: '0.75rem',
              color: 'text.secondary',
              '&.Mui-selected': {
                bgcolor: 'background.paper',
                color: 'primary.main',
                fontWeight: 600,
              },
            },
          }}
        >
          <ToggleButton value="admin">{t('topbar.roles.admin')}</ToggleButton>
          <ToggleButton value="sales_manager">{t('topbar.roles.sales_manager')}</ToggleButton>
          <ToggleButton value="sales">{t('topbar.roles.sales')}</ToggleButton>
        </ToggleButtonGroup>

        <Button
          onClick={toggleLang}
          variant="outlined"
          size="small"
          startIcon={<LanguageIcon fontSize="small" />}
          sx={{ borderColor: 'divider', color: 'text.primary', minWidth: 68 }}
        >
          <Typography variant="caption" fontWeight={600}>
            {t('common.langSwitch')}
          </Typography>
        </Button>
      </Box>
    </Box>
  );
});

export default Topbar;

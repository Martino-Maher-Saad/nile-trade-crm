import { memo } from 'react';
import { Box, Typography } from '@mui/material';

/**
 * شريط تنبيه / إجراءات أفقي أنيق (للبحث، التحديث اللحظي، التحويل الجماعي، وتحذير التكرار)
 * tone: 'info' | 'success' | 'warning' | 'error' | 'neutral'
 */
const InfoBanner = memo(function InfoBanner({ icon, message, actions, tone = 'info' }) {
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: 1.5,
        px: 2,
        py: 1.25,
        borderRadius: 2.5,
        bgcolor: `statuses.${tone}.bg`,
        color: `statuses.${tone}.text`,
        border: 1,
        borderColor: `statuses.${tone}.border`,
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
        {icon}
        <Typography variant="body1" sx={{ color: 'inherit', fontWeight: 500 }}>
          {message}
        </Typography>
      </Box>

      {actions && (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {actions}
        </Box>
      )}
    </Box>
  );
});

export default InfoBanner;

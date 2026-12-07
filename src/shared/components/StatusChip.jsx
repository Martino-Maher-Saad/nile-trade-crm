import { memo } from 'react';
import { Box, Typography } from '@mui/material';

/**
 * شارة حالة موحدة تسحب ألوانها من theme.palette.statuses
 * tone: 'info' | 'success' | 'warning' | 'error' | 'neutral'
 */
const StatusChip = memo(function StatusChip({ label, tone = 'neutral', dot = false, icon = null }) {
  return (
    <Box
      component="span"
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 0.75,
        px: 1.5,
        py: 0.4,
        borderRadius: 99,
        bgcolor: `statuses.${tone}.bg`,
        color: `statuses.${tone}.text`,
        whiteSpace: 'nowrap',
      }}
    >
      {dot && (
        <Box
          component="span"
          sx={{
            width: 7,
            height: 7,
            borderRadius: '50%',
            bgcolor: 'currentColor',
          }}
        />
      )}
      {icon}
      <Typography variant="caption" sx={{ color: 'inherit', fontWeight: 600 }}>
        {label}
      </Typography>
    </Box>
  );
});

export default StatusChip;

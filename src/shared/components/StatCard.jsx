import { memo } from 'react';
import { Box, Card, CardContent, Typography } from '@mui/material';

/**
 * كارت إحصائيات (KPI Card) للوحة التحكم كما في 3.png
 * tone: 'info' | 'success' | 'warning' | 'error'
 */
const StatCard = memo(function StatCard({ title, value, subtitle, icon, tone = 'info' }) {
  return (
    <Card sx={{ height: '100%' }}>
      <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
        <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 1.5 }}>
          <Box>
            <Typography variant="body2" color="text.secondary">
              {title}
            </Typography>
            <Typography variant="h4" sx={{ mt: 0.75, mb: 0.5 }}>
              {value}
            </Typography>
            {subtitle && (
              <Typography variant="caption" color="text.secondary">
                {subtitle}
              </Typography>
            )}
          </Box>

          {icon && (
            <Box
              sx={{
                width: 40,
                height: 40,
                borderRadius: 2,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                bgcolor: `statuses.${tone}.bg`,
                color: `statuses.${tone}.text`,
                flexShrink: 0,
              }}
            >
              {icon}
            </Box>
          )}
        </Box>
      </CardContent>
    </Card>
  );
});

export default StatCard;

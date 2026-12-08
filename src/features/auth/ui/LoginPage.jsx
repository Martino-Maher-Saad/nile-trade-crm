import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import {
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  Divider,
  FormControlLabel,
  IconButton,
  InputAdornment,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import VisibilityOffOutlinedIcon from '@mui/icons-material/VisibilityOffOutlined';
import LoginIcon from '@mui/icons-material/Login';
import SecurityOutlinedIcon from '@mui/icons-material/SecurityOutlined';
import logo from '../../../core/assests/images/logo2.png';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('a.menshawy@niletrade.com.eg');
  const [password, setPassword] = useState('••••••••••••');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  if (isAuthenticated) {
    return <Navigate to="/requests" replace />;
  }

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email.trim() || !password) return;
    login(email.trim());
    navigate('/requests', { replace: true });
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        bgcolor: 'background.default',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        p: 2,
      }}
    >
      <Card sx={{ width: '100%', maxWidth: 420, borderRadius: 3 }}>
        <CardContent sx={{ p: 4 }}>
          <Stack spacing={3} component="form" onSubmit={handleSubmit}>
            {/* الشعار والعنوان */}
            <Stack spacing={1} alignItems="center" textAlign="center">
              <Box
                component="img"
                src={logo}
                alt="Nile Trade"
                sx={{ height: 52, objectFit: 'contain', mb: 0.5 }}
              />
              <Typography variant="h4">Nile Trade CRM</Typography>
              <Typography variant="body2" color="text.secondary">
                شركة النيل للتجارة والتكنولوجيا — ماكينات فرز وتغليف الأرز والحبوب
              </Typography>
            </Stack>

            {/* حقول الدخول */}
            <Stack spacing={2}>
              <Box>
                <Typography variant="body2" fontWeight={600} sx={{ mb: 0.75 }}>
                  البريد الإلكتروني
                </Typography>
                <TextField
                  fullWidth
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <EmailOutlinedIcon fontSize="small" color="action" />
                      </InputAdornment>
                    ),
                  }}
                />
              </Box>

              <Box>
                <Typography variant="body2" fontWeight={600} sx={{ mb: 0.75 }}>
                  كلمة المرور
                </Typography>
                <TextField
                  fullWidth
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <LockOutlinedIcon fontSize="small" color="action" />
                      </InputAdornment>
                    ),
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          size="small"
                          onClick={() => setShowPassword((prev) => !prev)}
                          edge="end"
                        >
                          {showPassword ? (
                            <VisibilityOffOutlinedIcon fontSize="small" />
                          ) : (
                            <VisibilityOutlinedIcon fontSize="small" />
                          )}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />
              </Box>

              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <FormControlLabel
                  control={
                    <Checkbox
                      size="small"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                    />
                  }
                  label={<Typography variant="body2">تذكر الجلسة</Typography>}
                />
                <Typography variant="caption" color="text.muted">
                  نسخة داخلية v1.0
                </Typography>
              </Box>
            </Stack>

            <Button
              type="submit"
              variant="contained"
              size="large"
              fullWidth
              startIcon={<LoginIcon />}
              sx={{ py: 1.25 }}
            >
              تسجيل الدخول
            </Button>

            <Divider />

            {/* تنبيه الأمان بدون زر إنشاء حساب */}
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 1,
                bgcolor: 'background.subtle',
                borderRadius: 2,
                p: 1.25,
              }}
            >
              <SecurityOutlinedIcon fontSize="small" color="primary" />
              <Typography variant="caption" color="text.secondary">
                الحسابات تُدار بواسطة الأدمن فقط من لوحة التحكم.
              </Typography>
            </Box>
          </Stack>
        </CardContent>
      </Card>
    </Box>
  );
}

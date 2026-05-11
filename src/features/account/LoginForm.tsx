import { useState } from 'react';
import { Box, Card, CardContent, TextField, Button, Typography, Link, Divider, InputAdornment, IconButton, CircularProgress } from '@mui/material';
import PsychologyIcon from '@mui/icons-material/Psychology';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '../../lib/hooks/useAuth';
import { observer } from 'mobx-react-lite';
import { useNavigate } from 'react-router';
import { toast } from 'react-toastify';

const loginSchema = z.object({
    email: z.string().email('Invalid email address'),
    password: z.string().min(1, 'Password is required')
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default observer(function LoginForm() {
    const { loginMutation } = useAuth();
    const navigate = useNavigate();
    const [showPassword, setShowPassword] = useState(false);

    const { register, handleSubmit, formState: { errors, isValid } } = useForm<LoginFormValues>({
        resolver: zodResolver(loginSchema),
        mode: 'onTouched'
    });

    const onSubmit = (data: LoginFormValues) => {
        loginMutation.mutate(data, {
            onSuccess: () => {
                toast.success('Вітаємо! Вхід виконано успішно.');
            }
        });
    };

    return (
        <Box sx={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            bgcolor: 'background.default',
            px: 2,
            background: 'linear-gradient(135deg, #EEF5FD 0%, #F9F9FB 60%, #FEF5E7 100%)',
        }}>
            <Card elevation={2} sx={{ width: '100%', maxWidth: 440, p: { xs: 1, sm: 2 } }}>
                <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1.5, mb: 1 }}>
                        <Box sx={{ bgcolor: 'primary.main', borderRadius: '50%', p: 1, display: 'flex' }}>
                            <PsychologyIcon sx={{ color: 'white', fontSize: 28 }} />
                        </Box>
                        <Typography variant="h5" sx={{ fontWeight: 700, color: 'primary.main' }}>
                            PsychoSupport
                        </Typography>
                    </Box>
                    <Typography variant="body2" color="text.secondary" align="center" sx={{ mb: 4 }}>
                        Your trusted mental wellness companion
                    </Typography>

                    <Typography variant="h5" sx={{ fontWeight: 700, mb: 0.5 }}>
                        Welcome back
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                        Sign in to continue your wellness journey
                    </Typography>

                    <Box component="form" onSubmit={handleSubmit(onSubmit)} sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                        <TextField
                            {...register('email')}
                            label="Email"
                            type="email"
                            error={!!errors.email}
                            helperText={errors.email?.message}
                            slotProps={{
                                input: {
                                    startAdornment: <InputAdornment position="start"><EmailOutlinedIcon sx={{ color: 'text.secondary', fontSize: 20 }} /></InputAdornment>,
                                }
                            }}
                            fullWidth
                        />
                        <TextField
                            {...register('password')}
                            label="Password"
                            type={showPassword ? 'text' : 'password'}
                            error={!!errors.password}
                            helperText={errors.password?.message}
                            slotProps={{
                                input: {
                                    startAdornment: <InputAdornment position="start"><LockOutlinedIcon sx={{ color: 'text.secondary', fontSize: 20 }} /></InputAdornment>,
                                    endAdornment: (
                                        <InputAdornment position="end">
                                            <IconButton size="small" onClick={() => setShowPassword(p => !p)}>
                                                {showPassword ? <VisibilityOffIcon fontSize="small" /> : <VisibilityIcon fontSize="small" />}
                                            </IconButton>
                                        </InputAdornment>
                                    ),
                                }
                            }}
                            fullWidth
                        />
                        
                        <Button
                            type="submit"
                            variant="contained"
                            size="large"
                            disabled={!isValid || loginMutation.isPending}
                            fullWidth
                            sx={{ py: 1.5, fontSize: '1rem' }}
                        >
                            {loginMutation.isPending ? <CircularProgress size={22} sx={{ color: 'white' }} /> : 'Sign In'}
                        </Button>
                    </Box>

                    <Divider sx={{ my: 3 }}>
                        <Typography variant="body2" color="text.secondary">or</Typography>
                    </Divider>

                    <Typography variant="body2" align="center" color="text.secondary">
                        {"Don't have an account? "}
                        <Link component="button" sx={{ fontWeight: 600 }} underline="hover" color="primary" onClick={() => navigate('/register')}>
                            Create account
                        </Link>
                    </Typography>
                </CardContent>
            </Card>
        </Box>
    );
})

import { Box, Card, CardContent, TextField, Button, Typography, Link, Grid, CircularProgress, InputAdornment, MenuItem } from '@mui/material';
import PersonOutlinedIcon from '@mui/icons-material/PersonOutlined';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import PhoneOutlinedIcon from '@mui/icons-material/PhoneOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import SentimentSatisfiedAltIcon from '@mui/icons-material/SentimentSatisfiedAlt';
import PsychologyIcon from '@mui/icons-material/Psychology';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '../../lib/hooks/useAuth';
import { observer } from 'mobx-react-lite';
import { useNavigate } from 'react-router';
import { PatientType } from '../../lib/api/types';

const registerSchema = z.object({
    firstName: z.string().min(1, 'First name is required'),
    lastName: z.string().min(1, 'Last name is required'),
    age: z.coerce.number().min(1, 'Age must be valid'),
    email: z.string().email('Invalid email address'),
    password: z.string()
        .min(6, 'Password must be at least 6 characters')
        .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{6,}$/, 'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character'),
    role: z.enum(['Patient', 'Doctor']),
    patientType: z.number().optional(),
    phoneNumber: z.string().optional()
});

type RegisterFormValues = z.infer<typeof registerSchema>;

const roles = [
    { value: 'Patient', label: 'Patient', description: 'Seek support & book appointments', icon: <SentimentSatisfiedAltIcon sx={{ fontSize: 32 }} /> },
    { value: 'Doctor', label: 'Doctor', description: 'Offer professional mental health care', icon: <LocalHospitalIcon sx={{ fontSize: 32 }} /> },
] as const;

const patientTypes = [
    { value: PatientType.Standard, label: 'Standard' },
    { value: PatientType.Military, label: 'Military' },
    { value: PatientType.Child, label: 'Child' },
];

export default observer(function RegisterForm() {
    const { registerMutation } = useAuth();
    const navigate = useNavigate();

    const { register, handleSubmit, setValue, watch, control, formState: { errors, isValid } } = useForm<RegisterFormValues>({
        resolver: zodResolver(registerSchema),
        mode: 'onTouched',
        defaultValues: {
            role: 'Patient',
            patientType: PatientType.Standard,
            phoneNumber: ''
        }
    });

    const selectedRole = watch('role');

    const onSubmit = (data: RegisterFormValues) => {
        // Map PatientType to number and handle roles
        const submitData: any = {
            ...data,
            role: data.role === 'Patient' ? 0 : 1, // UserRole enum: Patient=0, Doctor=1
            patientType: data.role === 'Patient' ? Number(data.patientType) : undefined,
            phoneNumber: data.phoneNumber || undefined
        };
        
        registerMutation.mutate(submitData);
    };

    return (
        <Box sx={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            bgcolor: 'background.default',
            px: 2,
            py: 4,
            background: 'linear-gradient(135deg, #EEF5FD 0%, #F9F9FB 60%, #FEF5E7 100%)',
        }}>
            <Card elevation={2} sx={{ width: '100%', maxWidth: 520, p: { xs: 1, sm: 2 } }}>
                <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1.5, mb: 1 }}>
                        <Box sx={{ bgcolor: 'primary.main', borderRadius: '50%', p: 1, display: 'flex' }}>
                            <PsychologyIcon sx={{ color: 'white', fontSize: 28 }} />
                        </Box>
                        <Typography variant="h5" sx={{ fontWeight: 700, color: 'primary.main' }}>PsychoSupport</Typography>
                    </Box>
                    <Typography variant="body2" color="text.secondary" align="center" sx={{ mb: 4 }}>
                        Your trusted mental wellness companion
                    </Typography>

                    <Typography variant="h5" sx={{ fontWeight: 700, mb: 0.5 }}>Create account</Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                        Start your wellness journey today
                    </Typography>

                    <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.secondary', mb: 1.5 }}>
                        I am joining as...
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
                        {roles.map(r => (
                            <Box
                                key={r.value}
                                onClick={() => setValue('role', r.value, { shouldValidate: true })}
                                sx={{
                                    flex: 1,
                                    p: 2.5,
                                    borderRadius: 3,
                                    border: '2px solid',
                                    borderColor: selectedRole === r.value ? 'primary.main' : 'divider',
                                    bgcolor: selectedRole === r.value ? '#EEF5FD' : 'background.paper',
                                    cursor: 'pointer',
                                    position: 'relative',
                                    transition: 'all 0.2s',
                                    '&:hover': { borderColor: 'primary.light', bgcolor: '#F5F9FE' },
                                }}
                            >
                                {selectedRole === r.value && (
                                    <CheckCircleIcon sx={{ position: 'absolute', top: 8, right: 8, color: 'primary.main', fontSize: 20 }} />
                                )}
                                <Box sx={{ color: selectedRole === r.value ? 'primary.main' : 'text.secondary', mb: 1 }}>
                                    {r.icon}
                                </Box>
                                <Typography variant="body1" sx={{ fontWeight: 700 }}>{r.label}</Typography>
                                <Typography variant="caption" color="text.secondary">{r.description}</Typography>
                            </Box>
                        ))}
                    </Box>

                    <Box component="form" onSubmit={handleSubmit(onSubmit)} sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                        {selectedRole === 'Patient' && (
                            <Controller
                                name="patientType"
                                control={control}
                                render={({ field }) => (
                                    <TextField
                                        {...field}
                                        select
                                        label="Patient Type"
                                        fullWidth
                                        sx={{ mb: 1 }}
                                    >
                                        {patientTypes.map((option) => (
                                            <MenuItem key={option.value} value={option.value}>
                                                {option.label}
                                            </MenuItem>
                                        ))}
                                    </TextField>
                                )}
                            />
                        )}

                        <Grid container spacing={2}>
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    {...register('firstName')}
                                    label="First name"
                                    error={!!errors.firstName}
                                    helperText={errors.firstName?.message}
                                    slotProps={{
                                        input: {
                                            startAdornment: <InputAdornment position="start"><PersonOutlinedIcon sx={{ color: 'text.secondary', fontSize: 20 }} /></InputAdornment>
                                        }
                                    }}
                                    fullWidth
                                />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    {...register('lastName')}
                                    label="Last name"
                                    error={!!errors.lastName}
                                    helperText={errors.lastName?.message}
                                    fullWidth
                                />
                            </Grid>
                        </Grid>
                        <TextField
                            {...register('age')}
                            label="Age"
                            type="number"
                            error={!!errors.age}
                            helperText={errors.age?.message}
                            fullWidth
                        />
                        <TextField
                            {...register('phoneNumber')}
                            label="Phone Number"
                            error={!!errors.phoneNumber}
                            helperText={errors.phoneNumber?.message}
                            slotProps={{
                                input: {
                                    startAdornment: <InputAdornment position="start"><PhoneOutlinedIcon sx={{ color: 'text.secondary', fontSize: 20 }} /></InputAdornment>
                                }
                            }}
                            fullWidth
                        />
                        <TextField
                            {...register('email')}
                            label="Email address"
                            type="email"
                            error={!!errors.email}
                            helperText={errors.email?.message}
                            slotProps={{
                                input: {
                                    startAdornment: <InputAdornment position="start"><EmailOutlinedIcon sx={{ color: 'text.secondary', fontSize: 20 }} /></InputAdornment>
                                }
                            }}
                            fullWidth
                        />
                        <TextField
                            {...register('password')}
                            label="Password"
                            type="password"
                            error={!!errors.password}
                            helperText={errors.password?.message}
                            slotProps={{
                                input: {
                                    startAdornment: <InputAdornment position="start"><LockOutlinedIcon sx={{ color: 'text.secondary', fontSize: 20 }} /></InputAdornment>
                                }
                            }}
                            fullWidth
                        />
                        <Button
                            type="submit"
                            variant="contained"
                            size="large"
                            disabled={!isValid || registerMutation.isPending}
                            fullWidth
                            sx={{ py: 1.5, fontSize: '1rem' }}
                        >
                            {registerMutation.isPending ? <CircularProgress size={22} sx={{ color: 'white' }} /> : 'Create Account'}
                        </Button>
                    </Box>

                    <Typography variant="body2" align="center" color="text.secondary" sx={{ mt: 3 }}>
                        Already have an account?{' '}
                        <Link component="button" sx={{ fontWeight: 600 }} underline="hover" color="primary" onClick={() => navigate('/login')}>
                            Sign in
                        </Link>
                    </Typography>
                </CardContent>
            </Card>
        </Box>
    );
})

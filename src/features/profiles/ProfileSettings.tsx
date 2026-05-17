import { useState, useRef } from 'react';
import { Box, Container, Typography, Card, CardContent, TextField, Button, Avatar, Accordion, AccordionSummary, AccordionDetails, Grid, CircularProgress, Breadcrumbs, IconButton } from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import HomeIcon from '@mui/icons-material/Home';
import CameraAltIcon from '@mui/icons-material/CameraAlt';
import LockIcon from '@mui/icons-material/Lock';
import { useAuth } from '../../lib/hooks/useAuth';
import { useMutation } from '@tanstack/react-query';
import agent from '../../lib/api/agent';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

const profileSchema = z.object({
    firstName: z.string().min(1, 'First name is required'),
    lastName: z.string().min(1, 'Last name is required'),
    phone: z.string().optional(),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

export default function ProfileSettings() {
  const { userQuery } = useAuth();
  const navigate = useNavigate();
  const currentUser = userQuery.data;
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [passwords, setPasswords] = useState({ old: '', new: '', confirm: '' });

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<ProfileFormValues>({
      resolver: zodResolver(profileSchema),
      defaultValues: {
          firstName: currentUser?.firstName || '',
          lastName: currentUser?.lastName || '',
          phone: '',
      }
  });

  const uploadPhotoMutation = useMutation({
      mutationFn: (file: Blob) => agent.Users.uploadPhoto(currentUser!.id, file),
      onSuccess: () => {
          toast.success('Photo uploaded successfully!');
          userQuery.refetch();
      }
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
          uploadPhotoMutation.mutate(file);
      }
  };

  const updateProfileMutation = useMutation({
      mutationFn: (data: ProfileFormValues) => agent.Users.update(currentUser?.id as string, data),
      onSuccess: () => {
          toast.success('Profile updated successfully!');
          userQuery.refetch();
      }
  });

  const onSubmit = (data: ProfileFormValues) => {
      if (!currentUser?.id) return;
      updateProfileMutation.mutate(data);
  };

  const changePasswordMutation = useMutation({
      mutationFn: (data: any) => agent.Users.changePassword(currentUser!.id, data),
      onSuccess: () => {
          toast.success('Password changed successfully!');
          setPasswords({ old: '', new: '', confirm: '' });
      }
  });

  const handleChangePassword = () => {
    if (!passwords.old) { toast.error('Enter your current password.'); return; }
    
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{6,}$/;
    if (!passwordRegex.test(passwords.new)) { 
        toast.error('New password must contain at least 6 characters, one uppercase, one lowercase, one number, and one special character.'); 
        return; 
    }
    
    if (passwords.new !== passwords.confirm) { toast.error('Passwords do not match.'); return; }
    
    changePasswordMutation.mutate({ currentPassword: passwords.old, newPassword: passwords.new });
  };

  if (userQuery.isLoading) return <CircularProgress />;

  return (
    <Container maxWidth="sm" sx={{ py: 4 }}>
      <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />} sx={{ mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: 'text.secondary', cursor: 'pointer' }} onClick={() => navigate('/dashboard')}>
          <HomeIcon fontSize="small" />
          <Typography variant="body2">Home</Typography>
        </Box>
        <Typography variant="body2" color="primary" sx={{ fontWeight: 600 }}>Profile Settings</Typography>
      </Breadcrumbs>

      <Typography variant="h4" sx={{ fontWeight: 700, mb: 4 }}>Profile Settings</Typography>

      <Card elevation={1} sx={{ borderRadius: 4 }}>
        <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
          <Box sx={{ display: 'flex', justifyContent: 'center', mb: 4 }}>
            <Box sx={{ position: 'relative' }}>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                style={{ display: 'none' }}
                accept="image/*"
              />
              <Avatar 
                src={currentUser?.photoUrl} 
                sx={{ 
                  width: 100, 
                  height: 100, 
                  border: '3px solid', 
                  borderColor: 'primary.light', 
                  fontSize: '2rem', 
                  bgcolor: 'primary.main',
                  opacity: uploadPhotoMutation.isPending ? 0.5 : 1
                }}
              >
                {uploadPhotoMutation.isPending ? (
                  <CircularProgress size={40} color="inherit" />
                ) : (
                  `${currentUser?.firstName?.[0] || ''}${currentUser?.lastName?.[0] || ''}`.toUpperCase()
                )}
              </Avatar>
              <IconButton 
                size="small" 
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadPhotoMutation.isPending}
                sx={{ 
                  position: 'absolute', 
                  bottom: 0, 
                  right: 0, 
                  bgcolor: 'primary.main', 
                  color: 'white', 
                  border: '2px solid white', 
                  '&:hover': { bgcolor: 'primary.dark' }, 
                  width: 32, 
                  height: 32 
                }}
              >
                <CameraAltIcon sx={{ fontSize: 16 }} />
              </IconButton>
            </Box>
          </Box>

          <Typography variant="h6" sx={{ fontWeight: 700, mb: 2.5 }}>Personal Information</Typography>
          <Box component="form" onSubmit={handleSubmit(onSubmit)} sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <TextField {...register('firstName')} label="First name" fullWidth error={!!errors.firstName} helperText={errors.firstName?.message} />
              </Grid>
              <Grid item xs={6}>
                <TextField {...register('lastName')} label="Last name" fullWidth error={!!errors.lastName} helperText={errors.lastName?.message} />
              </Grid>
            </Grid>
            <TextField {...register('phone')} label="Phone number" fullWidth />
            <TextField label="Email address" value={currentUser?.email || ''} disabled fullWidth helperText="Email cannot be changed" />
            <Button type="submit" variant="contained" size="large" disabled={isSubmitting || updateProfileMutation.isPending} fullWidth sx={{ mt: 1, py: 1.5, fontSize: '1rem' }}>
                {updateProfileMutation.isPending ? <CircularProgress size={22} sx={{ color: 'white' }} /> : 'Save Changes'}
            </Button>
          </Box>

          <Accordion sx={{ mt: 3, borderRadius: '12px !important', border: '1px solid', borderColor: 'divider', '&:before': { display: 'none' }, boxShadow: 'none' }}>
            <AccordionSummary expandIcon={<ExpandMoreIcon />} sx={{ borderRadius: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <LockIcon sx={{ color: 'primary.main', fontSize: 20 }} />
                <Typography variant="body1" sx={{ fontWeight: 600 }}>Change Password</Typography>
              </Box>
            </AccordionSummary>
            <AccordionDetails sx={{ pt: 0, pb: 2.5, px: 2.5 }}>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <TextField label="Current password" type="password" value={passwords.old} onChange={e => setPasswords(p => ({ ...p, old: e.target.value }))} fullWidth />
                <TextField label="New password" type="password" value={passwords.new} onChange={e => setPasswords(p => ({ ...p, new: e.target.value }))} fullWidth />
                <TextField label="Confirm new password" type="password" value={passwords.confirm} onChange={e => setPasswords(p => ({ ...p, confirm: e.target.value }))} fullWidth />
                <Button variant="outlined" onClick={handleChangePassword} disabled={changePasswordMutation.isPending} fullWidth>
                  {changePasswordMutation.isPending ? <CircularProgress size={20} /> : 'Update Password'}
                </Button>
              </Box>
            </AccordionDetails>
          </Accordion>
        </CardContent>
      </Card>
    </Container>
  )
}

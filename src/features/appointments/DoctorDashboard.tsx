import { useState } from 'react';
import { Box, Container, Typography, Card, CardContent, Grid, Avatar, Chip, Button, CircularProgress } from '@mui/material';
import TodayIcon from '@mui/icons-material/Today';
import StarIcon from '@mui/icons-material/Star';
import GroupIcon from '@mui/icons-material/Group';
import Rating from '@mui/material/Rating';
import ChatIcon from '@mui/icons-material/Chat';
import ScienceIcon from '@mui/icons-material/Science';
import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined';
import { useAuth } from '../../lib/hooks/useAuth';
import { useAppointments } from '../../lib/hooks/useAppointments';
import { useNavigate } from 'react-router';
import ScheduleSettings from '../doctor-availabilities/ScheduleSettings';
import CertificateManager from '../doctor-certificates/CertificateManager';
import DoctorServicesManager from '../doctor-services/DoctorServicesManager';
import { useQuery } from '@tanstack/react-query';
import agent from '../../lib/api/agent';
import PatientTestsDialog from './PatientTestsDialog';
import { toast } from 'react-toastify';

export default function DoctorDashboard() {
  const { userQuery } = useAuth();
  const navigate = useNavigate();
  const currentUser = userQuery.data;

  // Real Profile ID from backend
  const doctorProfileId = currentUser?.doctorProfileId; 

  const { doctorAppointmentsQuery, cancelAppointmentMutation } = useAppointments(undefined, doctorProfileId!);
  const appointments = doctorAppointmentsQuery.data || [];
  
  const handleCancel = (id: string) => {
    if (window.confirm('Cancel this appointment?')) {
        cancelAppointmentMutation.mutate(id, {
            onSuccess: () => toast.success('Appointment cancelled.')
        });
    }
  };

  const [selectedPatient, setSelectedPatient] = useState<any | null>(null);

  const { data: myPatients = [] } = useQuery({
    queryKey: ['doctorPatients', doctorProfileId],
    queryFn: () => agent.Patients.getAll(new URLSearchParams({ doctorProfileId: doctorProfileId! })),
    enabled: !!doctorProfileId
  });

  const { data: doctorProfile } = useQuery({
    queryKey: ['doctorProfile', doctorProfileId],
    queryFn: () => agent.Doctors.getById(doctorProfileId!),
    enabled: !!doctorProfileId
  });

  // A simplistic mock for today's appts since real filtering would use dates
  const todayAppts = appointments.filter((a: any) => a.status === 'Scheduled' || a.status === 'Completed');

  if (userQuery.isLoading || doctorAppointmentsQuery.isLoading) return <CircularProgress />;

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h4" sx={{ fontWeight: 700, mb: 0.5 }}>
        Dr. {currentUser?.firstName} {currentUser?.lastName}
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        Here's your practice overview for today.
      </Typography>

      <Grid container spacing={2} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={4}>
          <Card elevation={1} sx={{ borderRadius: 4 }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Box sx={{ bgcolor: '#EEF5FD', p: 1.5, borderRadius: 3, color: 'primary.main', display: 'flex' }}><TodayIcon /></Box>
                <Box>
                  <Typography variant="h4" sx={{ fontWeight: 700 }} color="primary">{todayAppts.length}</Typography>
                  <Typography variant="body2" color="text.secondary">Appointments Today</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={4}>
          <Card elevation={1} sx={{ borderRadius: 4 }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Box sx={{ bgcolor: '#FEF5E7', p: 1.5, borderRadius: 3, color: 'secondary.main', display: 'flex' }}><StarIcon /></Box>
                <Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Typography variant="h4" sx={{ fontWeight: 700 }} color="secondary.dark">{doctorProfile?.averageRating || 0}</Typography>
                    <Rating value={doctorProfile?.averageRating || 0} readOnly size="small" precision={0.1} />
                  </Box>
                  <Typography variant="body2" color="text.secondary">Average Rating</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={4}>
          <Card elevation={1} sx={{ borderRadius: 4 }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Box sx={{ bgcolor: '#E8F5E9', p: 1.5, borderRadius: 3, color: 'success.main', display: 'flex' }}><GroupIcon /></Box>
                <Box>
                  <Typography variant="h4" sx={{ fontWeight: 700 }} color="success.main">{myPatients.length}</Typography>
                  <Typography variant="body2" color="text.secondary">Active Patients</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <Card elevation={1} sx={{ borderRadius: 4 }}>
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h5" sx={{ fontWeight: 700, mb: 3 }}>Today's Appointments</Typography>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  {todayAppts.length === 0 && (
                    <Box sx={{ py: 4, textAlign: 'center' }}>
                      <TodayIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 1 }} />
                      <Typography color="text.secondary">No appointments today</Typography>
                    </Box>
                  )}
                  {todayAppts.map((appt: any) => (
                    <Card key={appt.id} variant="outlined" sx={{ borderRadius: 3 }}>
                      <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 2 }}>
                          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                            <Avatar src={appt.patientAvatar} sx={{ bgcolor: 'primary.light' }}>{appt.patientName?.[0]}</Avatar>
                            <Box>
                              <Typography variant="body1" sx={{ fontWeight: 700 }}>{appt.patientName}</Typography>
                              <Typography variant="body2" color="text.secondary">
                                {appt.service} &bull; {appt.dateTime}
                              </Typography>
                            </Box>
                          </Box>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Chip label={appt.status} size="small" color={appt.status === 'Scheduled' ? 'primary' : appt.status === 'Completed' ? 'success' : 'default'} />
                            {appt.status === 'Scheduled' && (
                                <Button 
                                    variant="outlined" 
                                    color="error" 
                                    size="small" 
                                    startIcon={<CancelOutlinedIcon fontSize="small" />} 
                                    onClick={() => handleCancel(appt.id)}
                                >
                                    Cancel
                                </Button>
                            )}
                            <Button variant="contained" size="small" startIcon={<ChatIcon fontSize="small" />} onClick={() => navigate('/chat')}>
                              Open Chat
                            </Button>
                          </Box>
                        </Box>
                      </CardContent>
                    </Card>
                  ))}
                </Box>
              </CardContent>
            </Card>

            <Card elevation={1} sx={{ borderRadius: 4 }}>
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h5" sx={{ fontWeight: 700, mb: 3 }}>My Patients</Typography>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  {myPatients.length === 0 && (
                    <Box sx={{ py: 4, textAlign: 'center' }}>
                      <GroupIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 1 }} />
                      <Typography color="text.secondary">You have no assigned patients yet.</Typography>
                    </Box>
                  )}
                  {myPatients.map((p: any) => (
                    <Card key={p.id} variant="outlined" sx={{ borderRadius: 3 }}>
                      <CardContent sx={{ p: 2 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
                          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                            <Avatar sx={{ bgcolor: 'secondary.light' }}>{p.firstName?.[0]}</Avatar>
                            <Box>
                              <Typography variant="body1" sx={{ fontWeight: 600 }}>{p.firstName} {p.lastName}</Typography>
                              <Typography variant="body2" color="text.secondary">Age: {p.age} years</Typography>
                            </Box>
                          </Box>
                          <Button variant="outlined" size="small" startIcon={<ScienceIcon />} onClick={() => setSelectedPatient(p)}>
                            View Tests
                          </Button>
                        </Box>
                      </CardContent>
                    </Card>
                  ))}
                </Box>
              </CardContent>
            </Card>
          </Box>
        </Grid>
        <Grid item xs={12} md={4}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <Card elevation={1} sx={{ borderRadius: 4 }}>
              <CardContent sx={{ p: 3 }}>
                <ScheduleSettings doctorProfileId={doctorProfileId!} />
              </CardContent>
            </Card>
            <Card elevation={1} sx={{ borderRadius: 4 }}>
              <CardContent sx={{ p: 3 }}>
                <CertificateManager doctorProfileId={doctorProfileId!} />
              </CardContent>
            </Card>
            <Card elevation={1} sx={{ borderRadius: 4 }}>
              <CardContent sx={{ p: 3 }}>
                <DoctorServicesManager doctorProfileId={doctorProfileId!} />
              </CardContent>
            </Card>
          </Box>
        </Grid>
      </Grid>
      <PatientTestsDialog patient={selectedPatient} open={!!selectedPatient} onClose={() => setSelectedPatient(null)} />
    </Container>
  )
}

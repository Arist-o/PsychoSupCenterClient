import { useState } from 'react';
import { Box, Container, Typography, Card, CardContent, Tabs, Tab, Avatar, Chip, Button, Rating, Breadcrumbs, Grid, LinearProgress, CircularProgress, Dialog, DialogTitle, DialogContent, DialogActions, TextField, FormControlLabel, Checkbox } from '@mui/material';
import WorkspacePremiumIcon from '@mui/icons-material/WorkspacePremium';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import HomeIcon from '@mui/icons-material/Home';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import PersonIcon from '@mui/icons-material/Person';
import SchoolIcon from '@mui/icons-material/School';
import WorkHistoryIcon from '@mui/icons-material/WorkHistory';
import RateReviewIcon from '@mui/icons-material/RateReview';
import { useParams, useNavigate } from 'react-router';
import { useDoctor } from '../../lib/hooks/useDoctors';
import BookAppointmentDialog from '../appointments/BookAppointmentDialog';
import { useQuery, useMutation } from '@tanstack/react-query';
import agent from '../../lib/api/agent';
import { toast } from 'react-toastify';
import { useAuth } from '../../lib/hooks/useAuth';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function DoctorProfile() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [tab, setTab] = useState(0);
  const [bookOpen, setBookOpen] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [certModalOpen, setCertModalOpen] = useState(false);
  const [selectedCertUrl, setSelectedCertUrl] = useState('');

  const { userQuery } = useAuth();
  const currentUser = userQuery.data;
  const isAdmin = currentUser?.role?.toLowerCase() === 'admin';

  const { doctorQuery } = useDoctor(id || '');

  const { data: availabilities = [], isLoading: loadingAvailabilities } = useQuery({
      queryKey: ['doctorAvailabilities', id],
      queryFn: () => agent.DoctorAvailabilities.getByDoctorId(id!),
      enabled: !!id
  });

  const { data: reviews = [], refetch: refetchReviews } = useQuery({
      queryKey: ['doctorReviews', id],
      queryFn: () => agent.Reviews.getByDoctorId(id!),
      enabled: !!id
  });

  const getAvailabilitiesForDay = (day: string) => {
      const dayMap: Record<string, number> = { 
          'Sun': 0, 
          'Mon': 1, 
          'Tue': 2, 
          'Wed': 3, 
          'Thu': 4, 
          'Fri': 5, 
          'Sat': 6 
      };
      const targetDay = dayMap[day];
      return availabilities.filter((a: any) => a.dayOfWeek === targetDay);
  };

  const [rating, setRating] = useState<number | null>(5);
  const [comment, setComment] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);

  const createReviewMutation = useMutation({
      mutationFn: () => agent.Reviews.create({
          doctorProfileId: id!,
          patientProfileId: currentUser?.patientProfileId!,
          appointmentId: undefined,
          rating: rating || 5,
          comment,
          isAnonymous
      }),
      onSuccess: () => {
          toast.success("Review submitted!");
          setReviewOpen(false);
          refetchReviews();
          setComment('');
          setRating(5);
          setIsAnonymous(false);
      }
  });

  const handleSubmitReview = () => {
      createReviewMutation.mutate();
  };

  if (doctorQuery.isLoading) return <CircularProgress />;
  if (!doctorQuery.data) return <Typography>Doctor not found</Typography>;

  const doctor: any = doctorQuery.data;
  const doctorReviews = reviews;

  const totalReviews = doctorReviews.length;
  const avgRating = totalReviews > 0 ? doctorReviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews : 0;
  const starCounts = [5, 4, 3, 2, 1].map(star => doctorReviews.filter(r => r.rating === star).length);

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />} sx={{ mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: 'text.secondary', cursor: 'pointer' }} onClick={() => navigate('/doctors')}>
          <HomeIcon fontSize="small" />
          <Typography variant="body2">Find a Doctor</Typography>
        </Box>
        <Typography variant="body2" color="primary" sx={{ fontWeight: 600 }}>
          Dr. {doctor.firstName} {doctor.lastName}
        </Typography>
      </Breadcrumbs>

      <Card elevation={1} sx={{ borderRadius: 4, mb: 3, background: 'linear-gradient(135deg, #EEF5FD 0%, #F9F9FB 100%)' }}>
        <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
          <Box sx={{ display: 'flex', gap: { xs: 2, sm: 4 }, alignItems: 'flex-start', flexWrap: { xs: 'wrap', sm: 'nowrap' } }}>
            <Avatar src={doctor.photoUrl} sx={{ width: { xs: 96, sm: 120 }, height: { xs: 96, sm: 120 }, border: '4px solid white', boxShadow: '0 4px 20px rgba(74,144,226,0.2)', bgcolor: 'primary.light' }}>
              {doctor.firstName?.[0]}
            </Avatar>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography variant="h4" sx={{ fontWeight: 700 }}>
                Dr. {doctor.firstName} {doctor.lastName}
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mt: 1, mb: 1.5 }}>
                {(doctor.specializations || []).map((s: any) => (
                  <Chip key={s.id || s} label={s.name || s} color="primary" size="small" />
                ))}
              </Box>
              <Typography variant="body1" color="text.secondary" sx={{ mb: 2, maxWidth: 600 }}>
                {doctor.bio || 'No biography available.'}
              </Typography>
              <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap', mb: 2.5 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                  <WorkHistoryIcon sx={{ fontSize: 18, color: 'primary.main' }} />
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>{doctor.experienceYears || 0} years experience, {doctor.age} years old</Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                  <SchoolIcon sx={{ fontSize: 18, color: 'primary.main' }} />
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>Since {doctor.careerStart || 'N/A'}</Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                  <PersonIcon sx={{ fontSize: 18, color: 'primary.main' }} />
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>{totalReviews} reviews</Typography>
                </Box>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
                <Rating value={avgRating} readOnly precision={0.1} />
                <Typography variant="body1" sx={{ fontWeight: 700 }}>{avgRating.toFixed(1)}/5</Typography>
                <Button variant="contained" size="large" startIcon={<CalendarMonthIcon />} onClick={() => setBookOpen(true)}>
                  Book Appointment
                </Button>
              </Box>
            </Box>
          </Box>
        </CardContent>
      </Card>

      <Box sx={{ position: 'sticky', top: 64, bgcolor: 'background.default', zIndex: 10, pb: 1 }}>
        <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ bgcolor: 'background.paper', borderRadius: 3, px: 2, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }} variant="scrollable" scrollButtons="auto">
          <Tab label="Services" />
          <Tab label="Schedule" />
          <Tab label="Certificates" />
          <Tab label="Reviews" />
        </Tabs>
      </Box>

      <Box sx={{ pt: 3 }}>
        {tab === 0 && (
          <Card elevation={1} sx={{ borderRadius: 4 }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h5" sx={{ fontWeight: 700, mb: 2 }}>Services & Pricing</Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                {(doctor.services || []).map((service: any) => (
                  <Box key={service.id} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 2, borderRadius: 3, border: '1px solid', borderColor: 'divider', flexWrap: 'wrap', gap: 1 }}>
                    <Box>
                      <Typography variant="body1" sx={{ fontWeight: 600 }}>{service.serviceName}</Typography>
                      <Typography variant="body2" color="text.secondary">{service.durationMinutes || 60} min session</Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Typography variant="h6" sx={{ fontWeight: 700 }} color="primary">₴{service.price}</Typography>
                      <Button variant="outlined" size="small" onClick={() => setBookOpen(true)}>Book</Button>
                    </Box>
                  </Box>
                ))}
              </Box>
            </CardContent>
          </Card>
        )}

        {tab === 1 && (
          <Card elevation={1} sx={{ borderRadius: 4 }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h5" sx={{ fontWeight: 700, mb: 3 }}>Weekly Availability</Typography>
              {loadingAvailabilities ? <CircularProgress /> : (
                <Box sx={{ display: 'flex', gap: 1.5, overflowX: 'auto', pb: 1 }}>
                  {DAYS.map(day => {
                    const daySlots = getAvailabilitiesForDay(day);
                    return (
                      <Box key={day} sx={{ minWidth: 120, flex: 1 }}>
                        <Box sx={{ bgcolor: 'primary.main', px: 1.5, py: 1, borderRadius: '12px 12px 0 0', textAlign: 'center' }}>
                          <Typography variant="body2" sx={{ fontWeight: 700 }} color="white">{day}</Typography>
                        </Box>
                        <Box sx={{ border: '1px solid', borderColor: 'divider', borderTop: 'none', borderRadius: '0 0 12px 12px', p: 1, minHeight: 120, display: 'flex', flexDirection: 'column', gap: 0.75 }}>
                          {daySlots.length === 0 ? (
                            <Typography variant="caption" color="text.disabled" sx={{ p: 1, textAlign: 'center', display: 'block' }}>No slots</Typography>
                          ) : (
                            daySlots.map(slot => (
                              <Chip 
                                key={slot.id} 
                                label={`${slot.startTime.substring(0, 5)} - ${slot.endTime.substring(0, 5)}`} 
                                size="small" 
                                color="primary" 
                                variant="outlined" 
                                sx={{ fontSize: '0.7rem' }}
                              />
                            ))
                          )}
                        </Box>
                      </Box>
                    );
                  })}
                </Box>
              )}
              <Box sx={{ mt: 3, textAlign: 'center' }}>
                <Button variant="contained" startIcon={<CalendarMonthIcon />} onClick={() => setBookOpen(true)}>
                  Book Appointment
                </Button>
              </Box>
            </CardContent>
          </Card>
        )}

        {tab === 2 && (
          <Card elevation={1} sx={{ borderRadius: 4 }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h5" sx={{ fontWeight: 700, mb: 2.5 }}>Certificates & Qualifications</Typography>
              <Grid container spacing={2}>
                {(doctor.certificates || []).map((cert: any) => (
                  <Grid item key={cert.id} xs={12} sm={6} md={4}>
                    <Card variant="outlined" sx={{ borderRadius: 3, '&:hover': { borderColor: 'primary.main' }, transition: 'all 0.2s', cursor: 'pointer' }} onClick={() => { if(cert.certificateUrl) { setSelectedCertUrl(cert.certificateUrl); setCertModalOpen(true); } }}>
                      <CardContent sx={{ p: 2.5, textAlign: 'center' }}>
                        {cert.certificateUrl ? (
                            <Box component="img" src={cert.certificateUrl} alt={cert.name} sx={{ width: '100%', height: 120, objectFit: 'cover', borderRadius: 2, mb: 1 }} />
                        ) : (
                            <WorkspacePremiumIcon sx={{ fontSize: 40, color: 'secondary.main', mb: 1 }} />
                        )}
                        <Typography variant="body1" sx={{ fontWeight: 700, mb: 0.5 }}>{cert.name}</Typography>
                        <Typography variant="body2" color="text.secondary">{cert.issuer}</Typography>
                        <Chip label={cert.year} size="small" sx={{ mt: 1 }} color="primary" variant="outlined" />
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            </CardContent>
          </Card>
        )}

        {tab === 3 && (
          <Card elevation={1} sx={{ borderRadius: 4 }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Typography variant="h5" sx={{ fontWeight: 700 }}>Patient Reviews</Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Rating value={avgRating} readOnly size="small" precision={0.1} />
                    <Typography variant="body2" color="text.secondary">({totalReviews})</Typography>
                  </Box>
                </Box>
                <Button variant="outlined" startIcon={<RateReviewIcon />} onClick={() => setReviewOpen(true)}>
                  Write Review
                </Button>
              </Box>

              <Box sx={{ mb: 3, p: 2.5, bgcolor: '#EEF5FD', borderRadius: 3 }}>
                {[5, 4, 3, 2, 1].map((star, index) => (
                  <Box key={star} sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 0.75 }}>
                    <Typography variant="body2" sx={{ width: 16 }}>{star}</Typography>
                    <LinearProgress variant="determinate" value={totalReviews > 0 ? (starCounts[index] / totalReviews) * 100 : 0} sx={{ flex: 1, height: 8, borderRadius: 4, bgcolor: '#C8DFF8', '& .MuiLinearProgress-bar': { bgcolor: '#4A90E2', borderRadius: 4 } }} />
                    <Typography variant="caption" sx={{ width: 24, textAlign: 'right' }}>{starCounts[index]}</Typography>
                  </Box>
                ))}
              </Box>

              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {doctorReviews.length === 0 && <Typography color="text.secondary">No reviews available yet.</Typography>}
                {doctorReviews.map((review: any) => (
                  <Card key={review.id} variant="outlined" sx={{ borderRadius: 3 }}>
                    <CardContent sx={{ p: 2.5 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                          <Avatar sx={{ width: 36, height: 36, bgcolor: 'primary.light', fontSize: '0.8rem' }}>
                            {review.isAnonymous ? 'A' : (review.patientName?.[0] || 'U')}
                          </Avatar>
                          <Box>
                            <Typography variant="body2" sx={{ fontWeight: 600 }}>
                              {review.isAnonymous ? 'Anonymous Patient' : review.patientName}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">{new Date(review.createdAt).toLocaleDateString()}</Typography>
                          </Box>
                        </Box>
                        <Rating value={review.rating} readOnly size="small" />
                      </Box>
                      <Typography variant="body2" color="text.secondary">{review.comment}</Typography>
                    </CardContent>
                  </Card>
                ))}
              </Box>
            </CardContent>
          </Card>
        )}
      </Box>

      {!isAdmin && <BookAppointmentDialog doctor={doctor} open={bookOpen} onClose={() => setBookOpen(false)} />}
      
      <Dialog open={reviewOpen} onClose={() => setReviewOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ pb: 1, fontWeight: 700 }}>Write a Review</DialogTitle>
        <DialogContent sx={{ pt: 2 }}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                How was your experience with Dr. {doctor.lastName}?
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                <Typography component="legend">Rating</Typography>
                <Rating
                    value={rating}
                    onChange={(_, newValue) => {
                        setRating(newValue);
                    }}
                    size="large"
                />
            </Box>
            <TextField
                label="Your feedback"
                multiline
                rows={4}
                fullWidth
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                sx={{ mb: 2 }}
            />
            <FormControlLabel
                control={<Checkbox checked={isAnonymous} onChange={(e) => setIsAnonymous(e.target.checked)} />}
                label="Post anonymously"
            />
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
            <Button onClick={() => setReviewOpen(false)}>Cancel</Button>
            <Button variant="contained" onClick={handleSubmitReview} disabled={createReviewMutation.isPending || !rating}>
                {createReviewMutation.isPending ? <CircularProgress size={24} color="inherit" /> : 'Submit Review'}
            </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={certModalOpen} onClose={() => setCertModalOpen(false)} maxWidth="md" fullWidth>
        <DialogContent sx={{ p: 0, position: 'relative', bgcolor: 'black', display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 300 }}>
           <Button onClick={() => setCertModalOpen(false)} sx={{ position: 'absolute', top: 8, right: 8, color: 'white', bgcolor: 'rgba(0,0,0,0.5)', minWidth: 'auto', p: 1, borderRadius: '50%', '&:hover': { bgcolor: 'rgba(0,0,0,0.7)' } }}>
             ✕
           </Button>
           {selectedCertUrl && <Box component="img" src={selectedCertUrl} alt="Certificate" sx={{ maxWidth: '100%', maxHeight: '85vh', objectFit: 'contain' }} />}
        </DialogContent>
      </Dialog>
    </Container>
  )
}

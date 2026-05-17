import { useState } from 'react';
import { Box, Container, Typography, Card, CardContent, TextField, InputAdornment, Chip, Button, Avatar, Rating, Grid, Skeleton, Divider } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import HomeIcon from '@mui/icons-material/Home';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import RateReviewOutlinedIcon from '@mui/icons-material/RateReviewOutlined';
import WorkHistoryIcon from '@mui/icons-material/WorkHistory';
import Breadcrumbs from '@mui/material/Breadcrumbs';
import { useNavigate } from 'react-router';
import { useDoctors, useDoctorSpecializations } from '../../lib/hooks/useDoctors';
import BookAppointmentDialog from '../appointments/BookAppointmentDialog';
import { useAuth } from '../../lib/hooks/useAuth';

export default function DoctorsCatalog() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [selectedSpec, setSelectedSpec] = useState<string | null>(null);
  
  const [selectedDoctorForBooking, setSelectedDoctorForBooking] = useState<any | null>(null);
  const [bookOpen, setBookOpen] = useState(false);

  const { doctorsQuery } = useDoctors();
  const { specializationsQuery } = useDoctorSpecializations();
  const { userQuery } = useAuth();
  
  const isAdmin = userQuery.data?.role?.toLowerCase() === 'admin';

  const handleBook = (doctor: any) => {
    setSelectedDoctorForBooking(doctor);
    setBookOpen(true);
  };

  const loading = doctorsQuery.isLoading || specializationsQuery.isLoading;
  const doctors = doctorsQuery.data || [];
  const allSpecializations = Array.from(new Set(doctors.flatMap(d => d.specializations || [])));

  const filtered = doctors.filter(d => {
    const matchSearch =
      `${d.firstName} ${d.lastName}`.toLowerCase().includes(search.toLowerCase()) ||
      (d.specializations || []).some((s: any) => s.name.toLowerCase().includes(search.toLowerCase()));
    const matchSpec = !selectedSpec || (d.specializations || []).some((s: any) => s.name === selectedSpec);
    return matchSearch && matchSpec;
  });

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />} sx={{ mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: 'text.secondary', cursor: 'pointer' }} onClick={() => navigate('/dashboard')}>
          <HomeIcon fontSize="small" />
          <Typography variant="body2">Home</Typography>
        </Box>
        <Typography variant="body2" color="primary" sx={{ fontWeight: 600 }}>Find a Doctor</Typography>
      </Breadcrumbs>

      <Typography variant="h4" sx={{ fontWeight: 700 , mb: 0.5}}>Our Specialists</Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        Find the right mental health professional for your needs.
      </Typography>

      <Card elevation={1} sx={{ borderRadius: 4, mb: 4, p: 0 }}>
        <CardContent sx={{ p: 3 }}>
          <TextField
            fullWidth
            placeholder="Search by name or specialization..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ color: 'text.secondary' }} />
                  </InputAdornment>
                ),
              }
            }}
            sx={{ mb: 2 }}
          />
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            <Chip
              label="All"
              color={selectedSpec === null ? 'primary' : 'default'}
              onClick={() => setSelectedSpec(null)}
              clickable
            />
            {allSpecializations.map((spec: any) => (
              <Chip
                key={spec.id || spec}
                label={spec.name || spec}
                color={selectedSpec === (spec.name || spec) ? 'primary' : 'default'}
                variant={selectedSpec === (spec.name || spec) ? 'filled' : 'outlined'}
                onClick={() => setSelectedSpec(selectedSpec === (spec.name || spec) ? null : (spec.name || spec))}
                clickable
              />
            ))}
          </Box>
        </CardContent>
      </Card>

      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        {filtered.length} specialist{filtered.length !== 1 ? 's' : ''} found
      </Typography>

      <Grid container spacing={3}>
        {loading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <Grid item key={i} xs={12} sm={6} lg={4}>
              <Card elevation={1} sx={{ borderRadius: 4 }}>
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', mb: 2 }}>
                    <Skeleton variant="circular" width={72} height={72} />
                    <Box sx={{ flex: 1 }}>
                      <Skeleton width="80%" height={24} />
                      <Skeleton width="60%" height={20} />
                    </Box>
                  </Box>
                  <Skeleton width="100%" height={16} />
                  <Skeleton width="100%" height={16} />
                  <Skeleton width="60%" height={16} />
                </CardContent>
              </Card>
            </Grid>
          ))
        ) : filtered.length === 0 ? (
          <Grid item xs={12}>
            <Box sx={{ py: 8, textAlign: 'center' }}>
              <SearchIcon sx={{ fontSize: 64, color: 'text.disabled', mb: 2 }} />
              <Typography variant="h5" color="text.secondary">No specialists found</Typography>
              <Typography variant="body2" color="text.disabled" sx={{ mb: 3 }}>
                Try adjusting your search or filters.
              </Typography>
              <Button variant="contained" onClick={() => { setSearch(''); setSelectedSpec(null) }}>
                Clear filters
              </Button>
            </Box>
          </Grid>
        ) : (
          filtered.map((doctor: any) => (
            <Grid item key={doctor.id} xs={12} sm={6} lg={4}>
              <DoctorCard
                doctor={doctor}
                onBook={() => handleBook(doctor)}
                onViewProfile={() => navigate(`/doctors/${doctor.id}`)}
                isAdmin={isAdmin}
              />
            </Grid>
          ))
        )}
      </Grid>

      {!isAdmin && selectedDoctorForBooking && (
        <BookAppointmentDialog 
          doctor={selectedDoctorForBooking} 
          open={bookOpen} 
          onClose={() => setBookOpen(false)} 
        />
      )}
    </Container>
  )
}

function DoctorCard({ doctor, onBook, onViewProfile, isAdmin }: { doctor: any, onBook: () => void, onViewProfile: () => void, isAdmin: boolean }) {
  return (
    <Card elevation={1} sx={{ borderRadius: 4, height: '100%', display: 'flex', flexDirection: 'column' }}>
      <CardContent sx={{ p: 3, flex: 1, display: 'flex', flexDirection: 'column' }}>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-start', mb: 2 }}>
          <Avatar src={doctor.photoUrl} sx={{ width: 72, height: 72, border: '3px solid', borderColor: 'primary.light', bgcolor: 'primary.main' }}>
            {doctor.firstName?.[0]}
          </Avatar>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography variant="body1" sx={{ fontWeight: 700 }} noWrap>
              Dr. {doctor.firstName} {doctor.lastName}
            </Typography>
            <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', mt: 0.5 }}>
              {(doctor.specializations || []).map((s: any) => (
                <Chip key={s.id || s} label={s.name || s} size="small" variant="outlined" color="primary" />
              ))}
            </Box>
          </Box>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
            <WorkHistoryIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
            <Typography variant="body2" color="text.secondary">{doctor.experienceYears} yrs exp, {doctor.age} yrs old</Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
            <Rating value={doctor.averageRating || 0} readOnly size="small" precision={0.1} />
            <Typography variant="body2" sx={{ fontWeight: 600 }}>{Number(doctor.averageRating || 0).toFixed(1)}</Typography>
            <Typography variant="body2" color="text.secondary">({doctor.reviewCount || 0})</Typography>
          </Box>
        </Box>

        <Divider sx={{ mb: 2 }} />

        <Box sx={{ flex: 1, mb: 2.5 }}>
          <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary', display: 'block', mb: 1 }}>Services</Typography>
          {(doctor.services || []).slice(0, 3).map((s: any) => (
            <Box key={s.id} sx={{ display: 'flex', justifyContent: 'space-between', py: 0.5 }}>
              <Typography variant="body2">{s.serviceName}</Typography>
              <Typography variant="body2" sx={{ fontWeight: 600 }} color="primary">₴{s.price}</Typography>
            </Box>
          ))}
        </Box>

        <Box sx={{ display: 'flex', gap: 1 }}>
          {!isAdmin && (
            <Button variant="contained" fullWidth startIcon={<CalendarMonthIcon fontSize="small" />} onClick={onBook}>
              Book
            </Button>
          )}
          <Button variant="outlined" fullWidth startIcon={<RateReviewOutlinedIcon fontSize="small" />} onClick={onViewProfile}>
            Profile
          </Button>
        </Box>
      </CardContent>
    </Card>
  )
}
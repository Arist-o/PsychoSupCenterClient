import { useState } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Stepper, Step, StepLabel, Button, Typography, Box, TextField, Avatar, Grid, useMediaQuery, useTheme, CircularProgress, FormControl, FormLabel, RadioGroup, FormControlLabel, Radio } from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { useAppointments, useDoctorServices } from '../../lib/hooks/useAppointments';
import { toast } from 'react-toastify';
import { useQuery } from '@tanstack/react-query';
import agent from '../../lib/api/agent';
import { store } from '../../lib/stores/store';

const STEPS = ['Select Service', 'Choose Date & Time', 'Confirm'];

export default function BookAppointmentDialog({ doctor, open, onClose }: { doctor: any, open: boolean, onClose: () => void }) {
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down('sm'));
  
  const { createAppointmentMutation } = useAppointments();
  const { servicesQuery } = useDoctorServices(doctor?.id);

  const [step, setStep] = useState(0);
  const [selectedService, setSelectedService] = useState<any | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [appointmentType, setAppointmentType] = useState<string | null>(null);
  const [notes, setNotes] = useState('');

  const services = servicesQuery.data || doctor.services || [];

  const { data: availableSlots, isLoading: isLoadingSlots } = useQuery({
    queryKey: ['availableSlots', doctor?.id, selectedDate?.toISOString().split('T')[0]],
    queryFn: () => agent.DoctorAvailabilities.getAvailableSlots(doctor.id, selectedDate!.toISOString().split('T')[0]),
    enabled: !!selectedDate && step === 1 && !!doctor?.id
  });

  const handleNext = () => setStep(s => s + 1);
  const handleBack = () => setStep(s => s - 1);

  const handleConfirm = () => {
    const dateTime = new Date(selectedDate!);
    const [hours, minutes] = selectedTime!.split(':');
    dateTime.setHours(parseInt(hours), parseInt(minutes));

    const patientProfileId = store.userStore.user?.patientProfileId;

    if (!patientProfileId) {
        toast.error("You must be a patient to book an appointment.");
        return;
    }

    createAppointmentMutation.mutate({
      doctorProfileId: doctor.id,
      patientProfileId: patientProfileId,
      doctorServiceId: selectedService?.id,
      scheduledAt: dateTime.toISOString(),
      durationMinutes: selectedService?.durationMinutes || 60,
      type: appointmentType,
      notes
    }, {
      onSuccess: () => {
        toast.success(`Appointment booked with Dr. ${doctor.lastName}!`);
        setStep(0);
        setSelectedService(null);
        setSelectedDate(null);
        setSelectedTime(null);
        setAppointmentType(null);
        setNotes('');
        onClose();
      }
    });
  };

  const dateOptions = Array.from({ length: 7 }).map((_, i) => {
      const d = new Date();
      d.setDate(d.getDate() + i + 1);
      return d;
  });

  const canNext = (step === 0 && selectedService) || (step === 1 && selectedDate && selectedTime) || (step === 2 && appointmentType);

  return (
    <Dialog open={open} onClose={onClose} fullScreen={fullScreen} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ pb: 1 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
          <Avatar src={doctor?.photoUrl} sx={{ width: 44, height: 44, bgcolor: 'primary.light' }}>
            {doctor?.firstName?.[0]}
          </Avatar>
          <Box>
            <Typography variant="body1" sx={{ fontWeight: 700 }}>Dr. {doctor?.firstName} {doctor?.lastName}</Typography>
          </Box>
        </Box>
        <Stepper activeStep={step} alternativeLabel>
          {STEPS.map(label => <Step key={label}><StepLabel>{label}</StepLabel></Step>)}
        </Stepper>
      </DialogTitle>

      <DialogContent sx={{ pt: 3 }}>
        {step === 0 && (
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>Choose a service</Typography>
            {servicesQuery.isLoading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}><CircularProgress /></Box>
            ) : (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                {services.length === 0 && <Typography color="text.secondary">No services available.</Typography>}
                {services.map((service: any) => (
                  <Box
                    key={service.id}
                    onClick={() => setSelectedService(service)}
                    sx={{ p: 2, borderRadius: 3, border: '2px solid', borderColor: selectedService?.id === service.id ? 'primary.main' : 'divider', cursor: 'pointer', display: 'flex', justifyContent: 'space-between' }}
                  >
                    <Box>
                      <Typography variant="body1" sx={{ fontWeight: 600 }}>{service.serviceName}</Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography variant="h6" color="primary">₴{service.price}</Typography>
                      {selectedService?.id === service.id && <CheckCircleIcon color="primary" />}
                    </Box>
                  </Box>
                ))}
              </Box>
            )}
          </Box>
        )}

        {step === 1 && (
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>Select date & time</Typography>
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 3 }}>
              {dateOptions.map(date => {
                const isSelected = selectedDate?.toDateString() === date.toDateString();
                return (
                  <Box
                    key={date.toISOString()}
                    onClick={() => { setSelectedDate(date); setSelectedTime(null) }}
                    sx={{ p: 1.5, borderRadius: 3, border: '2px solid', borderColor: isSelected ? 'primary.main' : 'divider', cursor: 'pointer', textAlign: 'center', minWidth: 68 }}
                  >
                    <Typography variant="caption" sx={{ display: 'block', fontWeight: 600 }}>
                      {date.toLocaleDateString('en-US', { weekday: 'short' })}
                    </Typography>
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>
                      {date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </Typography>
                  </Box>
                )
              })}
            </Box>
            {selectedDate && (
              <Grid container spacing={1}>
                {isLoadingSlots ? (
                  <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'center', py: 3 }}>
                    <CircularProgress />
                  </Grid>
                ) : availableSlots?.length === 0 ? (
                  <Grid item xs={12}>
                    <Typography color="text.secondary" align="center" sx={{ py: 2 }}>
                      No available slots for this date.
                    </Typography>
                  </Grid>
                ) : (
                  (availableSlots || []).map((timeSpan: string) => {
                    const time = timeSpan.substring(0, 5); // Format "09:00:00" to "09:00"
                    return (
                      <Grid item key={time} xs={3}>
                        <Box
                          onClick={() => setSelectedTime(time)}
                          sx={{ p: 1, borderRadius: 2, border: '2px solid', borderColor: selectedTime === time ? 'primary.main' : 'divider', cursor: 'pointer', textAlign: 'center' }}
                        >
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>{time}</Typography>
                        </Box>
                      </Grid>
                    )
                  })
                )}
              </Grid>
            )}
          </Box>
        )}

        {step === 2 && (
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>Confirm your appointment</Typography>
            <Box sx={{ p: 2, bgcolor: '#EEF5FD', borderRadius: 3, mb: 3 }}>
              <Typography variant="body2" sx={{ fontWeight: 600 }}>Dr. {doctor.firstName} {doctor.lastName}</Typography>
              <Typography variant="body2">{selectedService?.serviceName} - ₴{selectedService?.price}</Typography>
              <Typography variant="body2" color="primary" sx={{ fontWeight: 700 }}>
                {selectedDate?.toLocaleDateString('en-US')} at {selectedTime}
              </Typography>
            </Box>

            <FormControl sx={{ mb: 3 }}>
              <FormLabel sx={{ fontWeight: 600, mb: 1 }}>Consultation Type</FormLabel>
              <RadioGroup
                row
                value={appointmentType || ''}
                onChange={(e) => setAppointmentType(e.target.value)}
              >
                <FormControlLabel value="Online" control={<Radio />} label="Online" />
                <FormControlLabel value="Offline" control={<Radio />} label="Offline" />
              </RadioGroup>
            </FormControl>

            <TextField label="Additional notes (optional)" multiline rows={3} value={notes} onChange={e => setNotes(e.target.value)} fullWidth />
          </Box>
        )}
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 3, gap: 1 }}>
        <Button variant="outlined" onClick={step === 0 ? onClose : handleBack} sx={{ flex: 1 }}>
          {step === 0 ? 'Cancel' : 'Back'}
        </Button>
        <Button variant="contained" onClick={step === 2 ? handleConfirm : handleNext} disabled={!canNext || createAppointmentMutation.isPending} sx={{ flex: 2 }}>
          {step === 2 ? 'Confirm Booking' : 'Next'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

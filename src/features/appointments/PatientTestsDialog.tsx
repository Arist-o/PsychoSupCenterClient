import { Dialog, DialogTitle, DialogContent, Typography, Box, Card, CardContent, CircularProgress, Chip } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import agent from '../../lib/api/agent';

interface PatientTestsDialogProps {
  patient: any;
  open: boolean;
  onClose: () => void;
}

export default function PatientTestsDialog({ patient, open, onClose }: PatientTestsDialogProps) {
  const { data: tests, isLoading } = useQuery({
    queryKey: ['patientTests', patient?.id],
    queryFn: () => agent.PsychologicalTests.getByPatientId(patient.id),
    enabled: open && !!patient?.id,
  });

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ fontWeight: 700 }}>
        Test Results: {patient?.firstName} {patient?.lastName}
      </DialogTitle>
      <DialogContent dividers>
        {isLoading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
            <CircularProgress />
          </Box>
        ) : !tests || tests.length === 0 ? (
          <Typography color="text.secondary">No psychological tests found for this patient.</Typography>
        ) : (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {tests.map((test) => (
              <Card key={test.id} variant="outlined" sx={{ borderRadius: 3 }}>
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>{test.testType}</Typography>
                    <Chip label={`Score: ${test.scoreTotal}`} color={test.scoreTotal > 50 ? 'warning' : 'success'} size="small" />
                  </Box>
                  <Typography variant="body2" color="text.secondary">
                    Taken on: {new Date(test.takenAt).toLocaleString()}
                  </Typography>
                </CardContent>
              </Card>
            ))}
          </Box>
        )}
      </DialogContent>
    </Dialog>
  );
}

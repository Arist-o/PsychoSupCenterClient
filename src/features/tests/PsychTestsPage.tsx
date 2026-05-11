import { useState } from 'react';
import { Box, Container, Typography, Card, CardContent, Button, Chip, LinearProgress, Breadcrumbs, Grid, Dialog, DialogTitle, DialogContent, DialogActions, IconButton, CircularProgress } from '@mui/material';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import HomeIcon from '@mui/icons-material/Home';
import PsychologyAltIcon from '@mui/icons-material/PsychologyAlt';
import CloseIcon from '@mui/icons-material/Close';
import AssessmentIcon from '@mui/icons-material/Assessment';
import ChatIcon from '@mui/icons-material/Chat';
import { useAuth } from '../../lib/hooks/useAuth';
import { useTests } from '../../lib/hooks/useTests';
import { useAppointments } from '../../lib/hooks/useAppointments';
import { useNavigate } from 'react-router';
import TakeTestDialog from './TakeTestDialog';
import { toast } from 'react-toastify';

// Fallback mock data since the backend structure for tests might not be fully seeded
const mockTests = [
  { id: '1', name: 'PHQ-9 Depression Screen', type: 'Depression', description: 'Assesses the severity of depression symptoms.', previousScore: undefined, previousDate: undefined },
  { id: '2', name: 'GAD-7 Anxiety Screen', type: 'Anxiety', description: 'Measures severity of generalized anxiety disorder.', previousScore: undefined, previousDate: undefined },
  { id: '3', name: 'Rosenberg Self-Esteem Scale', type: 'Self-Esteem', description: 'Evaluates global self-worth.', previousScore: undefined, previousDate: undefined }
];

const typeColors: Record<string, 'error' | 'warning' | 'primary' | 'success'> = {
  Depression: 'error',
  Anxiety: 'warning',
  'Self-Esteem': 'success',
};

function TestResultDialog({ test, open, onClose }: { test: any; open: boolean; onClose: () => void }) {
  const navigate = useNavigate();
  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography variant="h6" sx={{ fontWeight: 700 }}>{test.name}</Typography>
          <Typography variant="body2" color="text.secondary">Result from {test.previousDate}</Typography>
        </Box>
        <IconButton size="small" onClick={onClose}><CloseIcon /></IconButton>
      </DialogTitle>
      <DialogContent dividers>
        <Typography color="text.secondary" paragraph>Your score was {test.previousScore}.</Typography>
        <Typography color="text.secondary">Detailed breakdown currently unavailable. Discuss with your doctor for full insights.</Typography>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 3, gap: 1 }}>
        <Button variant="outlined" startIcon={<ChatIcon />} onClick={() => { onClose(); navigate('/chat'); }} sx={{ flex: 1 }}>
          Discuss with Doctor
        </Button>
        <Button variant="contained" onClick={onClose} sx={{ flex: 1 }}>Done</Button>
      </DialogActions>
    </Dialog>
  );
}

export default function PsychTestsPage() {
  const navigate = useNavigate();
  const { userQuery } = useAuth();
  const currentUser = userQuery.data;
  
  const patientProfileId = currentUser?.patientProfileId || currentUser?.id; 
  const { allTestsQuery, patientTestsQuery } = useTests(patientProfileId);
  const { patientAppointmentsQuery } = useAppointments(patientProfileId);

  const [resultTest, setResultTest] = useState<any | null>(null);
  const [takeTest, setTakeTest] = useState<any | null>(null);

  if (allTestsQuery.isLoading || patientTestsQuery.isLoading || patientAppointmentsQuery.isLoading) return <CircularProgress />;

  // Merge mock with patient completed tests
  const patientTests = patientTestsQuery.data || [];
  const tests = mockTests.map(mock => {
      const completed = patientTests.find((pt: any) => pt.testType === mock.type);
      if (completed) {
          return {
              ...mock,
              previousScore: completed.scoreTotal,
              previousDate: new Date(completed.takenAt).toLocaleDateString()
          };
      }
      return mock;
  });

  const appointments = patientAppointmentsQuery?.data || [];
  const validAppointment = appointments.find((a: any) => a.status === 'Scheduled' || a.status === 'Completed');

  const handleTakeTest = (test: any) => {
      if (!validAppointment) {
          toast.error('Для проходження тесту необхідно мати хоча б один активний або завершений запис до лікаря.');
          return;
      }
      setTakeTest({ ...test, appointmentId: validAppointment.id });
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />} sx={{ mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: 'text.secondary', cursor: 'pointer' }} onClick={() => navigate('/dashboard')}>
          <HomeIcon fontSize="small" />
          <Typography variant="body2">Home</Typography>
        </Box>
        <Typography variant="body2" color="primary" sx={{ fontWeight: 600 }}>Psychological Tests</Typography>
      </Breadcrumbs>

      <Typography variant="h4" sx={{ fontWeight: 700, mb: 0.5 }}>Psychological Assessments</Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        These evidence-based tools help you and your doctor understand your mental health better.
      </Typography>

      <Card elevation={0} sx={{ borderRadius: 3, mb: 4, bgcolor: '#EEF5FD', border: '1px solid #C8DFF8' }}>
        <CardContent sx={{ p: 2.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
            <PsychologyAltIcon sx={{ color: 'primary.main', mt: 0.25 }} />
            <Box>
              <Typography variant="body1" sx={{ fontWeight: 600, mb: 0.5 }}>
                These assessments are for self-awareness, not diagnosis.
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Always discuss your results with a licensed mental health professional for proper evaluation and support.
              </Typography>
            </Box>
          </Box>
        </CardContent>
      </Card>

      <Grid container spacing={3}>
        {tests.map(test => (
          <Grid item key={test.id} xs={12} sm={6} md={4}>
            <Card elevation={1} sx={{ borderRadius: 4, height: '100%', display: 'flex', flexDirection: 'column' }}>
              <CardContent sx={{ p: 3, flex: 1, display: 'flex', flexDirection: 'column' }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                  <Box sx={{ bgcolor: '#EEF5FD', p: 1.5, borderRadius: 3, color: 'primary.main', display: 'flex' }}>
                    <AssessmentIcon />
                  </Box>
                  <Chip label={test.type} size="small" color={typeColors[test.type] || 'primary'} variant="outlined" />
                </Box>

                <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>{test.name}</Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2, flex: 1 }}>{test.description}</Typography>

                {test.previousScore !== undefined && (
                  <Box sx={{ mb: 2, p: 2, bgcolor: '#F5F5F5', borderRadius: 2.5 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.75 }}>
                      <Typography variant="body2" color="text.secondary">Previous score</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 700 }}>{test.previousScore} pts</Typography>
                    </Box>
                    <LinearProgress variant="determinate" value={(test.previousScore / 27) * 100} sx={{ height: 8, borderRadius: 4, bgcolor: '#E0E0E0', '& .MuiLinearProgress-bar': { borderRadius: 4, bgcolor: 'primary.main' } }} />
                    <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
                      Taken on {test.previousDate}
                    </Typography>
                  </Box>
                )}

                <Box sx={{ display: 'flex', gap: 1 }}>
                  <Button variant="contained" fullWidth onClick={() => handleTakeTest(test)}>
                    {test.previousScore !== undefined ? 'Retake' : 'Take Test'}
                  </Button>
                  {test.previousScore !== undefined && (
                    <Button variant="outlined" size="small" onClick={() => setResultTest(test)}>
                      Results
                    </Button>
                  )}
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {resultTest && (
        <TestResultDialog test={resultTest} open={!!resultTest} onClose={() => setResultTest(null)} />
      )}

      {takeTest && (
        <TakeTestDialog 
            test={takeTest} 
            open={!!takeTest} 
            onClose={() => setTakeTest(null)} 
            appointmentId={takeTest.appointmentId}
            onComplete={() => patientTestsQuery.refetch()} 
        />
      )}
    </Container>
  )
}

import { useState } from 'react';
import { Box, Container, Typography, Card, CardContent, Tabs, Tab, List, ListItem, Avatar, Chip, Button, Divider, CircularProgress, Dialog, DialogTitle, DialogContent, DialogActions } from '@mui/material';
import EventIcon from '@mui/icons-material/Event';
import ReceiptIcon from '@mui/icons-material/Receipt';
import MessageIcon from '@mui/icons-material/Message';
import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined';
import QrCode2Icon from '@mui/icons-material/QrCode2';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import { useAuth } from '../../lib/hooks/useAuth';
import { useAppointments } from '../../lib/hooks/useAppointments';
import { useBilling } from '../../lib/hooks/useBilling';
import { useNavigate } from 'react-router';
import { toast } from 'react-toastify';

const statusColors: Record<string, 'primary' | 'success' | 'error' | 'warning'> = {
  Scheduled: 'primary',
  Completed: 'success',
  Cancelled: 'error',
  Pending: 'warning',
  Paid: 'success',
  Unpaid: 'warning'
};

function SummaryCard({ icon, label, value, bgColor, textColor }: { icon: React.ReactNode, label: string, value: string | number, bgColor: string, textColor: string }) {
  return (
    <Card elevation={1} sx={{ borderRadius: 4, flex: 1, minWidth: 0 }}>
      <CardContent sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box sx={{ bgcolor: bgColor, p: 1.5, borderRadius: 3, color: textColor, display: 'flex' }}>
            {icon}
          </Box>
          <Box>
            <Typography variant="h4" sx={{ fontWeight: 700, color: textColor, lineHeight: 1 }}>{value}</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>{label}</Typography>
          </Box>
        </Box>
      </CardContent>
    </Card>
  )
}

function TicketDialog({ open, onClose, appt }: { open: boolean, onClose: () => void, appt: any }) {
  if (!appt) return null;
  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ textAlign: 'center', fontWeight: 700, pb: 1 }}>E-Ticket</DialogTitle>
      <DialogContent>
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, pt: 2 }}>
          <QrCode2Icon sx={{ fontSize: 120, color: 'text.secondary' }} />
          <Box sx={{ width: '100%', bgcolor: '#f5f5f5', p: 2, borderRadius: 2 }}>
            <Typography variant="caption" color="text.secondary">Doctor</Typography>
            <Typography variant="body1" sx={{ fontWeight: 600, mb: 1 }}>{appt.doctorName}</Typography>
            
            <Typography variant="caption" color="text.secondary">Service</Typography>
            <Typography variant="body1" sx={{ fontWeight: 600, mb: 1 }}>{appt.service || 'Consultation'}</Typography>
            
            <Typography variant="caption" color="text.secondary">Date & Time</Typography>
            <Typography variant="body1" sx={{ fontWeight: 600, mb: 1 }}>{new Date(appt.scheduledAt || appt.dateTime).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })}</Typography>

            <Typography variant="caption" color="text.secondary">Location</Typography>
            <Typography variant="body1" sx={{ fontWeight: 600 }}>Online / Room 302</Typography>
          </Box>
        </Box>
      </DialogContent>
      <DialogActions sx={{ pb: 3, px: 3 }}>
        <Button variant="contained" fullWidth onClick={onClose}>Close</Button>
      </DialogActions>
    </Dialog>
  );
}

export default function PatientDashboard() {
  const { userQuery } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState(0);
  const [ticketAppt, setTicketAppt] = useState<any | null>(null);
  
  const currentUser = userQuery.data;

  // Real Profile ID from backend
  const patientProfileId = currentUser?.patientProfileId;

  const { patientAppointmentsQuery, cancelAppointmentMutation } = useAppointments(patientProfileId!);
  const { patientBillingsQuery, payBillingMutation } = useBilling(patientProfileId!);
  
  const appointments = patientAppointmentsQuery.data || [];
  const bills = patientBillingsQuery.data || [];
  
  const upcoming = appointments.filter((a: any) => a.status === 'Scheduled');
  const unpaidCount = bills.filter(b => b.paymentStatus === 'Pending').length;

  const handleCancel = (appt: any) => {
    if (window.confirm(`Are you sure you want to cancel your appointment with ${appt.doctorName}?`)) {
      cancelAppointmentMutation.mutate(appt.id);
    }
  };

  const handlePay = (billingId: string) => {
    if (window.confirm('Proceed to pay this bill?')) {
        payBillingMutation.mutate({ billingId, paymentMethod: 0 }, {
            onSuccess: () => toast.success('Payment successful!')
        });
    }
  };

  if (userQuery.isLoading || patientAppointmentsQuery.isLoading || patientBillingsQuery.isLoading) return <CircularProgress />;

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 700 }}>
          Good day, {currentUser?.firstName}
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mt: 0.5 }}>
          Here's your wellness overview for today.
        </Typography>
      </Box>

      <Box sx={{ display: 'flex', gap: 2, mb: 4, flexWrap: 'wrap' }}>
        <SummaryCard
          icon={<EventIcon />}
          label="Next Appointment"
          value={upcoming.length > 0 ? ((upcoming[0] as any).scheduledAt || (upcoming[0] as any).dateTime)?.split('T')[0] : '—'}
          bgColor="#EEF5FD"
          textColor="#4A90E2"
        />
        <SummaryCard
          icon={<ReceiptIcon />}
          label="Unpaid Bills"
          value={unpaidCount}
          bgColor="#FEF5E7"
          textColor="#F39C12"
        />
        <SummaryCard
          icon={<MessageIcon />}
          label="Unread Messages"
          value={0}
          bgColor="#E8F5E9"
          textColor="#2E7D32"
        />
      </Box>

      <Card elevation={1} sx={{ borderRadius: 4 }}>
        <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ px: 3, pt: 1, borderBottom: '1px solid', borderColor: 'divider' }}>
          <Tab label="My Appointments" />
          <Tab label="Billing History" />
        </Tabs>

        {tab === 0 && (
          <Box sx={{ p: { xs: 2, sm: 3 } }}>
            {appointments.length === 0 ? (
              <Box sx={{ py: 6, textAlign: 'center' }}>
                <EventIcon sx={{ fontSize: 56, color: 'text.disabled', mb: 2 }} />
                <Typography variant="h5" color="text.secondary">No appointments yet</Typography>
                <Typography variant="body2" color="text.disabled" sx={{ mb: 3 }}>
                  Book your first session with one of our specialists.
                </Typography>
                <Button variant="contained" onClick={() => navigate('/doctors')}>Find a Doctor</Button>
              </Box>
            ) : (
              <List disablePadding>
                {appointments.map((appt: any, i: number) => (
                  <Box key={appt.id}>
                    <ListItem disablePadding sx={{ py: 2, px: 0, display: 'flex', alignItems: 'flex-start', gap: 2, flexWrap: { xs: 'wrap', sm: 'nowrap' } }}>
                      <Avatar src={appt.doctorAvatar} sx={{ width: 52, height: 52, bgcolor: 'primary.light' }}>
                        {appt.doctorName?.[0]}
                      </Avatar>
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                          <Typography variant="body1" sx={{ fontWeight: 700 }}>{appt.doctorName}</Typography>
                          <Chip label={appt.specialization} size="small" variant="outlined" color="primary" />
                        </Box>
                        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
                          {appt.service || 'Consultation'} &bull; {new Date(appt.scheduledAt || appt.dateTime).toLocaleString()}
                        </Typography>
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: { xs: 1, sm: 0 }, flexShrink: 0 }}>
                        <Chip label={appt.status} size="small" color={statusColors[appt.status]} variant={appt.status === 'Scheduled' ? 'filled' : 'outlined'} />
                        {appt.status === 'Scheduled' && (
                          <>
                            <Button size="small" variant="outlined" startIcon={<QrCode2Icon fontSize="small" />} onClick={() => setTicketAppt(appt)}>
                              E-Ticket
                            </Button>
                            <Button size="small" variant="outlined" color="error" startIcon={<CancelOutlinedIcon fontSize="small" />} onClick={() => handleCancel(appt)}>
                              Cancel
                            </Button>
                          </>
                        )}
                      </Box>
                    </ListItem>
                    {i < appointments.length - 1 && <Divider />}
                  </Box>
                ))}
              </List>
            )}
          </Box>
        )}

        {tab === 1 && (
          <Box sx={{ p: { xs: 2, sm: 3 } }}>
            {bills.length === 0 ? (
                <Typography color="text.secondary">No bills available.</Typography>
            ) : (
                <List disablePadding>
                    {bills.map((bill: any, i: number) => (
                        <Box key={bill.id}>
                            <ListItem disablePadding sx={{ py: 2, px: 0, display: 'flex', alignItems: 'center', gap: 2 }}>
                                <Avatar sx={{ bgcolor: 'warning.light' }}><ReceiptIcon /></Avatar>
                                <Box sx={{ flex: 1 }}>
                                    <Typography variant="body1" sx={{ fontWeight: 700 }}>{bill.serviceName}</Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        Amount: ₴{bill.amount} &bull; {new Date(bill.createdAt).toLocaleDateString()}
                                    </Typography>
                                </Box>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <Chip 
                                        label={bill.paymentStatus} 
                                        size="small" 
                                        color={statusColors[bill.paymentStatus]} 
                                        variant="outlined" 
                                    />
                                    {bill.paymentStatus === 'Pending' && (
                                        <Button 
                                            size="small" 
                                            variant="contained" 
                                            startIcon={<AccountBalanceWalletIcon fontSize="small" />} 
                                            onClick={() => handlePay(bill.id)}
                                        >
                                            Pay
                                        </Button>
                                    )}
                                </Box>
                            </ListItem>
                            {i < bills.length - 1 && <Divider />}
                        </Box>
                    ))}
                </List>
            )}
          </Box>
        )}
      </Card>
      
      <TicketDialog open={!!ticketAppt} onClose={() => setTicketAppt(null)} appt={ticketAppt} />
    </Container>
  )
}


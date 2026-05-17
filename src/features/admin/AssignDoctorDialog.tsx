import { useState, useEffect } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Typography, FormControl, InputLabel, Select, MenuItem, CircularProgress } from '@mui/material';
import { useQuery, useMutation } from '@tanstack/react-query';
import agent from '../../lib/api/agent';
import { toast } from 'react-toastify';

export default function AssignDoctorDialog({ patient, open, onClose }: { patient: any, open: boolean, onClose: () => void }) {
    const [selectedDoctorId, setSelectedDoctorId] = useState('');
    const [selectedServiceId, setSelectedServiceId] = useState('');

    const { data: doctors, isLoading: loadingDoctors } = useQuery({
        queryKey: ['doctors'],
        queryFn: () => agent.Doctors.getAll()
    });

    const { data: services, isLoading: loadingServices } = useQuery({
        queryKey: ['doctorServices', selectedDoctorId],
        queryFn: () => agent.DoctorServices.getByDoctorId(selectedDoctorId),
        enabled: !!selectedDoctorId
    });

    // Reset selection when dialog opens/closes
    useEffect(() => {
        if (open) {
            setSelectedDoctorId('');
            setSelectedServiceId('');
        }
    }, [open]);

    const assignMutation = useMutation({
        mutationFn: () => {
            const start = new Date(new Date().setDate(new Date().getDate() + 1));
            const end = new Date(start.getTime() + 60 * 60000);
            return agent.Appointments.create({
                doctorProfileId: selectedDoctorId,
                patientProfileId: patient.patientProfileId || patient.id, // Using user ID as fallback if profile ID is not populated
                doctorServiceId: selectedServiceId,
                startTime: start.toISOString(),
                endTime: end.toISOString(),
                notes: 'Assigned by Head Doctor'
            });
        },
        onSuccess: () => {
            toast.success('Patient successfully assigned to the doctor!');
            onClose();
        },
        onError: () => {
            toast.error('Failed to assign doctor.');
        }
    });

    const handleAssign = () => {
        if (!selectedDoctorId || !selectedServiceId) return;
        assignMutation.mutate();
    };

    if (!patient) return null;

    return (
        <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
            <DialogTitle sx={{ fontWeight: 700 }}>
                Assign Doctor to {patient.firstName} {patient.lastName}
            </DialogTitle>
            <DialogContent dividers sx={{ display: 'flex', flexDirection: 'column', gap: 3, pt: 2 }}>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                    Select a specialist to assign this patient for an initial consultation.
                </Typography>
                
                <FormControl fullWidth>
                    <InputLabel>Select Doctor</InputLabel>
                    <Select
                        value={selectedDoctorId}
                        label="Select Doctor"
                        onChange={(e) => {
                            setSelectedDoctorId(e.target.value);
                            setSelectedServiceId(''); // Reset service when doctor changes
                        }}
                    >
                        {loadingDoctors ? <MenuItem disabled><CircularProgress size={20} /></MenuItem> :
                            (doctors || []).map((doc: any) => (
                                <MenuItem key={doc.id} value={doc.id}>
                                    Dr. {doc.firstName} {doc.lastName} - {(doc.specializations || []).join(', ')}
                                </MenuItem>
                            ))
                        }
                    </Select>
                </FormControl>

                {selectedDoctorId && (
                    <FormControl fullWidth>
                        <InputLabel>Select Service (Initial Consultation)</InputLabel>
                        <Select
                            value={selectedServiceId}
                            label="Select Service (Initial Consultation)"
                            onChange={(e) => setSelectedServiceId(e.target.value)}
                        >
                            {loadingServices ? <MenuItem disabled><CircularProgress size={20} /></MenuItem> :
                                (services || []).length === 0 ? <MenuItem disabled>No services found</MenuItem> :
                                (services || []).map((srv: any) => (
                                    <MenuItem key={srv.id} value={srv.id}>
                                        {srv.name} (₴{srv.price})
                                    </MenuItem>
                                ))
                            }
                        </Select>
                    </FormControl>
                )}
            </DialogContent>
            <DialogActions sx={{ p: 3 }}>
                <Button onClick={onClose} disabled={assignMutation.isPending}>Cancel</Button>
                <Button 
                    variant="contained" 
                    onClick={handleAssign} 
                    disabled={!selectedDoctorId || !selectedServiceId || assignMutation.isPending}
                >
                    {assignMutation.isPending ? <CircularProgress size={24} color="inherit" /> : 'Confirm Assignment'}
                </Button>
            </DialogActions>
        </Dialog>
    );
}

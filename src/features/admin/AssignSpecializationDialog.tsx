import { useState, useEffect } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Checkbox, FormControlLabel, FormGroup, CircularProgress } from '@mui/material';
import { useAdmin } from '../../lib/hooks/useAdmin';
import { toast } from 'react-toastify';
import { useQuery } from '@tanstack/react-query';
import agent from '../../lib/api/agent';

export default function AssignSpecializationDialog({ doctor, open, onClose }: { doctor: any, open: boolean, onClose: () => void }) {
    const { specializationsQuery, assignDoctorSpecializationsMutation } = useAdmin();
    const [selectedSpecs, setSelectedSpecs] = useState<string[]>([]);

    // We need to fetch the doctor's full profile to know what they already have
    const { data: doctorProfile, isLoading } = useQuery({
        queryKey: ['doctorProfile', doctor?.doctorProfileId],
        queryFn: () => agent.Doctors.getById(doctor?.doctorProfileId),
        enabled: open && !!doctor?.doctorProfileId
    });

    useEffect(() => {
        if (doctorProfile) {
            setSelectedSpecs(doctorProfile.specializations.map((s: any) => s.id));
        }
    }, [doctorProfile]);

    const handleToggle = (id: string) => {
        setSelectedSpecs(prev => 
            prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]
        );
    };

    const handleSave = () => {
        if (!doctor?.doctorProfileId) return;
        assignDoctorSpecializationsMutation.mutate(
            { doctorId: doctor.doctorProfileId, dto: { specializationIds: selectedSpecs } },
            {
                onSuccess: () => {
                    toast.success('Specializations updated successfully.');
                    onClose();
                },
                onError: () => {
                    toast.error('Failed to update specializations.');
                }
            }
        );
    };

    const allSpecs = specializationsQuery.data || [];

    return (
        <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
            <DialogTitle>Manage Specializations for Dr. {doctor?.lastName}</DialogTitle>
            <DialogContent>
                {isLoading || specializationsQuery.isLoading ? (
                    <CircularProgress sx={{ mt: 2 }} />
                ) : (
                    <FormGroup sx={{ mt: 1 }}>
                        {allSpecs.map((spec: any) => (
                            <FormControlLabel
                                key={spec.id}
                                control={
                                    <Checkbox
                                        checked={selectedSpecs.includes(spec.id)}
                                        onChange={() => handleToggle(spec.id)}
                                    />
                                }
                                label={spec.name}
                            />
                        ))}
                        {allSpecs.length === 0 && <p>No specializations available. Create some in Admin Panel.</p>}
                    </FormGroup>
                )}
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>Cancel</Button>
                <Button 
                    variant="contained" 
                    onClick={handleSave} 
                    disabled={assignDoctorSpecializationsMutation.isPending || isLoading}
                >
                    Save
                </Button>
            </DialogActions>
        </Dialog>
    );
}

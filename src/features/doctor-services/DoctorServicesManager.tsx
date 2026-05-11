import { useState } from 'react';
import { Box, Typography, Card, CardContent, TextField, Button, Grid, IconButton, CircularProgress, Divider } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import agent from '../../lib/api/agent';
import { toast } from 'react-toastify';

export default function DoctorServicesManager({ doctorProfileId }: { doctorProfileId: string }) {
    const queryClient = useQueryClient();
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [price, setPrice] = useState<number | ''>('');
    const [durationMinutes, setDurationMinutes] = useState<number | ''>(60);

    const { data: services, isLoading } = useQuery({
        queryKey: ['services', doctorProfileId],
        queryFn: () => agent.DoctorServices.getByDoctorId(doctorProfileId),
        enabled: !!doctorProfileId
    });

    const addMutation = useMutation({
        mutationFn: (data: any) => agent.DoctorServices.create(doctorProfileId, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['services'] });
            toast.success('Service added.');
            setName('');
            setDescription('');
            setPrice('');
            setDurationMinutes(60);
        },
        onError: () => {
            toast.error('Failed to add service.');
        }
    });

    const deleteMutation = useMutation({
        mutationFn: (id: string) => agent.DoctorServices.delete(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['services'] });
            toast.success('Service removed.');
        },
        onError: () => {
            toast.error('Failed to remove service.');
        }
    });

    const handleAdd = () => {
        if (!name || price === '' || durationMinutes === '') {
            toast.error('Please fill required fields (Name, Price, Duration).');
            return;
        }
        addMutation.mutate({
            serviceName: name,
            description,
            price: Number(price),
            durationMinutes: Number(durationMinutes)
        });
    };

    return (
        <Box>
            <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>My Services</Typography>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mb: 3 }}>
                <TextField size="small" label="Service Name" value={name} onChange={e => setName(e.target.value)} fullWidth />
                <TextField size="small" label="Description" value={description} onChange={e => setDescription(e.target.value)} fullWidth multiline rows={2} />
                <Grid container spacing={2}>
                    <Grid item xs={6}>
                        <TextField size="small" type="number" label="Price (₴)" value={price} onChange={e => setPrice(Number(e.target.value))} fullWidth />
                    </Grid>
                    <Grid item xs={6}>
                        <TextField size="small" type="number" label="Duration (min)" value={durationMinutes} onChange={e => setDurationMinutes(Number(e.target.value))} fullWidth />
                    </Grid>
                </Grid>
                <Button variant="contained" onClick={handleAdd} disabled={addMutation.isPending}>
                    {addMutation.isPending ? <CircularProgress size={24} /> : 'Add Service'}
                </Button>
            </Box>

            <Divider sx={{ mb: 2 }} />

            {isLoading ? <CircularProgress /> : (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                    {(services || []).length === 0 && <Typography color="text.secondary">No services added.</Typography>}
                    {(services || []).map((s: any) => (
                        <Card key={s.id} variant="outlined" sx={{ borderRadius: 2 }}>
                            <CardContent sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <Box>
                                    <Typography variant="body2" sx={{ fontWeight: 700 }}>{s.serviceName}</Typography>
                                    <Typography variant="caption" color="text.secondary">₴{s.price} &bull; {s.durationMinutes} min</Typography>
                                </Box>
                                <IconButton color="error" onClick={() => deleteMutation.mutate(s.id)} disabled={deleteMutation.isPending}>
                                    <DeleteIcon />
                                </IconButton>
                            </CardContent>
                        </Card>
                    ))}
                </Box>
            )}
        </Box>
    );
}

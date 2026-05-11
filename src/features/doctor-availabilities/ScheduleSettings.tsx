import { useState } from 'react';
import { Box, Typography, Card, CardContent, Grid, Button, IconButton, TextField, MenuItem, Chip, CircularProgress, Divider } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import agent from '../../lib/api/agent';
import { toast } from 'react-toastify';

const DAYS = [
    { value: 1, label: 'Monday' },
    { value: 2, label: 'Tuesday' },
    { value: 3, label: 'Wednesday' },
    { value: 4, label: 'Thursday' },
    { value: 5, label: 'Friday' },
    { value: 6, label: 'Saturday' },
    { value: 0, label: 'Sunday' },
];

export default function ScheduleSettings({ doctorProfileId }: { doctorProfileId: string }) {
    const queryClient = useQueryClient();
    const [day, setDay] = useState(1);
    const [start, setStart] = useState('09:00');
    const [end, setEnd] = useState('17:00');

    const { data: availabilities, isLoading } = useQuery({
        queryKey: ['availabilities', doctorProfileId],
        queryFn: () => agent.DoctorAvailabilities.getByDoctorId(doctorProfileId),
        enabled: !!doctorProfileId
    });

    const createMutation = useMutation({
        mutationFn: (data: any) => agent.DoctorAvailabilities.create(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['availabilities'] });
            toast.success('Availability added.');
        },
        onError: () => {
            toast.error('Failed to add availability.');
        }
    });

    const deleteMutation = useMutation({
        mutationFn: (id: string) => agent.DoctorAvailabilities.delete(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['availabilities'] });
            toast.success('Availability removed.');
        },
        onError: () => {
            toast.error('Failed to remove availability.');
        }
    });

    const handleAdd = () => {
        createMutation.mutate({
            doctorProfileId,
            dayOfWeek: day,
            startTime: `${start}:00`,
            endTime: `${end}:00`
        });
    };

    if (isLoading) return <CircularProgress />;

    return (
        <Box>
            <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>Manage Your Schedule</Typography>
            
            <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 3, mb: 3 }}>
                <CardContent sx={{ p: 2.5 }}>
                    <Grid container spacing={2} alignItems="center">
                        <Grid item xs={12} sm={4}>
                            <TextField
                                select
                                label="Day"
                                fullWidth
                                size="small"
                                value={day}
                                onChange={(e) => setDay(Number(e.target.value))}
                            >
                                {DAYS.map(d => <MenuItem key={d.value} value={d.value}>{d.label}</MenuItem>)}
                            </TextField>
                        </Grid>
                        <Grid item xs={6} sm={3}>
                            <TextField
                                label="Start Time"
                                type="time"
                                fullWidth
                                size="small"
                                value={start}
                                onChange={(e) => setStart(e.target.value)}
                                slotProps={{ inputLabel: { shrink: true } }}
                            />
                        </Grid>
                        <Grid item xs={6} sm={3}>
                            <TextField
                                label="End Time"
                                type="time"
                                fullWidth
                                size="small"
                                value={end}
                                onChange={(e) => setEnd(e.target.value)}
                                slotProps={{ inputLabel: { shrink: true } }}
                            />
                        </Grid>
                        <Grid item xs={12} sm={2}>
                            <Button
                                variant="contained"
                                fullWidth
                                startIcon={<AddIcon />}
                                onClick={handleAdd}
                                disabled={createMutation.isPending}
                            >
                                Add
                            </Button>
                        </Grid>
                    </Grid>
                </CardContent>
            </Card>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                {DAYS.map(d => {
                    const daySlots = (availabilities || []).filter(a => a.dayOfWeek === d.value);
                    if (daySlots.length === 0) return null;
                    return (
                        <Box key={d.value} sx={{ mb: 1 }}>
                            <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.5, color: 'text.secondary' }}>
                                {d.label}
                            </Typography>
                            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                                {daySlots.map(slot => (
                                    <Chip
                                        key={slot.id}
                                        label={`${slot.startTime.substring(0, 5)} - ${slot.endTime.substring(0, 5)}`}
                                        onDelete={() => deleteMutation.mutate(slot.id)}
                                        color="primary"
                                        variant="outlined"
                                        sx={{ borderRadius: 2 }}
                                    />
                                ))}
                            </Box>
                        </Box>
                    );
                })}
                {(availabilities || []).length === 0 && (
                    <Typography variant="body2" color="text.secondary" align="center" sx={{ py: 2 }}>
                        No availability slots defined yet.
                    </Typography>
                )}
            </Box>
        </Box>
    );
}

import { useState } from 'react';
import { Box, Typography, Card, CardContent, TextField, IconButton, Fab } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import { useAdmin } from '../../lib/hooks/useAdmin';
import { toast } from 'react-toastify';

export default function AdminSpecializations() {
    const { specializationsQuery, createSpecializationMutation, deleteSpecializationMutation } = useAdmin();
    const [newSpec, setNewSpec] = useState('');

    const handleAdd = () => {
        if (!newSpec.trim()) return;
        createSpecializationMutation.mutate({ name: newSpec, description: '' }, {
            onSuccess: () => {
                setNewSpec('');
                toast.success('Specialization added.');
            }
        });
    };

    const handleDelete = (id: string) => {
        if(window.confirm('Delete this specialization?')) {
            deleteSpecializationMutation.mutate(id, { onSuccess: () => toast.success('Deleted.') });
        }
    };

    const specs = specializationsQuery.data || [];

    return (
        <Box>
            <Typography variant="h4" sx={{ fontWeight: 700, mb: 3 }}>Specializations</Typography>
            <Card elevation={1} sx={{ borderRadius: 4 }}>
                <CardContent sx={{ p: 3 }}>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                        {specs.map((spec: any) => (
                            <Box key={spec.id} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', p: 2, border: '1px solid', borderColor: 'divider', borderRadius: 3 }}>
                                <Typography variant="body1" sx={{ fontWeight: 600 }}>{spec.name}</Typography>
                                <IconButton color="error" onClick={() => handleDelete(spec.id)}>
                                    <DeleteIcon fontSize="small" />
                                </IconButton>
                            </Box>
                        ))}
                        {specs.length === 0 && <Typography color="text.secondary">No specializations found.</Typography>}
                    </Box>
                </CardContent>
            </Card>

            <Box sx={{ position: 'fixed', bottom: 24, right: 24, display: 'flex', gap: 1.5, alignItems: 'center' }}>
                <Card elevation={3} sx={{ borderRadius: 3 }}>
                    <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 }, display: 'flex', gap: 1 }}>
                        <TextField size="small" placeholder="New specialization" value={newSpec} onChange={e => setNewSpec(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleAdd()} />
                    </CardContent>
                </Card>
                <Fab color="primary" onClick={handleAdd} size="medium"><AddIcon /></Fab>
            </Box>
        </Box>
    );
}

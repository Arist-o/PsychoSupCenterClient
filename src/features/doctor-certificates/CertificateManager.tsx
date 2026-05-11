import { useState, useRef } from 'react';
import { Box, Typography, Card, CardContent, TextField, Button, Grid, IconButton, CircularProgress, Chip } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import agent from '../../lib/api/agent';
import { toast } from 'react-toastify';

export default function CertificateManager({ doctorProfileId }: { doctorProfileId: string }) {
    const queryClient = useQueryClient();
    const [name, setName] = useState('');
    const [issuer, setIssuer] = useState('');
    const [date, setDate] = useState('');
    const [file, setFile] = useState<File | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const { data: certificates, isLoading } = useQuery({
        queryKey: ['certificates', doctorProfileId],
        queryFn: () => agent.DoctorCertificates.getByDoctorId(doctorProfileId),
        enabled: !!doctorProfileId
    });

    const uploadMutation = useMutation({
        mutationFn: (data: any) => agent.DoctorCertificates.upload(
            data.doctorProfileId, 
            data.name, 
            data.issuer, 
            data.date, 
            data.file
        ),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['certificates'] });
            toast.success('Certificate uploaded successfully.');
            setName('');
            setIssuer('');
            setDate('');
            setFile(null);
        },
        onError: () => {
            toast.error('Failed to upload certificate.');
        }
    });

    const deleteMutation = useMutation({
        mutationFn: (id: string) => agent.DoctorCertificates.remove(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['certificates'] });
            toast.success('Certificate removed.');
        },
        onError: () => {
            toast.error('Failed to remove certificate.');
        }
    });

    const handleUpload = () => {
        if (!name || !issuer || !date || !file) {
            toast.error('Please fill all fields and select a file.');
            return;
        }
        uploadMutation.mutate({
            doctorProfileId,
            name,
            issuer,
            date,
            file
        });
    };

    if (isLoading) return <CircularProgress />;

    return (
        <Box>
            <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>Professional Certificates</Typography>
            
            <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 3, mb: 3 }}>
                <CardContent sx={{ p: 2.5 }}>
                    <Grid container spacing={2}>
                        <Grid item xs={12} sm={6}>
                            <TextField label="Certificate Name" fullWidth size="small" value={name} onChange={e => setName(e.target.value)} />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <TextField label="Issuing Organization" fullWidth size="small" value={issuer} onChange={e => setIssuer(e.target.value)} />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <TextField label="Issue Date" type="date" fullWidth size="small" value={date} onChange={e => setDate(e.target.value)} slotProps={{ inputLabel: { shrink: true } }} />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <Button
                                variant="outlined"
                                fullWidth
                                component="label"
                                color={file ? "success" : "primary"}
                                startIcon={<CloudUploadIcon />}
                                sx={{ height: '40px' }}
                            >
                                {file ? file.name : 'Upload PDF/Image'}
                                <input 
                                    type="file" 
                                    hidden 
                                    accept="image/*,application/pdf" 
                                    onChange={e => setFile(e.target.files?.[0] || null)}
                                />
                            </Button>
                        </Grid>
                        <Grid item xs={12}>
                            <Button variant="contained" fullWidth onClick={handleUpload} disabled={uploadMutation.isPending}>
                                {uploadMutation.isPending ? <CircularProgress size={24} color="inherit" /> : 'Upload Certificate'}
                            </Button>
                        </Grid>
                    </Grid>
                </CardContent>
            </Card>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {(certificates || []).map(cert => (
                    <Box key={cert.id} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', p: 2, border: '1px solid', borderColor: 'divider', borderRadius: 3 }}>
                        <Box>
                            <Typography variant="body1" sx={{ fontWeight: 700 }}>{cert.name}</Typography>
                            <Typography variant="body2" color="text.secondary">{cert.issuingOrganization} &bull; {new Date(cert.issueDate).toLocaleDateString()}</Typography>
                            <Button size="small" component="a" href={cert.certificateUrl} target="_blank" rel="noopener noreferrer">View Document</Button>
                        </Box>
                        <IconButton color="error" onClick={() => deleteMutation.mutate(cert.id)}>
                            <DeleteIcon />
                        </IconButton>
                    </Box>
                ))}
                {(certificates || []).length === 0 && (
                    <Typography variant="body2" color="text.secondary" align="center">No certificates added yet.</Typography>
                )}
            </Box>
        </Box>
    );
}

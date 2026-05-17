import { Box, Typography, Card, Chip, IconButton, Tooltip, Avatar } from '@mui/material';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined';
import { useAppointments } from '../../lib/hooks/useAppointments';
import { toast } from 'react-toastify';

export default function AdminAppointments() {
    const { allAppointmentsQuery, cancelAppointmentMutation } = useAppointments();

    const handleCancel = (id: string) => {
        if (window.confirm('Are you sure you want to cancel this appointment?')) {
            cancelAppointmentMutation.mutate(id, {
                onSuccess: () => toast.success('Appointment cancelled successfully.')
            });
        }
    };

    const columns: GridColDef[] = [
        { 
            field: 'patientName', 
            headerName: 'Patient', 
            flex: 1.5,
            renderCell: (params) => (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Avatar src={params.row.patientAvatar} sx={{ width: 32, height: 32 }} />
                    <Typography variant="body2">{params.value}</Typography>
                </Box>
            )
        },
        { 
            field: 'doctorName', 
            headerName: 'Doctor', 
            flex: 1.5,
            renderCell: (params) => (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Avatar src={params.row.doctorAvatar} sx={{ width: 32, height: 32 }} />
                    <Typography variant="body2">{params.value}</Typography>
                </Box>
            )
        },
        { field: 'service', headerName: 'Service', flex: 1.2 },
        { 
            field: 'scheduledAt', 
            headerName: 'Date & Time', 
            flex: 1.5,
            valueGetter: (params) => new Date(params).toLocaleString()
        },
        { 
            field: 'status', 
            headerName: 'Status', 
            width: 120,
            renderCell: (params) => {
                const color = params.value === 'Scheduled' ? 'primary' : params.value === 'Completed' ? 'success' : 'error';
                return <Chip label={params.value} size="small" color={color} variant="outlined" />;
            }
        },
        {
            field: 'actions',
            headerName: 'Actions',
            width: 80,
            renderCell: (params) => (
                params.row.status === 'Scheduled' && (
                    <Tooltip title="Cancel Appointment">
                        <IconButton color="error" onClick={() => handleCancel(params.row.id)}>
                            <CancelOutlinedIcon fontSize="small" />
                        </IconButton>
                    </Tooltip>
                )
            )
        }
    ];

    return (
        <Box>
            <Typography variant="h5" sx={{ fontWeight: 700, mb: 3 }}>Appointments Management</Typography>
            <Card sx={{ height: 600, borderRadius: 3, border: '1px solid', borderColor: 'divider' }} elevation={0}>
                <DataGrid
                    rows={allAppointmentsQuery.data || []}
                    columns={columns}
                    loading={allAppointmentsQuery.isLoading}
                    pageSizeOptions={[10, 25, 50]}
                    disableRowSelectionOnClick
                    sx={{ border: 'none' }}
                />
            </Card>
        </Box>
    );
}
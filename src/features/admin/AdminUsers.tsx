import { useState } from 'react';
import { Box, Typography, Card, Chip, IconButton, Tooltip } from '@mui/material';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import DeleteIcon from '@mui/icons-material/Delete';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import { useAdmin } from '../../lib/hooks/useAdmin';
import { toast } from 'react-toastify';
import AssignDoctorDialog from './AssignDoctorDialog';

export default function AdminUsers({ filterRole }: { filterRole?: string }) {
    const { usersQuery, deleteUserMutation } = useAdmin();
    const [assignPatient, setAssignPatient] = useState<any | null>(null);

    const handleDelete = (id: string) => {
        if(window.confirm('Delete this user?')) {
            deleteUserMutation.mutate(id, { onSuccess: () => toast.success('User deleted.') });
        }
    };

    const columns: GridColDef[] = [
        { field: 'firstName', headerName: 'First Name', flex: 1 },
        { field: 'lastName', headerName: 'Last Name', flex: 1 },
        { field: 'email', headerName: 'Email', flex: 1.5 },
        { 
            field: 'role', 
            headerName: 'Role', 
            width: 120,
            renderCell: (params) => <Chip label={params.value} size="small" color={params.value === 'Doctor' ? 'success' : 'primary'} />
        },
        {
            field: 'actions',
            headerName: 'Actions',
            width: 120,
            renderCell: (params) => (
                <Box sx={{ display: 'flex', gap: 1 }}>
                    {params.row.role === 'Patient' && (
                        <Tooltip title="Assign Doctor">
                            <IconButton color="primary" onClick={() => setAssignPatient(params.row)}>
                                <LocalHospitalIcon fontSize="small" />
                            </IconButton>
                        </Tooltip>
                    )}
                    <Tooltip title="Delete">
                        <IconButton color="error" onClick={() => handleDelete(params.row.id)}>
                            <DeleteIcon fontSize="small" />
                        </IconButton>
                    </Tooltip>
                </Box>
            )
        }
    ];

    const users = usersQuery.data || [];
    const filteredUsers = filterRole ? users.filter((u: any) => u.role?.toLowerCase() === filterRole.toLowerCase()) : users;

    return (
        <Box>
            <Typography variant="h4" sx={{ fontWeight: 700, mb: 3 }}>
                {filterRole ? `${filterRole}s` : 'All Users'}
            </Typography>
            <Card elevation={1} sx={{ borderRadius: 4 }}>
                <DataGrid
                    rows={filteredUsers}
                    columns={columns}
                    loading={usersQuery.isLoading}
                    autoHeight
                    initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
                    pageSizeOptions={[10]}
                    disableRowSelectionOnClick
                    sx={{ border: 'none', '& .MuiDataGrid-columnHeader': { bgcolor: '#F9F9FB', fontWeight: 700 } }}
                />
            </Card>

            {assignPatient && (
                <AssignDoctorDialog 
                    patient={assignPatient} 
                    open={!!assignPatient} 
                    onClose={() => setAssignPatient(null)} 
                />
            )}
        </Box>
    );
}

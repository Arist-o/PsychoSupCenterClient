import { useState } from 'react';
import { Box, Typography, Card, Chip, IconButton, Tooltip, Button, Dialog, DialogTitle, DialogContent, DialogActions, TextField } from '@mui/material';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import DeleteIcon from '@mui/icons-material/Delete';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import AddIcon from '@mui/icons-material/Add';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ManageAccountsIcon from '@mui/icons-material/ManageAccounts';
import { useAdmin } from '../../lib/hooks/useAdmin';
import { toast } from 'react-toastify';
import AssignDoctorDialog from './AssignDoctorDialog';
import AssignSpecializationDialog from './AssignSpecializationDialog';

export default function AdminUsers({ filterRole }: { filterRole?: string }) {
    const { usersQuery, deleteUserMutation, createAdminMutation, approveDoctorMutation } = useAdmin();
    const [assignPatient, setAssignPatient] = useState<any | null>(null);
    const [assignSpecializationDoctor, setAssignSpecializationDoctor] = useState<any | null>(null);
    const [createAdminOpen, setCreateAdminOpen] = useState(false);
    const [adminForm, setAdminForm] = useState({ email: '', firstName: '', lastName: '', password: '' });

    const handleDelete = (id: string) => {
        if(window.confirm('Delete this user?')) {
            deleteUserMutation.mutate(id, { onSuccess: () => toast.success('User deleted.') });
        }
    };

    const handleCreateAdmin = () => {
        createAdminMutation.mutate(adminForm, {
            onSuccess: () => {
                toast.success('Admin created successfully.');
                setCreateAdminOpen(false);
                setAdminForm({ email: '', firstName: '', lastName: '', password: '' });
            },
            onError: (err: any) => {
                toast.error(err?.response?.data?.message || 'Failed to create admin.');
            }
        });
    };

    const columns: GridColDef[] = [
        { field: 'firstName', headerName: 'First Name', flex: 1 },
        { field: 'lastName', headerName: 'Last Name', flex: 1 },
        { field: 'age', headerName: 'Age', width: 80 },
        { field: 'email', headerName: 'Email', flex: 1.5 },
        { 
            field: 'role', 
            headerName: 'Role', 
            width: 120,
            renderCell: (params) => <Chip label={params.value} size="small" color={params.value === 'Doctor' ? 'success' : params.value === 'Admin' ? 'error' : 'primary'} />
        },
        {
            field: 'actions',
            headerName: 'Actions',
            width: 120,
            renderCell: (params) => (
                <Box sx={{ display: 'flex', gap: 1 }}>
                    {params.row.role === 'Doctor' && !params.row.isActive && (
                        <Tooltip title="Approve Doctor">
                            <IconButton color="success" onClick={() => approveDoctorMutation.mutate(params.row.id, { onSuccess: () => toast.success('Doctor approved.') })}>
                                <CheckCircleIcon fontSize="small" />
                            </IconButton>
                        </Tooltip>
                    )}
                    {params.row.role === 'Doctor' && params.row.isActive && params.row.doctorProfileId && (
                        <Tooltip title="Manage Specializations">
                            <IconButton color="secondary" onClick={() => setAssignSpecializationDoctor(params.row)}>
                                <ManageAccountsIcon fontSize="small" />
                            </IconButton>
                        </Tooltip>
                    )}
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
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h4" sx={{ fontWeight: 700 }}>
                    {filterRole ? `${filterRole}s` : 'All Users'}
                </Typography>
                {(!filterRole || filterRole.toLowerCase() === 'admin') && (
                    <Button variant="contained" startIcon={<AddIcon />} onClick={() => setCreateAdminOpen(true)}>
                        Create Admin
                    </Button>
                )}
            </Box>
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

            {assignSpecializationDoctor && (
                <AssignSpecializationDialog
                    doctor={assignSpecializationDoctor}
                    open={!!assignSpecializationDoctor}
                    onClose={() => setAssignSpecializationDoctor(null)}
                />
            )}

            <Dialog open={createAdminOpen} onClose={() => setCreateAdminOpen(false)} maxWidth="xs" fullWidth>
                <DialogTitle>Create New Admin</DialogTitle>
                <DialogContent>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
                        <TextField label="First Name" value={adminForm.firstName} onChange={e => setAdminForm({...adminForm, firstName: e.target.value})} fullWidth size="small" />
                        <TextField label="Last Name" value={adminForm.lastName} onChange={e => setAdminForm({...adminForm, lastName: e.target.value})} fullWidth size="small" />
                        <TextField label="Email" type="email" value={adminForm.email} onChange={e => setAdminForm({...adminForm, email: e.target.value})} fullWidth size="small" />
                        <TextField label="Password" type="password" value={adminForm.password} onChange={e => setAdminForm({...adminForm, password: e.target.value})} fullWidth size="small" />
                    </Box>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setCreateAdminOpen(false)}>Cancel</Button>
                    <Button variant="contained" onClick={handleCreateAdmin} disabled={!adminForm.email || !adminForm.firstName || !adminForm.lastName || !adminForm.password || createAdminMutation.isPending}>Create</Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}

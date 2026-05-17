import { Box, Typography, Card, Chip, Grid } from '@mui/material';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import PeopleIcon from '@mui/icons-material/People';
import { useQuery } from '@tanstack/react-query';
import agent from '../../lib/api/agent';

export default function AdminBilling() {
    const { data: bills = [], isLoading } = useQuery({
        queryKey: ['billings', 'all'],
        queryFn: () => agent.Billing.getAll()
    });

    const columns: GridColDef[] = [
        { field: 'serviceName', headerName: 'Service', flex: 1 },
        { field: 'doctorName', headerName: 'Doctor', flex: 1 },
        {
            field: 'amount',
            headerName: 'Amount',
            width: 120,
            renderCell: (params) => <Typography variant="body2" sx={{ fontWeight: 700 }}>₴{params.value}</Typography>
        },
        {
            field: 'paymentStatus',
            headerName: 'Status',
            width: 120,
            renderCell: (params) => (
                <Chip label={params.value} size="small" color={params.value === 'Paid' ? 'success' : 'warning'} />
            )
        },
        { 
            field: 'createdAt', 
            headerName: 'Date', 
            width: 120,
            valueGetter: (params) => new Date(params).toLocaleDateString()
        },
    ];

    const totalRevenue = bills.filter((b: any) => b.paymentStatus === 'Paid').reduce((a, b) => a + b.amount, 0);
    const unpaidTotal = bills.filter((b: any) => b.paymentStatus === 'Pending').reduce((a, b) => a + b.amount, 0);

    return (
        <Box>
            <Typography variant="h4" sx={{ fontWeight: 700, mb: 3 }}>Billing Overview</Typography>
            <Grid container spacing={2} sx={{ mb: 3 }}>
              <Grid item xs={12} sm={4}>
                <Card elevation={1} sx={{ borderRadius: 4, bgcolor: '#E8F5E9' }}>
                  <Box sx={{ p: 2.5, display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <TrendingUpIcon sx={{ color: 'success.main' }} />
                    <Box>
                      <Typography variant="h5" sx={{ fontWeight: 700, color: 'success.main' }}>₴{totalRevenue}</Typography>
                      <Typography variant="body2" color="success.dark">Total Revenue</Typography>
                    </Box>
                  </Box>
                </Card>
              </Grid>
              <Grid item xs={12} sm={4}>
                <Card elevation={1} sx={{ borderRadius: 4, bgcolor: '#FEF5E7' }}>
                  <Box sx={{ p: 2.5, display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <ReceiptLongIcon sx={{ color: 'secondary.main' }} />
                    <Box>
                      <Typography variant="h5" sx={{ fontWeight: 700, color: 'secondary.main' }}>₴{unpaidTotal}</Typography>
                      <Typography variant="body2" color="secondary.dark">Outstanding</Typography>
                    </Box>
                  </Box>
                </Card>
              </Grid>
              <Grid item xs={12} sm={4}>
                <Card elevation={1} sx={{ borderRadius: 4, bgcolor: '#EEF5FD' }}>
                  <Box sx={{ p: 2.5, display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <PeopleIcon sx={{ color: 'primary.main' }} />
                    <Box>
                      <Typography variant="h5" sx={{ fontWeight: 700, color: 'primary.main' }}>{bills.length}</Typography>
                      <Typography variant="body2" color="primary.dark">Total Transactions</Typography>
                    </Box>
                  </Box>
                </Card>
              </Grid>
            </Grid>

            <Card elevation={1} sx={{ borderRadius: 4 }}>
                <DataGrid
                    rows={bills}
                    columns={columns}
                    autoHeight
                    loading={isLoading}
                    initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
                    pageSizeOptions={[10]}
                    disableRowSelectionOnClick
                    sx={{ border: 'none', '& .MuiDataGrid-columnHeader': { bgcolor: '#F9F9FB', fontWeight: 700 } }}
                />
            </Card>
        </Box>
    );
}

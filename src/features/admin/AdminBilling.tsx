import { Box, Typography, Card, Chip, Grid } from '@mui/material';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import PeopleIcon from '@mui/icons-material/People';
// Note: In a real app, AdminBilling would likely fetch ALL bills, not just by patient ID.
// For this migration, we assume the backend will eventually support `agent.Billing.getAll()`
// For now, we will mock the grid or use a placeholder array until the backend supports it.

const mockBills = [
  { id: 'b1', service: 'Initial Consultation', amount: 1200, status: 'Paid', date: '2026-05-01', doctorName: 'Dr. Olena Marchenko' },
  { id: 'b2', service: 'CBT Session', amount: 1000, status: 'Unpaid', date: '2026-05-05', doctorName: 'Dr. Olena Marchenko' }
];

export default function AdminBilling() {
    const columns: GridColDef[] = [
        { field: 'service', headerName: 'Service', flex: 1 },
        { field: 'doctorName', headerName: 'Doctor', flex: 1 },
        {
            field: 'amount',
            headerName: 'Amount',
            width: 120,
            renderCell: (params) => <Typography variant="body2" sx={{ fontWeight: 700 }}>₴{params.value}</Typography>
        },
        {
            field: 'status',
            headerName: 'Status',
            width: 120,
            renderCell: (params) => (
                <Chip label={params.value} size="small" color={params.value === 'Paid' ? 'success' : 'warning'} />
            )
        },
        { field: 'date', headerName: 'Date', width: 120 },
    ];

    const totalRevenue = mockBills.filter(b => b.status === 'Paid').reduce((a, b) => a + b.amount, 0);
    const unpaidTotal = mockBills.filter(b => b.status === 'Unpaid').reduce((a, b) => a + b.amount, 0);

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
                      <Typography variant="h5" sx={{ fontWeight: 700, color: 'primary.main' }}>{mockBills.length}</Typography>
                      <Typography variant="body2" color="primary.dark">Total Transactions</Typography>
                    </Box>
                  </Box>
                </Card>
              </Grid>
            </Grid>

            <Card elevation={1} sx={{ borderRadius: 4 }}>
                <DataGrid
                    rows={mockBills}
                    columns={columns}
                    autoHeight
                    initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
                    pageSizeOptions={[10]}
                    disableRowSelectionOnClick
                    sx={{ border: 'none', '& .MuiDataGrid-columnHeader': { bgcolor: '#F9F9FB', fontWeight: 700 } }}
                />
            </Card>
        </Box>
    );
}

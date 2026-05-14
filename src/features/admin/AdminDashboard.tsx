import { Box, Card, CardContent, Typography, Grid, Button, CircularProgress } from '@mui/material';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer } from 'recharts';
import DownloadIcon from '@mui/icons-material/Download';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import { useQuery } from '@tanstack/react-query';
import agent from '../../lib/api/agent';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';

export default function AdminDashboard() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ['adminStats'],
    queryFn: () => agent.Admin.getDashboardStats(),
    refetchInterval: 15000,
  });

  const exportPDF = () => {
    if (!stats) return;
    const doc = new jsPDF();
    doc.text('PsychoSupport Center - Analytics Report', 14, 15);
    doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, 25);
    
    autoTable(doc, {
      startY: 35,
      head: [['Metric', 'Value']],
      body: [
        ['Total Patients', stats.totalPatients],
        ['Total Doctors', stats.totalDoctors],
        ['Total Appointments', stats.totalAppointments],
        ['Total Revenue', `UAH ${stats.totalRevenue}`]
      ]
    });

    const monthData = stats.appointmentsPerMonth.map((m: any) => [m.month, m.count]);
    autoTable(doc, {
      startY: (doc as any).lastAutoTable.finalY + 15,
      head: [['Month', 'Appointments']],
      body: monthData
    });

    doc.save('analytics-report.pdf');
  };

  const exportExcel = () => {
    if (!stats) return;
    const summaryData = [
      { Metric: 'Total Patients', Value: stats.totalPatients },
      { Metric: 'Total Doctors', Value: stats.totalDoctors },
      { Metric: 'Total Appointments', Value: stats.totalAppointments },
      { Metric: 'Total Revenue', Value: stats.totalRevenue }
    ];
    
    const ws1 = XLSX.utils.json_to_sheet(summaryData);
    const ws2 = XLSX.utils.json_to_sheet(stats.appointmentsPerMonth);
    
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws1, "Summary");
    XLSX.utils.book_append_sheet(wb, ws2, "Monthly Activity");
    
    XLSX.writeFile(wb, 'analytics-report.xlsx');
  };

  if (isLoading) return <CircularProgress />;
  if (!stats) return <Typography>Failed to load statistics.</Typography>;

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 700 }}>Analytics & Reports</Typography>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button variant="outlined" startIcon={<PictureAsPdfIcon />} onClick={exportPDF}>
            Export PDF
          </Button>
          <Button variant="contained" startIcon={<DownloadIcon />} onClick={exportExcel}>
            Export Excel
          </Button>
        </Box>
      </Box>

      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card elevation={1} sx={{ borderRadius: 3, bgcolor: '#EEF5FD' }}>
            <CardContent>
              <Typography color="text.secondary" gutterBottom>Total Patients</Typography>
              <Typography variant="h4" sx={{ fontWeight: 700, color: '#4A90E2' }}>{stats.totalPatients}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card elevation={1} sx={{ borderRadius: 3, bgcolor: '#F5F5F5' }}>
            <CardContent>
              <Typography color="text.secondary" gutterBottom>Total Doctors</Typography>
              <Typography variant="h4" sx={{ fontWeight: 700 }}>{stats.totalDoctors}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card elevation={1} sx={{ borderRadius: 3, bgcolor: '#E8F5E9' }}>
            <CardContent>
              <Typography color="text.secondary" gutterBottom>Appointments (YTD)</Typography>
              <Typography variant="h4" sx={{ fontWeight: 700, color: '#2E7D32' }}>{stats.totalAppointments}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card elevation={1} sx={{ borderRadius: 3, bgcolor: '#FEF5E7' }}>
            <CardContent>
              <Typography color="text.secondary" gutterBottom>Total Revenue</Typography>
              <Typography variant="h4" sx={{ fontWeight: 700, color: '#F39C12' }}>₴{stats.totalRevenue}</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Card elevation={1} sx={{ borderRadius: 4, p: 3, mb: 4 }}>
        <Typography variant="h6" sx={{ fontWeight: 700, mb: 3 }}>Appointments Overview</Typography>
        <Box sx={{ height: 350 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={stats.appointmentsPerMonth} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="month" axisLine={false} tickLine={false} />
              <YAxis axisLine={false} tickLine={false} />
              <RechartsTooltip cursor={{ fill: 'rgba(74, 144, 226, 0.1)' }} contentStyle={{ borderRadius: 8, border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
              <Bar dataKey="count" fill="#4A90E2" radius={[4, 4, 0, 0]} maxBarSize={50} />
            </BarChart>
          </ResponsiveContainer>
        </Box>
      </Card>
    </Box>
  );
}

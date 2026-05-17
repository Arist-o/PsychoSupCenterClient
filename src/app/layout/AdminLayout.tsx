import { Box, Drawer, List, ListItemButton, ListItemIcon, ListItemText, Typography, Divider } from '@mui/material';
import PeopleIcon from '@mui/icons-material/People';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import PersonIcon from '@mui/icons-material/Person';
import CategoryIcon from '@mui/icons-material/Category';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import PsychologyIcon from '@mui/icons-material/Psychology';
import DashboardIcon from '@mui/icons-material/Dashboard';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import { Outlet, useNavigate, useLocation } from 'react-router';

const DRAWER_WIDTH = 240;

const navItems = [
  { id: 'analytics', label: 'Dashboard', icon: <DashboardIcon />, path: '/admin/analytics' },
  { id: 'users', label: 'Users', icon: <PeopleIcon />, path: '/admin/users' },
  { id: 'doctors', label: 'Doctors', icon: <LocalHospitalIcon />, path: '/admin/doctors' },
  { id: 'patients', label: 'Patients', icon: <PersonIcon />, path: '/admin/patients' },
  { id: 'appointments', label: 'Appointments', icon: <CalendarMonthIcon />, path: '/admin/appointments' },
  { id: 'specializations', label: 'Specializations', icon: <CategoryIcon />, path: '/admin/specializations' },
  { id: 'billing', label: 'Billing Overview', icon: <ReceiptLongIcon />, path: '/admin/billing' },
];

export default function AdminLayout() {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <Box sx={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
      {/* Persistent Drawer */}
      <Drawer
        variant="permanent"
        sx={{
          width: DRAWER_WIDTH,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: DRAWER_WIDTH,
            boxSizing: 'border-box',
            position: 'relative',
            height: '100%',
            bgcolor: '#1A1A2E',
            color: 'white',
          },
        }}
      >
        <Box sx={{ p: 2.5, display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <PsychologyIcon sx={{ color: '#4A90E2' }} />
          <Box>
            <Typography variant="body1" sx={{ fontWeight: 700, color: 'white' }}>Admin Panel</Typography>
            <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.5)' }}>PsychoSupport Center</Typography>
          </Box>
        </Box>
        <Divider sx={{ borderColor: 'rgba(255,255,255,0.1)' }} />
        <List sx={{ pt: 1 }}>
          {navItems.map(item => {
            const isSelected = location.pathname.startsWith(item.path);
            return (
              <ListItemButton
                key={item.id}
                selected={isSelected}
                onClick={() => navigate(item.path)}
                sx={{
                  mx: 1,
                  borderRadius: 2,
                  mb: 0.5,
                  '&.Mui-selected': {
                    bgcolor: '#4A90E2',
                    '&:hover': { bgcolor: '#4A90E2' },
                  },
                  '&:hover': { bgcolor: 'rgba(255,255,255,0.08)' },
                }}
              >
                <ListItemIcon sx={{ minWidth: 36, color: isSelected ? 'white' : 'rgba(255,255,255,0.6)' }}>
                  {item.icon}
                </ListItemIcon>
                <ListItemText
                  primary={item.label}
                  slotProps={{
                    primary: {
                      variant: 'body2',
                      sx: {
                        fontWeight: isSelected ? 700 : 400,
                        color: isSelected ? 'white' : 'rgba(255,255,255,0.7)',
                      }
                    }
                  }}
                />
              </ListItemButton>
            );
          })}
        </List>
      </Drawer>

      {/* Main content */}
      <Box sx={{ flex: 1, p: 3, overflow: 'auto', bgcolor: 'background.default' }}>
        <Outlet />
      </Box>
    </Box>
  );
}

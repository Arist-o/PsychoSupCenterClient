import { useState } from 'react';
import { AppBar, Toolbar, Typography, Button, IconButton, Avatar, Badge, Chip, Menu, MenuItem, Drawer, List, ListItemButton, ListItemText, Divider, Box, useMediaQuery } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import NotificationsOutlinedIcon from '@mui/icons-material/NotificationsOutlined';
import MenuIcon from '@mui/icons-material/Menu';
import PsychologyIcon from '@mui/icons-material/Psychology';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import LogoutIcon from '@mui/icons-material/Logout';
import SettingsIcon from '@mui/icons-material/Settings';
import { useNavigate, useLocation } from 'react-router';
import { useAuth } from '../../lib/hooks/useAuth';

const roleColors: Record<string, 'primary' | 'secondary' | 'success'> = {
  patient: 'primary',
  doctor: 'success',
  admin: 'secondary',
};

const patientNav = [
  { label: 'Dashboard', view: '/dashboard' },
  { label: 'Find a Doctor', view: '/doctors' },
  { label: 'Messages', view: '/chat' },
  { label: 'My Tests', view: '/tests' },
];

const doctorNav = [
  { label: 'Dashboard', view: '/dashboard' },
  { label: 'Messages', view: '/chat' },
  { label: 'My Tests', view: '/tests' },
];

const adminNav = [
  { label: 'Admin Panel', view: '/admin' },
  { label: 'Doctors', view: '/doctors' },
];

export default function TopHeader() {
  const { userQuery, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [notiAnchor, setNotiAnchor] = useState<null | HTMLElement>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Fallback for dev UI before API is fully returning the correct User DTO structure
  const user = userQuery.data || { firstName: 'Ivan', lastName: 'P', role: 'patient', avatar: undefined };

  const currentRole = user.role?.toLowerCase() || 'patient';
  const navItems = currentRole === 'patient' ? patientNav : currentRole === 'doctor' ? doctorNav : adminNav;

  const handleLogout = () => {
    logout();
    setAnchorEl(null);
  };

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{ bgcolor: 'background.paper', borderBottom: '1px solid rgba(0,0,0,0.08)', zIndex: theme.zIndex.appBar }}
    >
      <Toolbar sx={{ px: { xs: 2, md: 4 }, gap: 2 }}>
        {/* Logo */}
        <Box
          sx={{ display: 'flex', alignItems: 'center', gap: 1, cursor: 'pointer', mr: 2 }}
          onClick={() => navigate('/dashboard')}
        >
          <PsychologyIcon sx={{ color: 'primary.main', fontSize: 32 }} />
          <Typography variant="h6" sx={{ color: 'primary.main', fontWeight: 700, display: { xs: 'none', sm: 'block' } }}>
            PsychoSupport
          </Typography>
        </Box>

        {/* Center nav links */}
        {!isMobile && (
          <Box sx={{ display: 'flex', gap: 0.5, flex: 1, justifyContent: 'center' }}>
            {navItems.map((item) => (
              <Button
                key={item.view}
                onClick={() => navigate(item.view)}
                sx={{
                  color: location.pathname.startsWith(item.view) ? 'primary.main' : 'text.secondary',
                  fontWeight: location.pathname.startsWith(item.view) ? 700 : 500,
                  borderBottom: location.pathname.startsWith(item.view) ? '2px solid' : '2px solid transparent',
                  borderRadius: 0,
                  px: 2,
                  py: 1.5,
                }}
              >
                {item.label}
              </Button>
            ))}
          </Box>
        )}

        <Box sx={{ flex: isMobile ? 1 : 'initial' }} />

        {/* Notifications */}
        <IconButton size="small" sx={{ color: 'text.secondary' }} onClick={(e) => setNotiAnchor(e.currentTarget)}>
          <Badge badgeContent={3} color="error">
            <NotificationsOutlinedIcon />
          </Badge>
        </IconButton>

        <Menu
          anchorEl={notiAnchor}
          open={Boolean(notiAnchor)}
          onClose={() => setNotiAnchor(null)}
          slotProps={{ paper: { sx: { borderRadius: 3, minWidth: 280, mt: 1, p: 1 } } }}
        >
          <Typography variant="subtitle2" sx={{ px: 2, py: 1, fontWeight: 700 }}>Notifications</Typography>
          <Divider sx={{ mb: 1 }} />
          <MenuItem onClick={() => setNotiAnchor(null)}>
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 600 }}>New message from Dr. Smith</Typography>
              <Typography variant="caption" color="text.secondary">2 minutes ago</Typography>
            </Box>
          </MenuItem>
          <MenuItem onClick={() => setNotiAnchor(null)}>
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 600 }}>Appointment confirmed</Typography>
              <Typography variant="caption" color="text.secondary">1 hour ago</Typography>
            </Box>
          </MenuItem>
          <MenuItem onClick={() => setNotiAnchor(null)}>
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 600 }}>Test results available</Typography>
              <Typography variant="caption" color="text.secondary">Yesterday</Typography>
            </Box>
          </MenuItem>
          <Button fullWidth size="small" sx={{ mt: 1 }}>View all</Button>
        </Menu>

        {/* Avatar / User menu */}
        <IconButton onClick={(e) => setAnchorEl(e.currentTarget)} sx={{ p: 0.5 }}>
          <Avatar
            src={user.photoUrl}
            sx={{ width: 36, height: 36, bgcolor: 'primary.main', fontSize: '0.875rem' }}
          >
            {user.firstName?.[0]}{user.lastName?.[0]}
          </Avatar>
        </IconButton>

        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={() => setAnchorEl(null)}
          slotProps={{ paper: { sx: { borderRadius: 3, minWidth: 200, mt: 1 } } }}
        >
          <Box sx={{ px: 2, py: 1.5 }}>
            <Typography variant="body1" sx={{ fontWeight: 600 }}>
              {user.firstName} {user.lastName}
            </Typography>
            <Chip
              label={user.roles?.[0] || 'User'}
              size="small"
              color={roleColors[currentRole]}
              sx={{ mt: 0.5, textTransform: 'capitalize' }}
            />
          </Box>
          <Divider />
          <MenuItem onClick={() => { navigate('/profile'); setAnchorEl(null); }}>
            <AccountCircleIcon sx={{ mr: 1, fontSize: 20 }} /> Profile Settings
          </MenuItem>
          <Divider />
          <MenuItem onClick={handleLogout} sx={{ color: 'error.main' }}>
            <LogoutIcon sx={{ mr: 1, fontSize: 20 }} /> Logout
          </MenuItem>
        </Menu>

        {/* Mobile hamburger */}
        {isMobile && (
          <IconButton onClick={() => setDrawerOpen(true)} sx={{ color: 'text.secondary' }}>
            <MenuIcon />
          </IconButton>
        )}

        {/* Mobile Drawer */}
        <Drawer anchor="right" open={drawerOpen} onClose={() => setDrawerOpen(false)}>
          <Box sx={{ width: 260, pt: 2 }}>
            <Box sx={{ px: 2, pb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
              <PsychologyIcon sx={{ color: 'primary.main' }} />
              <Typography variant="h6" color="primary" sx={{ fontWeight: 700 }}>PsychoSupport</Typography>
            </Box>
            <Divider />
            <List>
              {navItems.map((item) => (
                <ListItemButton
                  key={item.view}
                  selected={location.pathname.startsWith(item.view)}
                  onClick={() => { navigate(item.view); setDrawerOpen(false); }}
                >
                  <ListItemText primary={item.label} />
                </ListItemButton>
              ))}
              <Divider sx={{ my: 1 }} />
              <ListItemButton onClick={() => { navigate('/profile'); setDrawerOpen(false); }}>
                <ListItemText primary="Profile Settings" />
              </ListItemButton>
              <ListItemButton onClick={handleLogout} sx={{ color: 'error.main' }}>
                <ListItemText primary="Logout" />
              </ListItemButton>
            </List>
          </Box>
        </Drawer>
      </Toolbar>
    </AppBar>
  );
}

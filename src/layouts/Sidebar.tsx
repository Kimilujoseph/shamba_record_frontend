import { NavLink, useNavigate } from 'react-router-dom';
import {
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Divider,
  Box,
  Typography,
  useTheme, // Import useTheme for breakpoints
  useMediaQuery, // Import useMediaQuery for responsive behavior
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  Agriculture as FieldIcon,
  PersonAdd as RegisterIcon,
  ExitToApp as LogoutIcon,
  PeopleAlt as UsersIcon, // New icon for User Management
} from '@mui/icons-material';
import { useAuth } from '../auth/AuthContext';

interface SidebarProps {
  drawerWidth: number;
  sidebarOpen: boolean; // New prop
  handleDrawerToggle: () => void; // New prop
}

const Sidebar: React.FC<SidebarProps> = ({ drawerWidth, sidebarOpen, handleDrawerToggle }) => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md')); // Match MainLayout's media query

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { text: 'Dashboard', icon: <DashboardIcon />, path: '/dashboard' },
    { text: 'Fields', icon: <FieldIcon />, path: '/fields' },
    ...(isAdmin ? [{ text: 'User Management', icon: <UsersIcon />, path: '/users' }] : []), // Use UsersIcon
  ];

  return (
    <Drawer
      variant={isMobile ? 'temporary' : 'permanent'} // Temporary on mobile, permanent on desktop
      open={sidebarOpen} // Controls visibility
      onClose={handleDrawerToggle} // Close on click outside for temporary drawer
      ModalProps={{
        keepMounted: true, // Better open performance on mobile.
      }}
      sx={{
        flexShrink: 0, // Still necessary for flex container behavior
        [`& .MuiDrawer-paper`]: {
          width: sidebarOpen ? drawerWidth : (isMobile ? drawerWidth : 0),
          boxSizing: 'border-box',
          transition: theme.transitions.create('width', {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.enteringScreen,
          }),
          overflowX: 'hidden',
        },
      }}
    >
      <Toolbar>
        <Typography variant="h6" noWrap component="div" color="primary" fontWeight="bold">
          🌱 SmartSeason
        </Typography>
      </Toolbar>
      <Divider />
      <Box sx={{ overflow: 'auto', flexGrow: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', height: '100%' }}>
        <List>
          {navItems.map((item) => (
            <ListItem key={item.text} disablePadding>
              <ListItemButton component={NavLink} to={item.path} onClick={isMobile ? handleDrawerToggle : undefined}> {/* Close sidebar on navigation on mobile */}
                <ListItemIcon>{item.icon}</ListItemIcon>
                <ListItemText primary={item.text} />
              </ListItemButton>
            </ListItem>
          ))}
        </List>
        <Box>
          <Divider />
          <List>
            <ListItem disablePadding>
              <ListItemButton onClick={handleLogout}>
                <ListItemIcon>
                  <LogoutIcon />
                </ListItemIcon>
                <ListItemText primary="Logout" />
              </ListItemButton>
            </ListItem>
          </List>
          <Box p={2}>
            <Typography variant="body2" color="text.secondary">
              Logged in as: {user?.email} ({user?.role})
            </Typography>
          </Box>
        </Box>
      </Box>
    </Drawer>
  );
};

export default Sidebar;
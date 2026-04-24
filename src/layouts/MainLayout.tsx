import { useState } from 'react'; // Import useState
import { Outlet } from 'react-router-dom';
import { Box, Toolbar, useMediaQuery, Theme } from '@mui/material'; // Import useMediaQuery and Theme
import Sidebar from './Sidebar';
import Topbar from './Topbar';

const drawerWidth = 260;

const MainLayout: React.FC = () => {
  const isMobile = useMediaQuery((theme: Theme) => theme.breakpoints.down('md')); // Detect mobile view
  const [sidebarOpen, setSidebarOpen] = useState(!isMobile); // Sidebar open by default on desktop, closed on mobile

  const handleDrawerToggle = () => {
    setSidebarOpen(!sidebarOpen);
  };

  return (
    <Box sx={{ display: 'flex' }}>
      <Topbar handleDrawerToggle={handleDrawerToggle} /> {/* Pass handleDrawerToggle to Topbar */}
      <Sidebar
        drawerWidth={drawerWidth}
        sidebarOpen={sidebarOpen}
        handleDrawerToggle={handleDrawerToggle} // Pass to sidebar as well for temporary drawer close
      />
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          // Conditional margin-left for desktop when sidebar is open
          ml: isMobile ? 0 : (sidebarOpen ? `${drawerWidth}px` : 0),
          minHeight: '100vh',
          backgroundColor: 'background.default',
          transition: (theme) =>
            theme.transitions.create(['margin'], { // Only transition margin
              easing: theme.transitions.easing.sharp,
              duration: theme.transitions.duration.leavingScreen,
            }),
          // On mobile, the main content should always take full width
          width: '100%',
        }}
      >
        <Toolbar /> {/* Spacer for fixed AppBar */}
        <Outlet />
      </Box>
    </Box>
  );
};

export default MainLayout;
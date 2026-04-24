import { AppBar, Toolbar, Typography, IconButton, Box } from '@mui/material';
import { Menu as MenuIcon } from '@mui/icons-material';

interface TopbarProps {
  handleDrawerToggle: () => void;
}

const Topbar: React.FC<TopbarProps> = ({ handleDrawerToggle }) => {
  return (
    <AppBar
      position="fixed"
      sx={{
        zIndex: (theme) => theme.zIndex.drawer + 1,
        // Changed background color to primary.main and text color to white
        backgroundColor: 'primary.main',
        color: 'white',
        boxShadow: '0px 1px 4px rgba(0,0,0,0.05)',
      }}
    >
      <Toolbar>
        <IconButton
          color="inherit"
          aria-label="open drawer"
          edge="start"
          onClick={handleDrawerToggle} // Hook up the toggle function
          sx={{ mr: 2 }} // Removed display: { md: 'none' } to make it always visible
        >
          <MenuIcon />
        </IconButton>
        <Typography variant="h6" noWrap component="div" sx={{ flexGrow: 1 }}>
          Shamba Records {/* Changed title text */}
        </Typography>
        <Box>
          {/* Additional header actions can go here */}
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Topbar;
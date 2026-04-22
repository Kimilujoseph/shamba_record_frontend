import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { AuthProvider } from './auth/AuthContext';
import ProtectedRoute from './auth/ProtectedRoute';
import MainLayout from './layouts/MainLayout';
import LoginPage from './scenes/login/LoginPage';
import DashboardPage from './scenes/dashboard/DashboardPage';
import UsersListPage from './scenes/users/UsersListPage';
import FieldsListPage from './scenes/fields/FieldsListPage';
import FieldDetailPage from './scenes/fields/FieldDetailPage';
import CreateFieldPage from './scenes/fields/CreateFieldPage';
import UnauthorizedPage from './scenes/unauthorized/UnauthorizedPage';
import { ColorModeContext, useMode } from './theme.tsx';

function App() {
  const [theme, colorMode] = useMode();

  return (
    <ColorModeContext.Provider value={colorMode}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <BrowserRouter>
          <AuthProvider>
            <Routes>
              {/* Public routes */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/unauthorized" element={<UnauthorizedPage />} />

              {/* Protected routes with layout */}
              <Route element={<ProtectedRoute />}>
                <Route element={<MainLayout />}>
                  <Route path="/" element={<Navigate to="/dashboard" replace />} />
                  <Route path="/dashboard" element={<DashboardPage />} />
                  <Route path="/fields" element={<FieldsListPage />} />
                  <Route path="/fields/:id" element={<FieldDetailPage />} />

                  {/* Admin only routes */}
                  <Route element={<ProtectedRoute requiredRole="ADMIN" />}>
                    <Route path="/users" element={<UsersListPage />} />
                    <Route path="/fields/create" element={<CreateFieldPage />} />
                  </Route>
                </Route>
              </Route>

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </AuthProvider>
        </BrowserRouter>
      </ThemeProvider>
    </ColorModeContext.Provider>
  );
}

export default App;

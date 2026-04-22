# SmartSeason Field Monitoring System - Frontend Implementation Guide

**Version:** 1.0  
**Target Audience:** Coding Agent / Developer  
**Goal:** Build a clean, role-based React frontend using Material-UI, React Router, Axios, and Recharts, consuming the SmartSeason backend API.

---

## Table of Contents

1. [Tech Stack & Dependencies](#1-tech-stack--dependencies)
2. [Project Structure](#2-project-structure)
3. [Environment Configuration](#3-environment-configuration)
4. [API Integration Layer](#4-api-integration-layer)
   - 4.1 Axios Instance
   - 4.2 Authentication API
   - 4.3 Field API
   - 4.4 Dashboard API
5. [Authentication & Authorization](#5-authentication--authorization)
   - 5.1 Auth Context
   - 5.2 Protected Route Wrapper
6. [Routing Setup](#6-routing-setup)
7. [Theme Configuration](#7-theme-configuration)
8. [Layout Components](#8-layout-components)
   - 8.1 Main Layout
   - 8.2 Sidebar Navigation
   - 8.3 Topbar
9. [Pages (Scenes)](#9-pages-scenes)
   - 9.1 Login Page
   - 9.2 Register Page (Admin only)
   - 9.3 Dashboard Page
   - 9.4 Fields List Page
   - 9.5 Field Detail / Edit Page
   - 9.6 Create Field Page (Admin only)
10. [Reusable Components](#10-reusable-components)
    - 10.1 StatusChip
    - 10.2 StageChip
    - 10.3 ConfirmationDialog
    - 10.4 LoadingSpinner
11. [Running the Application](#11-running-the-application)
12. [Implementation Checklist](#12-implementation-checklist)

---

## 1. Tech Stack & Dependencies

The project already includes all necessary dependencies. Key libraries we will use:

| Library              | Purpose                                        |
| -------------------- | ---------------------------------------------- |
| React 19             | UI library                                     |
| Vite                 | Build tool                                     |
| Material-UI (MUI) v7 | Component library and theming                  |
| MUI X Data Grid      | Advanced table for fields list                 |
| React Router v7      | Client-side routing                            |
| Axios                | HTTP client                                    |
| React Hook Form      | Form management (preferred over Formik)        |
| Zod (optional)       | Schema validation (install if needed)          |
| Recharts             | Charts for dashboard (simpler than Nivo)       |
| js-cookie            | Manage auth token in cookies                   |
| Tailwind CSS v4      | Utility-first styling (optional alongside MUI) |

**Note:** We will primarily use MUI components for UI consistency. Tailwind can be used for minor spacing adjustments if desired.

---

## 2. Project Structure

Given the existing folder layout, we will organize the frontend as follows:

frontend/
├── public/
├── src/
│ ├── api/ # Axios instance and API modules
│ │ ├── client.ts
│ │ ├── auth.ts
│ │ ├── fields.ts
│ │ └── dashboard.ts
│ ├── auth/ # Authentication context and guards
│ │ ├── AuthContext.tsx
│ │ └── ProtectedRoute.tsx
│ ├── components/ # Reusable UI components
│ │ ├── StatusChip.tsx
│ │ ├── StageChip.tsx
│ │ ├── ConfirmationDialog.tsx
│ │ └── LoadingSpinner.tsx
│ ├── layouts/ # Layout components
│ │ ├── MainLayout.tsx
│ │ ├── Sidebar.tsx
│ │ └── Topbar.tsx
│ ├── scenes/ # Page-level components
│ │ ├── login/
│ │ │ └── LoginPage.tsx
│ │ ├── register/
│ │ │ └── RegisterPage.tsx
│ │ ├── dashboard/
│ │ │ └── DashboardPage.tsx
│ │ ├── fields/
│ │ │ ├── FieldsListPage.tsx
│ │ │ ├── FieldDetailPage.tsx
│ │ │ └── CreateFieldPage.tsx
│ │ └── unauthorized/
│ │ └── UnauthorizedPage.tsx
│ ├── data/ # Static data, constants, mock data (optional)
│ ├── theme.js # MUI theme configuration
│ ├── main.jsx # Entry point
│ ├── App.jsx # Root component with routes
│ └── index.css # Global styles
├── .env.example
├── package.json
└── vite.config.js

---

## 3. Environment Configuration

Create a `.env` file in the frontend root (add `.env.example` to version control):

---

## 3. Environment Configuration

Create a `.env` file in the frontend root (add `.env.example` to version control):

VITE_API_BASE_URL=http://localhost:5000/api

---

## 4. API Integration Layer

### 4.1 Axios Instance

**File:** `src/api/client.ts`

```typescript
import axios from 'axios';
import Cookies from 'js-cookie';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = Cookies.get('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to handle common errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      Cookies.remove('token');
      Cookies.remove('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;

.2 Authentication API
File: src/api/auth.ts

typescript
import api from './client';

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  role?: 'ADMIN' | 'AGENT';
}

export interface AuthResponse {
  user: {
    id: string;
    email: string;
    role: string;
  };
  token: string;
}

export const authApi = {
  login: (credentials: LoginCredentials) =>
    api.post<AuthResponse>('/auth/login', credentials),

  register: (data: RegisterData) =>
    api.post<AuthResponse>('/auth/register', data),
};
4.3 Field API
File: src/api/fields.ts

typescript
import api from './client';

export interface Field {
  id: string;
  name: string;
  cropType: string;
  plantingDate: string;
  stage: 'PLANTED' | 'GROWING' | 'READY' | 'HARVESTED';
  notes: string | null;
  status: 'ACTIVE' | 'AT_RISK' | 'COMPLETED' | null;
  assignedTo: {
    id: string;
    email: string;
  } | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateFieldData {
  name: string;
  cropType: string;
  plantingDate: string; // ISO date
  assignedToId?: string;
}

export interface UpdateFieldData {
  name?: string;
  cropType?: string;
  plantingDate?: string;
  stage?: 'PLANTED' | 'GROWING' | 'READY' | 'HARVESTED';
  notes?: string;
  assignedToId?: string | null;
}

export const fieldsApi = {
  getAll: () => api.get<Field[]>('/fields'),

  getById: (id: string) => api.get<Field>(`/fields/${id}`),

  create: (data: CreateFieldData) => api.post<Field>('/fields', data),

  update: (id: string, data: UpdateFieldData) =>
    api.put<Field>(`/fields/${id}`, data),

  delete: (id: string) => api.delete(`/fields/${id}`),
};
4.4 Dashboard API
File: src/api/dashboard.ts

typescript
import api from './client';

export interface DashboardSummary {
  total: number;
  byStatus: {
    ACTIVE: number;
    AT_RISK: number;
    COMPLETED: number;
  };
  byStage?: {
    PLANTED: number;
    GROWING: number;
    READY: number;
    HARVESTED: number;
  };
}

export const dashboardApi = {
  getSummary: () => api.get<DashboardSummary>('/dashboard/summary'),
};
5. Authentication & Authorization
5.1 Auth Context
File: src/auth/AuthContext.tsx

tsx
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import Cookies from 'js-cookie';
import { authApi, AuthResponse } from '../api/auth';

interface User {
  id: string;
  email: string;
  role: 'ADMIN' | 'AGENT';
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: Parameters<typeof authApi.register>[0]) => Promise<void>;
  logout: () => void;
  isAdmin: boolean;
  isAgent: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = Cookies.get('user');
    const token = Cookies.get('token');
    if (storedUser && token) {
      try {
        setUser(JSON.parse(storedUser));
      } catch {
        Cookies.remove('user');
        Cookies.remove('token');
      }
    }
    setLoading(false);
  }, []);

  const handleAuthResponse = (response: AuthResponse) => {
    const { user, token } = response;
    Cookies.set('token', token, { expires: 7 });
    Cookies.set('user', JSON.stringify(user), { expires: 7 });
    setUser(user);
  };

  const login = async (email: string, password: string) => {
    const response = await authApi.login({ email, password });
    handleAuthResponse(response.data);
  };

  const register = async (data: Parameters<typeof authApi.register>[0]) => {
    const response = await authApi.register(data);
    handleAuthResponse(response.data);
  };

  const logout = () => {
    Cookies.remove('token');
    Cookies.remove('user');
    setUser(null);
  };

  const value: AuthContextType = {
    user,
    loading,
    login,
    register,
    logout,
    isAdmin: user?.role === 'ADMIN',
    isAgent: user?.role === 'AGENT',
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
5.2 Protected Route Wrapper
File: src/auth/ProtectedRoute.tsx

tsx
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { CircularProgress, Box } from '@mui/material';

interface ProtectedRouteProps {
  requiredRole?: 'ADMIN' | 'AGENT';
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ requiredRole }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh">
        <CircularProgress />
      </Box>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (requiredRole && user.role !== requiredRole) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
6. Routing Setup
File: src/App.jsx

jsx
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { AuthProvider } from './auth/AuthContext';
import ProtectedRoute from './auth/ProtectedRoute';
import MainLayout from './layouts/MainLayout';
import LoginPage from './scenes/login/LoginPage';
import RegisterPage from './scenes/register/RegisterPage';
import DashboardPage from './scenes/dashboard/DashboardPage';
import FieldsListPage from './scenes/fields/FieldsListPage';
import FieldDetailPage from './scenes/fields/FieldDetailPage';
import CreateFieldPage from './scenes/fields/CreateFieldPage';
import UnauthorizedPage from './scenes/unauthorized/UnauthorizedPage';
import theme from './theme';

function App() {
  return (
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
                  <Route path="/register" element={<RegisterPage />} />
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
  );
}

export default App;


for theme confuguration we have an existing one theme.js in the root folder
8. Layout Components
8.1 Main Layout
File: src/layouts/MainLayout.tsx

tsx
import { Outlet } from 'react-router-dom';
import { Box, Toolbar } from '@mui/material';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

const drawerWidth = 260;

const MainLayout: React.FC = () => {
  return (
    <Box sx={{ display: 'flex' }}>
      <Topbar />
      <Sidebar drawerWidth={drawerWidth} />
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          width: { sm: `calc(100% - ${drawerWidth}px)` },
          minHeight: '100vh',
          backgroundColor: 'background.default',
        }}
      >
        <Toolbar /> {/* Spacer for fixed AppBar */}
        <Outlet />
      </Box>
    </Box>
  );
};

export default MainLayout;
8.2 Sidebar Navigation
File: src/layouts/Sidebar.tsx

tsx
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
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  Agriculture as FieldIcon,
  PersonAdd as RegisterIcon,
  ExitToApp as LogoutIcon,
} from '@mui/icons-material';
import { useAuth } from '../auth/AuthContext';

interface SidebarProps {
  drawerWidth: number;
}

const Sidebar: React.FC<SidebarProps> = ({ drawerWidth }) => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { text: 'Dashboard', icon: <DashboardIcon />, path: '/dashboard' },
    { text: 'Fields', icon: <FieldIcon />, path: '/fields' },
    ...(isAdmin ? [{ text: 'Register User', icon: <RegisterIcon />, path: '/register' }] : []),
  ];

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: drawerWidth,
        flexShrink: 0,
        [`& .MuiDrawer-paper`]: { width: drawerWidth, boxSizing: 'border-box' },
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
              <ListItemButton component={NavLink} to={item.path}>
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
8.3 Topbar
File: src/layouts/Topbar.tsx

tsx
import { AppBar, Toolbar, Typography, IconButton, Box } from '@mui/material';
import { Menu as MenuIcon } from '@mui/icons-material';

const Topbar: React.FC = () => {
  return (
    <AppBar
      position="fixed"
      sx={{
        zIndex: (theme) => theme.zIndex.drawer + 1,
        backgroundColor: 'white',
        color: 'text.primary',
        boxShadow: '0px 1px 4px rgba(0,0,0,0.05)',
      }}
    >
      <Toolbar>
        <IconButton
          color="inherit"
          aria-label="open drawer"
          edge="start"
          sx={{ mr: 2, display: { sm: 'none' } }}
        >
          <MenuIcon />
        </IconButton>
        <Typography variant="h6" noWrap component="div" sx={{ flexGrow: 1 }}>
          Field Monitoring System
        </Typography>
        <Box>
          {/* Additional header actions can go here */}
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Topbar;
9. Pages (Scenes)
9.1 Login Page
File: src/scenes/login/LoginPage.tsx

tsx
import { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import {
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  Box,
  Alert,
  CircularProgress,
} from '@mui/material';
import { useForm, Controller } from 'react-hook-form';
import { useAuth } from '../../auth/AuthContext';

interface LoginForm {
  email: string;
  password: string;
}

const LoginPage: React.FC = () => {
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const { control, handleSubmit, formState: { errors } } = useForm<LoginForm>({
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (data: LoginForm) => {
    setLoading(true);
    setError(null);
    try {
      await login(data.email, data.password);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <Container component="main" maxWidth="xs">
      <Box
        sx={{
          marginTop: 8,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <Paper elevation={3} sx={{ p: 4, width: '100%' }}>
          <Typography component="h1" variant="h5" align="center" gutterBottom>
            SmartSeason Login
          </Typography>
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
            <Controller
              name="email"
              control={control}
              rules={{ required: 'Email is required', pattern: { value: /^\S+@\S+$/, message: 'Invalid email' } }}
              render={({ field }) => (
                <TextField
                  {...field}
                  margin="normal"
                  required
                  fullWidth
                  label="Email Address"
                  autoComplete="email"
                  autoFocus
                  error={!!errors.email}
                  helperText={errors.email?.message}
                />
              )}
            />
            <Controller
              name="password"
              control={control}
              rules={{ required: 'Password is required', minLength: { value: 6, message: 'Password must be at least 6 characters' } }}
              render={({ field }) => (
                <TextField
                  {...field}
                  margin="normal"
                  required
                  fullWidth
                  label="Password"
                  type="password"
                  autoComplete="current-password"
                  error={!!errors.password}
                  helperText={errors.password?.message}
                />
              )}
            />
            <Button
              type="submit"
              fullWidth
              variant="contained"
              sx={{ mt: 3, mb: 2 }}
              disabled={loading}
            >
              {loading ? <CircularProgress size={24} /> : 'Sign In'}
            </Button>
          </Box>
        </Paper>
      </Box>
    </Container>
  );
};

export default LoginPage;
9.2 Register Page (Admin only)
File: src/scenes/register/RegisterPage.tsx

tsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  Box,
  Alert,
  CircularProgress,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import { useForm, Controller } from 'react-hook-form';
import { useAuth } from '../../auth/AuthContext';

interface RegisterForm {
  email: string;
  password: string;
  role: 'ADMIN' | 'AGENT';
}

const RegisterPage: React.FC = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const { control, handleSubmit, formState: { errors } } = useForm<RegisterForm>({
    defaultValues: { email: '', password: '', role: 'AGENT' },
  });

  const onSubmit = async (data: RegisterForm) => {
    setLoading(true);
    setError(null);
    try {
      await register(data);
      navigate('/fields');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="sm">
      <Paper elevation={3} sx={{ p: 4, mt: 4 }}>
        <Typography variant="h5" gutterBottom>
          Register New User
        </Typography>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
          <Controller
            name="email"
            control={control}
            rules={{ required: 'Email is required', pattern: { value: /^\S+@\S+$/, message: 'Invalid email' } }}
            render={({ field }) => (
              <TextField
                {...field}
                margin="normal"
                required
                fullWidth
                label="Email Address"
                error={!!errors.email}
                helperText={errors.email?.message}
              />
            )}
          />
          <Controller
            name="password"
            control={control}
            rules={{ required: 'Password is required', minLength: { value: 6, message: 'Minimum 6 characters' } }}
            render={({ field }) => (
              <TextField
                {...field}
                margin="normal"
                required
                fullWidth
                label="Password"
                type="password"
                error={!!errors.password}
                helperText={errors.password?.message}
              />
            )}
          />
          <Controller
            name="role"
            control={control}
            rules={{ required: 'Role is required' }}
            render={({ field }) => (
              <FormControl fullWidth margin="normal">
                <InputLabel>Role</InputLabel>
                <Select {...field} label="Role">
                  <MenuItem value="AGENT">Field Agent</MenuItem>
                  <MenuItem value="ADMIN">Admin</MenuItem>
                </Select>
              </FormControl>
            )}
          />
          <Button
            type="submit"
            fullWidth
            variant="contained"
            sx={{ mt: 3 }}
            disabled={loading}
          >
            {loading ? <CircularProgress size={24} /> : 'Register'}
          </Button>
          <Button
            fullWidth
            variant="text"
            sx={{ mt: 1 }}
            onClick={() => navigate('/fields')}
          >
            Cancel
          </Button>
        </Box>
      </Paper>
    </Container>
  );
};

export default RegisterPage;
9.3 Dashboard Page
File: src/scenes/dashboard/DashboardPage.tsx

tsx
import { useEffect, useState } from 'react';
import {
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  CircularProgress,
  Alert,
} from '@mui/material';
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { dashboardApi, DashboardSummary } from '../../api/dashboard';
import { useAuth } from '../../auth/AuthContext';

const COLORS = {
  ACTIVE: '#2E7D32',
  AT_RISK: '#ED6C02',
  COMPLETED: '#0288D1',
  PLANTED: '#8BC34A',
  GROWING: '#4CAF50',
  READY: '#FFC107',
  HARVESTED: '#03A9F4',
};

const DashboardPage: React.FC = () => {
  const { isAdmin } = useAuth();
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchSummary = async () => {
      try {
        const response = await dashboardApi.getSummary();
        setSummary(response.data);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to load dashboard');
      } finally {
        setLoading(false);
      }
    };
    fetchSummary();
  }, []);

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return <Alert severity="error">{error}</Alert>;
  }

  if (!summary) return null;

  const statusData = [
    { name: 'Active', value: summary.byStatus.ACTIVE, color: COLORS.ACTIVE },
    { name: 'At Risk', value: summary.byStatus.AT_RISK, color: COLORS.AT_RISK },
    { name: 'Completed', value: summary.byStatus.COMPLETED, color: COLORS.COMPLETED },
  ].filter(item => item.value > 0);

  const stageData = summary.byStage
    ? Object.entries(summary.byStage).map(([stage, count]) => ({
        stage: stage.charAt(0) + stage.slice(1).toLowerCase(),
        count,
      }))
    : [];

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Dashboard
      </Typography>

      {/* Summary Cards */}
      <Grid container spacing={3} mb={4}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Total Fields
              </Typography>
              <Typography variant="h4">{summary.total}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Active
              </Typography>
              <Typography variant="h4" sx={{ color: COLORS.ACTIVE }}>
                {summary.byStatus.ACTIVE}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                At Risk
              </Typography>
              <Typography variant="h4" sx={{ color: COLORS.AT_RISK }}>
                {summary.byStatus.AT_RISK}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Completed
              </Typography>
              <Typography variant="h4" sx={{ color: COLORS.COMPLETED }}>
                {summary.byStatus.COMPLETED}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Charts */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Fields by Status
              </Typography>
              <Box height={300}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={statusData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {statusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        {isAdmin && summary.byStage && (
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Fields by Growth Stage
                </Typography>
                <Box height={300}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={stageData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="stage" />
                      <YAxis allowDecimals={false} />
                      <Tooltip />
                      <Bar dataKey="count" fill="#2E7D32" />
                    </BarChart>
                  </ResponsiveContainer>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        )}
      </Grid>
    </Box>
  );
};

export default DashboardPage;
9.4 Fields List Page
File: src/scenes/fields/FieldsListPage.tsx

tsx
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Button,
  Paper,
  Alert,
  CircularProgress,
  IconButton,
  Tooltip,
} from '@mui/material';
import { DataGrid, GridColDef, GridRenderCellParams } from '@mui/x-data-grid';
import {
  Add as AddIcon,
  Visibility as ViewIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
} from '@mui/icons-material';
import { fieldsApi, Field } from '../../api/fields';
import { useAuth } from '../../auth/AuthContext';
import StatusChip from '../../components/StatusChip';
import StageChip from '../../components/StageChip';
import ConfirmationDialog from '../../components/ConfirmationDialog';

const FieldsListPage: React.FC = () => {
  const { isAdmin } = useAuth();
  const navigate = useNavigate();
  const [fields, setFields] = useState<Field[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [fieldToDelete, setFieldToDelete] = useState<Field | null>(null);

  const fetchFields = async () => {
    try {
      const response = await fieldsApi.getAll();
      setFields(response.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load fields');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFields();
  }, []);

  const handleDeleteClick = (field: Field) => {
    setFieldToDelete(field);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!fieldToDelete) return;
    try {
      await fieldsApi.delete(fieldToDelete.id);
      setFields(fields.filter(f => f.id !== fieldToDelete.id));
    } catch (err: any) {
      setError(err.response?.data?.message || 'Delete failed');
    } finally {
      setDeleteDialogOpen(false);
      setFieldToDelete(null);
    }
  };

  const columns: GridColDef[] = [
    { field: 'name', headerName: 'Field Name', flex: 1.5, minWidth: 150 },
    { field: 'cropType', headerName: 'Crop', flex: 1, minWidth: 120 },
    {
      field: 'stage',
      headerName: 'Stage',
      flex: 1,
      minWidth: 120,
      renderCell: (params: GridRenderCellParams) => (
        <StageChip stage={params.value} />
      ),
    },
    {
      field: 'status',
      headerName: 'Status',
      flex: 1,
      minWidth: 120,
      renderCell: (params: GridRenderCellParams) => (
        <StatusChip status={params.value} />
      ),
    },
    {
      field: 'assignedTo',
      headerName: 'Assigned Agent',
      flex: 1.2,
      minWidth: 180,
      valueGetter: (value) => value?.email || 'Unassigned',
    },
    {
      field: 'plantingDate',
      headerName: 'Planted',
      flex: 1,
      minWidth: 120,
      valueFormatter: (value: string) => new Date(value).toLocaleDateString(),
    },
    {
      field: 'actions',
      headerName: 'Actions',
      flex: 1,
      minWidth: 150,
      sortable: false,
      renderCell: (params: GridRenderCellParams<Field>) => (
        <Box>
          <Tooltip title="View Details">
            <IconButton onClick={() => navigate(`/fields/${params.row.id}`)}>
              <ViewIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="Edit">
            <IconButton onClick={() => navigate(`/fields/${params.row.id}`)}>
              <EditIcon />
            </IconButton>
          </Tooltip>
          {isAdmin && (
            <Tooltip title="Delete">
              <IconButton color="error" onClick={() => handleDeleteClick(params.row)}>
                <DeleteIcon />
              </IconButton>
            </Tooltip>
          )}
        </Box>
      ),
    },
  ];

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">Fields</Typography>
        {isAdmin && (
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate('/fields/create')}
          >
            Add Field
          </Button>
        )}
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Paper sx={{ height: 600, width: '100%' }}>
        <DataGrid
          rows={fields}
          columns={columns}
          pageSizeOptions={[10, 25, 50]}
          initialState={{
            pagination: { paginationModel: { pageSize: 10 } },
          }}
          disableRowSelectionOnClick
        />
      </Paper>

      <ConfirmationDialog
        open={deleteDialogOpen}
        title="Delete Field"
        message={`Are you sure you want to delete "${fieldToDelete?.name}"? This action cannot be undone.`}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteDialogOpen(false)}
        confirmText="Delete"
        confirmColor="error"
      />
    </Box>
  );
};

export default FieldsListPage;
9.5 Field Detail / Edit Page
File: src/scenes/fields/FieldDetailPage.tsx

tsx
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Grid,
  Alert,
  CircularProgress,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Divider,
} from '@mui/material';
import { Save as SaveIcon, ArrowBack as BackIcon } from '@mui/icons-material';
import { useForm, Controller } from 'react-hook-form';
import { fieldsApi, Field, UpdateFieldData } from '../../api/fields';
import { useAuth } from '../../auth/AuthContext';
import StatusChip from '../../components/StatusChip';

interface FieldFormData {
  name: string;
  cropType: string;
  plantingDate: string;
  stage: 'PLANTED' | 'GROWING' | 'READY' | 'HARVESTED';
  notes: string;
  assignedToId: string;
}

const FieldDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();
  const [field, setField] = useState<Field | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [agents, setAgents] = useState<{ id: string; email: string }[]>([]); // You may fetch agents list

  const { control, handleSubmit, reset, formState: { isDirty } } = useForm<FieldFormData>();

  useEffect(() => {
    const fetchField = async () => {
      try {
        const response = await fieldsApi.getById(id!);
        setField(response.data);
        reset({
          name: response.data.name,
          cropType: response.data.cropType,
          plantingDate: response.data.plantingDate.split('T')[0],
          stage: response.data.stage,
          notes: response.data.notes || '',
          assignedToId: response.data.assignedTo?.id || '',
        });
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to load field');
      } finally {
        setLoading(false);
      }
    };
    fetchField();

    // If admin, fetch agents list for assignment dropdown
    // This would be a separate API call, omitted for brevity
  }, [id, reset]);

  const onSubmit = async (data: FieldFormData) => {
    if (!field) return;
    setSaving(true);
    setError(null);
    try {
      const updateData: UpdateFieldData = {
        name: data.name,
        cropType: data.cropType,
        plantingDate: new Date(data.plantingDate).toISOString(),
        stage: data.stage,
        notes: data.notes || null,
        assignedToId: isAdmin ? data.assignedToId || null : undefined,
      };
      const response = await fieldsApi.update(field.id, updateData);
      setField(response.data);
      reset({
        name: response.data.name,
        cropType: response.data.cropType,
        plantingDate: response.data.plantingDate.split('T')[0],
        stage: response.data.stage,
        notes: response.data.notes || '',
        assignedToId: response.data.assignedTo?.id || '',
      });
    } catch (err: any) {
      setError(err.response?.data?.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress />
      </Box>
    );
  }

  if (error && !field) {
    return <Alert severity="error">{error}</Alert>;
  }

  if (!field) return null;

  // Determine if agent can edit (only stage and notes)
  const canEditAll = isAdmin;
  const canEditBasic = canEditAll || field.assignedTo?.id === user?.id;

  return (
    <Box>
      <Box display="flex" alignItems="center" mb={3}>
        <Button startIcon={<BackIcon />} onClick={() => navigate('/fields')} sx={{ mr: 2 }}>
          Back
        </Button>
        <Typography variant="h4">{field.name}</Typography>
        <Box ml={2}>
          <StatusChip status={field.status} />
        </Box>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Paper sx={{ p: 3 }}>
        <Box component="form" onSubmit={handleSubmit(onSubmit)}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Controller
                name="name"
                control={control}
                rules={{ required: 'Field name is required' }}
                render={({ field: inputField, fieldState }) => (
                  <TextField
                    {...inputField}
                    fullWidth
                    label="Field Name"
                    disabled={!canEditAll}
                    error={!!fieldState.error}
                    helperText={fieldState.error?.message}
                  />
                )}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <Controller
                name="cropType"
                control={control}
                rules={{ required: 'Crop type is required' }}
                render={({ field: inputField, fieldState }) => (
                  <TextField
                    {...inputField}
                    fullWidth
                    label="Crop Type"
                    disabled={!canEditAll}
                    error={!!fieldState.error}
                    helperText={fieldState.error?.message}
                  />
                )}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <Controller
                name="plantingDate"
                control={control}
                rules={{ required: 'Planting date is required' }}
                render={({ field: inputField, fieldState }) => (
                  <TextField
                    {...inputField}
                    fullWidth
                    label="Planting Date"
                    type="date"
                    disabled={!canEditAll}
                    InputLabelProps={{ shrink: true }}
                    error={!!fieldState.error}
                    helperText={fieldState.error?.message}
                  />
                )}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <Controller
                name="stage"
                control={control}
                rules={{ required: 'Stage is required' }}
                render={({ field: inputField }) => (
                  <FormControl fullWidth disabled={!canEditBasic}>
                    <InputLabel>Growth Stage</InputLabel>
                    <Select {...inputField} label="Growth Stage">
                      <MenuItem value="PLANTED">Planted</MenuItem>
                      <MenuItem value="GROWING">Growing</MenuItem>
                      <MenuItem value="READY">Ready</MenuItem>
                      <MenuItem value="HARVESTED">Harvested</MenuItem>
                    </Select>
                  </FormControl>
                )}
              />
            </Grid>
            {isAdmin && (
              <Grid item xs={12} md={6}>
                <Controller
                  name="assignedToId"
                  control={control}
                  render={({ field: inputField }) => (
                    <FormControl fullWidth>
                      <InputLabel>Assigned Agent</InputLabel>
                      <Select {...inputField} label="Assigned Agent">
                        <MenuItem value="">Unassigned</MenuItem>
                        {agents.map(agent => (
                          <MenuItem key={agent.id} value={agent.id}>{agent.email}</MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  )}
                />
              </Grid>
            )}
            <Grid item xs={12}>
              <Controller
                name="notes"
                control={control}
                render={({ field: inputField }) => (
                  <TextField
                    {...inputField}
                    fullWidth
                    label="Notes / Observations"
                    multiline
                    rows={4}
                    disabled={!canEditBasic}
                  />
                )}
              />
            </Grid>
          </Grid>

          <Divider sx={{ my: 3 }} />

          <Box display="flex" justifyContent="flex-end">
            <Button
              type="submit"
              variant="contained"
              startIcon={<SaveIcon />}
              disabled={!isDirty || saving}
            >
              {saving ? <CircularProgress size={24} /> : 'Save Changes'}
            </Button>
          </Box>
        </Box>
      </Paper>
    </Box>
  );
};

export default FieldDetailPage;
9.6 Create Field Page (Admin only)
File: src/scenes/fields/CreateFieldPage.tsx

tsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Grid,
  Alert,
  CircularProgress,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import { Save as SaveIcon, ArrowBack as BackIcon } from '@mui/icons-material';
import { useForm, Controller } from 'react-hook-form';
import { fieldsApi, CreateFieldData } from '../../api/fields';

interface CreateFieldForm {
  name: string;
  cropType: string;
  plantingDate: string;
  assignedToId: string;
}

const CreateFieldPage: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [agents, setAgents] = useState<{ id: string; email: string }[]>([]);

  const { control, handleSubmit, formState: { errors } } = useForm<CreateFieldForm>({
    defaultValues: {
      name: '',
      cropType: '',
      plantingDate: '',
      assignedToId: '',
    },
  });

  // Fetch agents list similarly to detail page (omitted)

  const onSubmit = async (data: CreateFieldForm) => {
    setLoading(true);
    setError(null);
    try {
      const createData: CreateFieldData = {
        name: data.name,
        cropType: data.cropType,
        plantingDate: new Date(data.plantingDate).toISOString(),
        assignedToId: data.assignedToId || undefined,
      };
      await fieldsApi.create(createData);
      navigate('/fields');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Creation failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box>
      <Box display="flex" alignItems="center" mb={3}>
        <Button startIcon={<BackIcon />} onClick={() => navigate('/fields')} sx={{ mr: 2 }}>
          Back
        </Button>
        <Typography variant="h4">Create New Field</Typography>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Paper sx={{ p: 3 }}>
        <Box component="form" onSubmit={handleSubmit(onSubmit)}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Controller
                name="name"
                control={control}
                rules={{ required: 'Field name is required' }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label="Field Name"
                    error={!!errors.name}
                    helperText={errors.name?.message}
                  />
                )}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <Controller
                name="cropType"
                control={control}
                rules={{ required: 'Crop type is required' }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label="Crop Type"
                    error={!!errors.cropType}
                    helperText={errors.cropType?.message}
                  />
                )}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <Controller
                name="plantingDate"
                control={control}
                rules={{ required: 'Planting date is required' }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label="Planting Date"
                    type="date"
                    InputLabelProps={{ shrink: true }}
                    error={!!errors.plantingDate}
                    helperText={errors.plantingDate?.message}
                  />
                )}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <Controller
                name="assignedToId"
                control={control}
                render={({ field }) => (
                  <FormControl fullWidth>
                    <InputLabel>Assigned Agent (Optional)</InputLabel>
                    <Select {...field} label="Assigned Agent (Optional)">
                      <MenuItem value="">None</MenuItem>
                      {agents.map(agent => (
                        <MenuItem key={agent.id} value={agent.id}>{agent.email}</MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                )}
              />
            </Grid>
          </Grid>

          <Box display="flex" justifyContent="flex-end" mt={3}>
            <Button
              type="submit"
              variant="contained"
              startIcon={<SaveIcon />}
              disabled={loading}
            >
              {loading ? <CircularProgress size={24} /> : 'Create Field'}
            </Button>
          </Box>
        </Box>
      </Paper>
    </Box>
  );
};

export default CreateFieldPage;
9.7 Unauthorized Page
File: src/scenes/unauthorized/UnauthorizedPage.tsx

tsx
import { Container, Typography, Button, Box } from '@mui/material';
import { useNavigate } from 'react-router-dom';

const UnauthorizedPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <Container maxWidth="sm">
      <Box
        sx={{
          marginTop: 8,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
        }}
      >
        <Typography variant="h2" color="error" gutterBottom>
          403
        </Typography>
        <Typography variant="h5" gutterBottom>
          Access Denied
        </Typography>
        <Typography variant="body1" color="text.secondary" paragraph>
          You don't have permission to view this page.
        </Typography>
        <Button variant="contained" onClick={() => navigate('/dashboard')}>
          Go to Dashboard
        </Button>
      </Box>
    </Container>
  );
};

export default UnauthorizedPage;
10. Reusable Components
10.1 StatusChip
File: src/components/StatusChip.tsx

tsx
import { Chip } from '@mui/material';

interface StatusChipProps {
  status: 'ACTIVE' | 'AT_RISK' | 'COMPLETED' | null | undefined;
}

const StatusChip: React.FC<StatusChipProps> = ({ status }) => {
  if (!status) return null;

  const config = {
    ACTIVE: { label: 'Active', color: 'success' as const },
    AT_RISK: { label: 'At Risk', color: 'warning' as const },
    COMPLETED: { label: 'Completed', color: 'info' as const },
  };

  const { label, color } = config[status];

  return <Chip label={label} color={color} size="small" />;
};

export default StatusChip;
10.2 StageChip
File: src/components/StageChip.tsx

tsx
import { Chip } from '@mui/material';

interface StageChipProps {
  stage: 'PLANTED' | 'GROWING' | 'READY' | 'HARVESTED';
}

const StageChip: React.FC<StageChipProps> = ({ stage }) => {
  const config = {
    PLANTED: { label: 'Planted', color: 'default' as const },
    GROWING: { label: 'Growing', color: 'primary' as const },
    READY: { label: 'Ready', color: 'secondary' as const },
    HARVESTED: { label: 'Harvested', color: 'success' as const },
  };

  const { label, color } = config[stage];

  return <Chip label={label} color={color} size="small" variant="outlined" />;
};

export default StageChip;
10.3 ConfirmationDialog
File: src/components/ConfirmationDialog.tsx

tsx
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Button,
} from '@mui/material';

interface ConfirmationDialogProps {
  open: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  confirmColor?: 'primary' | 'error' | 'warning';
  onConfirm: () => void;
  onCancel: () => void;
}

const ConfirmationDialog: React.FC<ConfirmationDialogProps> = ({
  open,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  confirmColor = 'primary',
  onConfirm,
  onCancel,
}) => {
  return (
    <Dialog open={open} onClose={onCancel}>
      <DialogTitle>{title}</DialogTitle>
      <DialogContent>
        <DialogContentText>{message}</DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button onClick={onCancel}>{cancelText}</Button>
        <Button onClick={onConfirm} color={confirmColor} variant="contained">
          {confirmText}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ConfirmationDialog;
10.4 LoadingSpinner
File: src/components/LoadingSpinner.tsx

tsx
import { Box, CircularProgress } from '@mui/material';

const LoadingSpinner: React.FC = () => (
  <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
    <CircularProgress />
  </Box>
);

export default LoadingSpinner;

2. Implementation Checklist
Set up environment variables (.env with API URL).

Create API client and modules (auth, fields, dashboard).

Implement AuthContext and ProtectedRoute.

Configure MUI theme.

Build layout components: MainLayout, Sidebar, Topbar.

Implement Login page.

Implement Register page (admin only).

Implement Dashboard page with charts.

Implement Fields List page with DataGrid.

Implement Field Detail/Edit page.

Implement Create Field page (admin only).

Implement reusable chips and dialog.

Set up routing in App.jsx.

Test all user flows and role-based access.

Ensure responsive design (MUI Grid).

Add demo credentials to README.


This guide provides a complete, step-by-step implementation for the frontend, consistent with the backend design and the user's existing project structure. The coding agent can follow it sequentially to produce a fully functional React application.
```

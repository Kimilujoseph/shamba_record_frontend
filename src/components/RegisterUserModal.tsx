import { useState } from 'react';
import {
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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import { useForm, Controller } from 'react-hook-form';
import { User } from '../api/users'; // Import User interface from users api
import { authApi } from '../api/auth'; // Alias register from auth api to avoid conflict

interface RegisterFormInputs {
  email: string;
  password: string;
  role: 'ADMIN' | 'AGENT';
}

interface RegisterUserModalProps {
  open: boolean;
  onClose: () => void;
  onUserRegistered: (user: User) => void;
}

const RegisterUserModal: React.FC<RegisterUserModalProps> = ({ open, onClose, onUserRegistered }) => {
  const { control, handleSubmit, formState: { errors }, reset } = useForm<RegisterFormInputs>({
    defaultValues: { email: '', password: '', role: 'AGENT' },
  });

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const onSubmit = async (data: RegisterFormInputs) => {
    setLoading(true);
    setError(null);
    try {
      // Use the aliased register from api/auth
      const response = await authApi.register(data);
      onUserRegistered(response.data); // Notify parent with the new user
      onClose(); // Close modal on success
      reset(); // Clear form fields
    } catch (err: any) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    reset(); // Clear form on close
    setError(null); // Clear errors on close
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>Register New User</DialogTitle>
      <DialogContent>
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
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose} color="inherit">
          Cancel
        </Button>
        <Button
          type="submit" // This button needs to trigger the form submission
          variant="contained"
          onClick={handleSubmit(onSubmit)} // Manually trigger form submission
          disabled={loading}
        >
          {loading ? <CircularProgress size={24} /> : 'Register'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default RegisterUserModal;
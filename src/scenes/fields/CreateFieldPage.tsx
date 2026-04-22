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

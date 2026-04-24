import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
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
} from "@mui/material";
import { Save as SaveIcon, ArrowBack as BackIcon } from "@mui/icons-material";
import { useForm, Controller } from "react-hook-form";
import { fieldsApi, Field, UpdateFieldData } from "../../api/fields";
import { useAuth } from "../../auth/AuthContext";
import StatusChip from "../../components/StatusChip";
import { getAgents, User } from "../../api/users";

interface FieldFormData {
  name: string;
  cropType: string;
  plantingDate: string;
  stage: "PLANTED" | "GROWING" | "READY" | "HARVESTED";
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
  const [successMessage, setSuccessMessage] = useState<string | null>(null); // New state for success message
  const [agents, setAgents] = useState<User[]>([]); // Use User[] for agents
  const [agentsLoading, setAgentsLoading] = useState(false);
  const [agentsError, setAgentsError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    reset,
    formState: { isDirty },
  } = useForm<FieldFormData>();

  useEffect(() => {
    const fetchFieldAndAgents = async () => {
      try {
        const fieldResponse = await fieldsApi.getById(id!);
        setField(fieldResponse.data);
        reset({
          name: fieldResponse.data.name,
          cropType: fieldResponse.data.cropType,
          plantingDate: fieldResponse.data.plantingDate
            ? fieldResponse.data.plantingDate.split("T")[0]
            : "",
          stage: fieldResponse.data.stage,
          notes: fieldResponse.data.notes || "",
          assignedToId: fieldResponse.data.assignedTo?.id || "",
        });

        if (isAdmin) {
          setAgentsLoading(true);
          try {
            const fetchedAgents = await getAgents();
            setAgents(fetchedAgents);
          } catch (err: any) {
            setAgentsError(
              err.response?.data?.message || "Failed to load agents"
            );
          } finally {
            setAgentsLoading(false);
          }
        }
      } catch (err: any) {
        setError(err.response?.data?.message || "Failed to load field");
      } finally {
        setLoading(false);
      }
    };
    fetchFieldAndAgents();
  }, [id, reset, isAdmin]);

  const onSubmit = async (data: FieldFormData) => {
    if (!field) return;
    setSaving(true);
    setError(null);
    setSuccessMessage(null);
    try {
      const updateData: UpdateFieldData = {
        name: isAdmin ? data.name : undefined,
        cropType: isAdmin ? data.cropType : undefined,
        plantingDate: isAdmin
          ? new Date(data.plantingDate).toISOString()
          : undefined,
        stage: data.stage,
        notes: data.notes || "",
        assignedToId: isAdmin ? data.assignedToId || null : undefined,
      };
      const response = await fieldsApi.update(field.id, updateData);
      setField(response.data);
      reset({
        name: response.data.name,
        cropType: response.data.cropType,
        plantingDate: response.data.plantingDate.split("T")[0],
        stage: response.data.stage,
        notes: response.data.notes || "",
        assignedToId: response.data.assignedTo?.id || "",
      });
      setSuccessMessage("Field updated successfully!");

      setTimeout(() => {
        setSuccessMessage(null);
      }, 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || "Update failed");
    } finally {
      setSaving(false);
    }
  };

  if (loading || agentsLoading) {
    // Check both loading states
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        minHeight="60vh"
      >
        <CircularProgress />
      </Box>
    );
  }

  if (error && !field) {
    return <Alert severity="error">{error}</Alert>;
  }

  if (agentsError && !field && !agentsLoading) {
    return <Alert severity="error">{agentsError}</Alert>;
  }

  if (!field) return null;

  // Determine if agent can edit (only stage and notes)
  const canEditAll = isAdmin;
  const canEditBasic = canEditAll || field.assignedTo?.id === user?.id;

  return (
    <Box>
      <Box display="flex" alignItems="center" mb={3}>
        <Button
          startIcon={<BackIcon />}
          onClick={() => navigate("/fields")}
          sx={{ mr: 2 }}
        >
          Back
        </Button>
        <Typography variant="h4">{field.name}</Typography>
        <Box ml={2}>
          <StatusChip status={field.status} />
        </Box>
        {field.assignedTo?.email && (
          <Typography variant="body1" color="text.secondary" ml={2}>
            Assigned to: {field.assignedTo.email}
          </Typography>
        )}
      </Box>
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}
      {agentsError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {agentsError}
        </Alert>
      )}{" "}
      {/* Display agents error */}
      {successMessage && (
        <Alert severity="success" sx={{ mb: 2 }}>
          {successMessage}
        </Alert>
      )}
      <Paper sx={{ p: 3 }}>
        <Box component="form" onSubmit={handleSubmit(onSubmit)}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Controller
                name="name"
                control={control}
                rules={{ required: "Field name is required" }}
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
                rules={{ required: "Crop type is required" }}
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
                rules={{ required: "Planting date is required" }}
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
                rules={{ required: "Stage is required" }}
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
                      <Select
                        {...inputField}
                        label="Assigned Agent"
                        disabled={agentsLoading}
                      >
                        <MenuItem value="">Unassigned</MenuItem>
                        {agents.map((agent) => (
                          <MenuItem key={agent.id} value={agent.id}>
                            {agent.email}
                          </MenuItem>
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
              {saving ? <CircularProgress size={24} /> : "Save Changes"}
            </Button>
          </Box>
        </Box>
      </Paper>
    </Box>
  );
};

export default FieldDetailPage;

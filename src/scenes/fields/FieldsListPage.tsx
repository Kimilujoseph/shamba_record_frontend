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
      valueGetter: (params) => {
        const assignedTo = params.row.assignedTo;
        return assignedTo?.email || 'Unassigned';
      },
    },
    {
      field: 'plantingDate',
      headerName: 'Planted',
      flex: 1,
      minWidth: 120,
      valueFormatter: (value: string | undefined | null) => {
        if (typeof value === 'string' && value.trim() !== '') {
          try {
            const date = new Date(value);
            if (!isNaN(date.getTime())) {
              return date.toLocaleDateString();
            }
          } catch (e) {
            // Fallback for parsing errors
          }
        }
        return 'N/A';
      },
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

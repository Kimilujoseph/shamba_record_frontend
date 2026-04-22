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

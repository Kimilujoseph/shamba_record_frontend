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

import { Box, Typography } from '@mui/material';

interface InstitutionDetailsProps {
  title: string;
  description: string;
}

const InstitutionDetails = ({
  title,
  description,
}: InstitutionDetailsProps) => {
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 0.5,
        whiteSpace: 'nowrap',
      }}
    >
      <Typography
        sx={{
          fontSize: '18px',
          fontWeight: 700,
          color: 'rgba(79, 79, 79, 1)',
        }}
      >
        {title}
      </Typography>

      <Typography
        sx={{
          fontSize: '18px',
          fontWeight: 500,
          color: 'rgba(26, 66, 119, 1)',
        }}
      >
        {description}
      </Typography>
    </Box>
  );
};

export default InstitutionDetails;

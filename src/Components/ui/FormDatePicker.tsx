import { Box, FormHelperText, Typography } from '@mui/material';
import type { Dayjs } from 'dayjs';
import { StyledDatePicker, COLORS } from '@/Components/ui/StyledFields';

interface FormDatePickerProps {
  label: string;
  value: Dayjs | null;
  onChange: (value: Dayjs | null) => void;
  required?: boolean;
  error?: boolean;
  helperText?: string;
  disabled?: boolean;
  name?: string;
  onBlur?: () => void;
}

const FormDatePicker = ({
  label,
  value,
  onChange,
  required = false,
  error = false,
  helperText,
  disabled = false,
  name,
  onBlur,
}: FormDatePickerProps) => {
  return (
    <Box>
      <Typography
        component="label"
        sx={{
          display: 'block',
          mb: 0.75,
          fontSize: 13,
          fontWeight: 500,
          color: COLORS.text,
        }}
      >
        {label}
        {required && (
          <Box component="span" sx={{ color: COLORS.error, ml: '2px' }}>
            *
          </Box>
        )}
      </Typography>

      <StyledDatePicker
        value={value}
        onChange={onChange}
        disabled={disabled}
        name={name}
        slotProps={{
          textField: {
            fullWidth: true,
            error,
            onBlur,
            name,
            id: name,
          },
        }}
      />

      {helperText && (
        <FormHelperText error={error} sx={{ ml: 0, mt: 0.5 }}>
          {helperText}
        </FormHelperText>
      )}
    </Box>
  );
};

export default FormDatePicker;

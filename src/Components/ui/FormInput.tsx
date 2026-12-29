import { Box, Typography, type TextFieldProps } from "@mui/material";
import { StyledTextField, labelSx, renderLabel } from "./StyledFields";

type FormInputProps = Omit<TextFieldProps, "label" | "variant"> & {
  label: string;
  required?: boolean;
  /** legacy prop — mapped to slotProps.htmlInput */
  inputProps?: React.InputHTMLAttributes<HTMLInputElement>;
};

const FormInput = ({
  label,
  required,
  inputProps,
  slotProps,
  ...rest
}: FormInputProps) => (
  <Box sx={{ minWidth: 0 }}>
    <Typography component="label" sx={labelSx}>
      {renderLabel(label, required)}
    </Typography>
    <StyledTextField
      fullWidth
      size="small"
      variant="outlined"
      {...rest}
      slotProps={{
        ...slotProps,
        htmlInput: {
          ...slotProps?.htmlInput,
          ...inputProps,
        },
      }}
    />
  </Box>
);

export default FormInput;

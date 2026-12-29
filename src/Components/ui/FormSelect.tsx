import {
  Box,
  MenuItem,
  Skeleton,
  Typography,
  type TextFieldProps,
} from "@mui/material";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import { COLORS, StyledTextField, labelSx, renderLabel } from "./StyledFields";

export interface SelectOption {
  label: string;
  value: string;
  meta?: Record<string, unknown>;
}

type FormSelectProps = Omit<TextFieldProps, "label" | "variant" | "select"> & {
  label: string;
  options: SelectOption[];
  required?: boolean;
  placeholder?: string;
  isLoading?: boolean;
  noOptionsText?: string;
};

const FormSelect = ({
  label,
  options,
  required,
  placeholder = "Select",
  noOptionsText = "No options available",
  value,
  isLoading,
  ...rest
}: FormSelectProps) => (
  <Box sx={{ minWidth: 0 }}>
    <Typography component="label" sx={labelSx}>
      {renderLabel(label, required)}
    </Typography>
    {isLoading ? (
      <Skeleton variant="rounded" height={42} />
    ) : (
      <StyledTextField
        select
        fullWidth
        size="small"
        variant="outlined"
        value={value ?? ""}
        {...rest}
        slotProps={{
          select: {
            displayEmpty: true,
            IconComponent: KeyboardArrowDownIcon,
            renderValue: (v) =>
              v ? (
                (options.find((o) => o.value === v)?.label ?? String(v))
              ) : (
                <span style={{ color: COLORS.placeholder }}>{placeholder}</span>
              ),
          },
        }}
      >
        {options.length === 0 ? (
          <MenuItem value="" disabled>
            <em style={{ color: COLORS.placeholder }}>{noOptionsText}</em>
          </MenuItem>
        ) : (
          options.map((o) => (
            <MenuItem key={o.value} value={o.value}>
              {o.label}
            </MenuItem>
          ))
        )}
      </StyledTextField>
    )}
  </Box>
);

export default FormSelect;

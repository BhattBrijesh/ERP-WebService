import { MenuItem, type TextFieldProps } from "@mui/material";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import { COLORS, StyledTextField } from "./StyledFields";
import type { SelectOption } from "./FormSelect";

type InlineSelectProps = Omit<
  TextFieldProps,
  "label" | "variant" | "select"
> & {
  options: SelectOption[];
  placeholder?: string;
};

const InlineSelect = ({
  options,
  placeholder = "Select",
  value,
  ...rest
}: InlineSelectProps) => (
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
            options.find((o) => o.value === v)?.label
          ) : (
            <span style={{ color: COLORS.placeholder }}>{placeholder}</span>
          ),
      },
    }}
  >
    {options.map((o) => (
      <MenuItem key={o.value} value={o.value}>
        {o.label}
      </MenuItem>
    ))}
  </StyledTextField>
);

export default InlineSelect;

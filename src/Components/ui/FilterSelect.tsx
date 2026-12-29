import { MenuItem } from "@mui/material";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import { COLORS, StyledTextField } from "./StyledFields";
import type { SelectOption } from "./FormSelect";

interface FilterSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder: string;
  minWidth?: number;
}

const FilterSelect = ({
  value,
  onChange,
  options,
  placeholder,
  minWidth = 140,
}: FilterSelectProps) => (
  <StyledTextField
    select
    size="small"
    value={value}
    onChange={(e) => onChange(e.target.value)}
    sx={{ minWidth }}
    slotProps={{
      select: {
        displayEmpty: true,
        IconComponent: KeyboardArrowDownIcon,
        renderValue: (v) =>
          v ? (
            options.find((o) => o.value === v)?.label
          ) : (
            <span style={{ color: COLORS.text }}>{placeholder}</span>
          ),
      },
    }}
  >
    {/* khali value = filter hata do */}
    <MenuItem value="">All</MenuItem>
    {options.map((o) => (
      <MenuItem key={o.value} value={o.value}>
        {o.label}
      </MenuItem>
    ))}
  </StyledTextField>
);

export default FilterSelect;

import type { SxProps, Theme } from "@mui/material";
import { Dialog, Select, TableBody, TableHead, TextField } from "@mui/material";
import { styled } from "@mui/material/styles";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";

//{******************************[Colors]******************************************}
export const COLORS = {
  border: "#E2E8F0",
  borderHover: "#cbd5e1",
  focus: "#f59e0b",
  error: "#ef4444",
  text: "#1e293b",
  placeholder: "#94a3b8",
  disabledBg: "#f8fafc",
  headBg: "#f8fafc",
  headText: "#64748b",
};

//{******************************[Label + required asterisk]******************************************}
export const renderLabel = (labelText: string, required = true) => (
  <>
    {labelText}
    {required && (
      <span style={{ color: COLORS.error, marginLeft: "2px" }}>*</span>
    )}
  </>
);

export const labelSx: SxProps<Theme> = {
  display: "block",
  mb: 0.75,
  fontSize: 13,
  fontWeight: 500,
  color: COLORS.text,
};

//{******************************[TextField Component]******************************************}
export const StyledTextField = styled(TextField)({
  "& .MuiOutlinedInput-root": {
    height: 42,
    borderRadius: 8,
    backgroundColor: "#fff",
    fontSize: 14,
    color: COLORS.text,
    "& fieldset": { borderColor: COLORS.border },
    "&:hover fieldset": { borderColor: COLORS.borderHover },
    "&.Mui-focused fieldset": { borderColor: COLORS.focus, borderWidth: 1 },
    "&.Mui-error fieldset": { borderColor: COLORS.error },
    "&.Mui-disabled": { backgroundColor: COLORS.disabledBg },
  },
  "& .MuiOutlinedInput-input::placeholder": {
    color: COLORS.placeholder,
    opacity: 1,
  },
  "& .MuiFormHelperText-root": { marginLeft: 0, marginTop: 4, fontSize: 12 },
});

//{******************************[TextArea Component]******************************************}
export const StyledTextArea = styled(StyledTextField)({
  "& .MuiOutlinedInput-root": {
    height: "auto",
    padding: "10px 12px",
  },
});

//{******************************[Select Component]******************************************}
export const StyledSelect = styled(Select)({
  height: 42,
  borderRadius: 8,
  backgroundColor: "#fff",
  fontSize: 14,
  color: COLORS.text,
  "& .MuiOutlinedInput-notchedOutline": { borderColor: COLORS.border },
  "&:hover .MuiOutlinedInput-notchedOutline": {
    borderColor: COLORS.borderHover,
  },
  "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
    borderColor: COLORS.focus,
    borderWidth: 1,
  },
});

//{******************************[Dialog Component]******************************************}
export const StyledDialog = styled(Dialog)({
  "& .MuiDialog-paper": { borderRadius: 16 },
});

//{******************************[Table Head / Body]******************************************}
export const StyledTableHead = styled(TableHead)({
  "& .MuiTableCell-root": {
    backgroundColor: COLORS.headBg,
    color: COLORS.headText,
    fontSize: 12,
    fontWeight: 500,
    textTransform: "uppercase",
    borderBottom: `1px solid ${COLORS.border}`,
  },
});

export const StyledTableBody = styled(TableBody)({
  "& .MuiTableCell-root": { borderBottom: `1px solid ${COLORS.border}` },
  "& .MuiTableRow-root:last-child .MuiTableCell-root": { borderBottom: 0 },
});

//{******************************[Scrollbar styles (sx me spread karo)]******************************************}
export const StyledScrollbar = {
  "&::-webkit-scrollbar": { width: "8px", height: "8px", borderRadius: "5px" },
  "&::-webkit-scrollbar-thumb": {
    backgroundColor: "#cbd5e1",
    borderRadius: "5px",
  },
  "&::-webkit-scrollbar-track": { backgroundColor: "#f1f5f9" },
};

//{******************************[DatePicker Component]******************************************}
export const StyledDatePicker = styled(DatePicker)({
  width: "100%",

  "& .MuiPickersInputBase-root": {
    height: 42,
    minHeight: 42,
    borderRadius: 8,
    backgroundColor: "#fff",
    fontSize: 14,
    color: COLORS.text,
  },

  "& .MuiPickersOutlinedInput-notchedOutline": {
    borderColor: COLORS.border,
  },

  "& .MuiPickersInputBase-root:hover .MuiPickersOutlinedInput-notchedOutline": {
    borderColor: COLORS.borderHover,
  },

  "& .MuiPickersInputBase-root.Mui-focused .MuiPickersOutlinedInput-notchedOutline":
    {
      borderColor: COLORS.focus,
      borderWidth: 1,
    },

  "& .MuiPickersInputBase-root.Mui-error .MuiPickersOutlinedInput-notchedOutline":
    {
      borderColor: COLORS.error,
    },

  "& .MuiPickersInputBase-sectionsContainer": {
    padding: "0 12px",
    height: 42,
    alignItems: "center",
  },

  "& .MuiPickersSectionList-root": {
    padding: 0,
    fontSize: 14,
  },

  "& .MuiInputAdornment-root": {
    marginRight: 4,
  },

  "& .MuiIconButton-root": {
    padding: 6,
    color: COLORS.headText,
  },

  "& .MuiFormHelperText-root": {
    marginLeft: 0,
    marginTop: 4,
    fontSize: 12,
  },
});

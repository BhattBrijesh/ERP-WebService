import type { ReactNode } from "react";
import { Box } from "@mui/material";

export const renderLabel = (label: string, required?: boolean): ReactNode => (
  <>
    {label}
    {required && (
      <Box component="span" sx={{ color: "#ef4444", ml: 0.5 }}>
        *
      </Box>
    )}
  </>
);

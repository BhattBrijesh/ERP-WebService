import type { ReactNode } from "react";
import { Box, Button, DialogContent, Typography } from "@mui/material";
import { COLORS, StyledDialog } from "./StyledFields";

export interface ReviewRow {
  label: string;
  value: ReactNode;
}

export interface ReviewSection {
  title: string;
  rows: ReviewRow[];
}

interface ReviewDialogProps {
  open: boolean;
  title: string;
  sections: ReviewSection[];
  onEdit: () => void;
  onConfirm: () => void;
  editText?: string;
  confirmText?: string;
  loading?: boolean;
  error?: string;
  loadingText?: string;
}

const ReviewDialog = ({
  open,
  title,
  sections,
  onEdit,
  onConfirm,
  editText = "Edit Details",
  confirmText = "Confirm & Create",
  loading = false,
  error,
  loadingText = "Creating...",
}: ReviewDialogProps) => (
  <StyledDialog
    open={open}
    onClose={loading ? undefined : onEdit}
    fullWidth
    maxWidth="sm"
  >
    <DialogContent sx={{ p: 3 }}>
      <Typography
        sx={{
          textAlign: "center",
          fontSize: 20,
          fontWeight: 700,
          color: COLORS.text,
          mb: 3,
        }}
      >
        {title}
      </Typography>

      {sections.map((section) => (
        <Box key={section.title} sx={{ mb: 2.5 }}>
          <Typography
            sx={{ fontSize: 16, fontWeight: 600, color: COLORS.text, mb: 1 }}
          >
            {section.title}
          </Typography>

          {section.rows.map((row) => (
            <Box
              key={row.label}
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 2,
                py: 1.25,
                minHeight: 36,
                borderTop: `1px solid ${COLORS.border}`,
                "&:last-of-type": {
                  borderBottom: `1px solid ${COLORS.border}`,
                },
              }}
            >
              <Typography sx={{ fontSize: 14, color: COLORS.headText }}>
                {row.label}
              </Typography>
              <Typography
                component="div"
                sx={{
                  fontSize: 14,
                  fontWeight: 600,
                  color: COLORS.text,
                  textAlign: "right",
                  wordBreak: "break-word",
                }}
              >
                {row.value}
              </Typography>
            </Box>
          ))}
        </Box>
      ))}
      {error && (
        <Typography
          sx={{ color: "#ef4444", fontSize: 13, textAlign: "center", mt: 2 }}
        >
          {error}
        </Typography>
      )}
      <Box sx={{ display: "flex", justifyContent: "center", gap: 2, mt: 4 }}>
        <Button
          variant="outlined"
          onClick={onEdit}
          disabled={loading}
          sx={{
            px: 3,
            py: 1,
            borderRadius: "8px",
            border: "1.5px solid #1A4277",
            color: "#1A4277",
            fontSize: 15,
            fontWeight: 600,
            textTransform: "none",
            "&:hover": { border: "1.5px solid #1A4277", bgcolor: "#f1f5f9" },
          }}
        >
          {editText}
        </Button>

        <Button
          variant="contained"
          disableElevation
          onClick={onConfirm}
          disabled={loading}
          sx={{
            px: 3,
            py: 1,
            borderRadius: "8px",
            bgcolor: "#FEA501",
            color: "#fff",
            fontSize: 15,
            fontWeight: 500,
            textTransform: "none",
            "&:hover": { bgcolor: "#e69500" },
            "&.Mui-disabled": {
              bgcolor: "#FEA501",
              color: "#fff",
              opacity: 0.6,
            },
          }}
        >
          {loading ? loadingText : confirmText}
        </Button>
      </Box>
    </DialogContent>
  </StyledDialog>
);

export default ReviewDialog;

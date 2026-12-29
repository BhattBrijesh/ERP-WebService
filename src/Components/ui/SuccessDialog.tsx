import type { ReactNode } from "react";
import { Box, Button, DialogContent, Typography } from "@mui/material";
import { COLORS, StyledDialog } from "./StyledFields";

interface SuccessDialogProps {
  open: boolean;
  image: string;
  title: string;
  message: ReactNode;
  buttonText: string;
  onAction: () => void;
  secondaryText?: string;
  onSecondary?: () => void;
  imageSize?: number;
}

const SuccessDialog = ({
  open,
  image,
  title,
  message,
  buttonText,
  onAction,
  secondaryText,
  onSecondary,
  imageSize = 96,
}: SuccessDialogProps) => (
  <StyledDialog open={open} fullWidth maxWidth="xs">
    <DialogContent
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        textAlign: "center",
        px: 4,
        py: 5,
      }}
    >
      <Box
        component="img"
        src={image}
        alt="success"
        sx={{
          width: imageSize,
          height: imageSize,
          objectFit: "contain",
          mb: 2,
        }}
      />

      <Typography
        sx={{
          fontSize: 20,
          fontWeight: 700,
          color: COLORS.text,
          maxWidth: 260,
          mb: 2,
        }}
      >
        {title}
      </Typography>

      <Typography
        sx={{ fontSize: 14, color: COLORS.headText, lineHeight: 1.6, mb: 4 }}
      >
        {message}
      </Typography>

      <Box sx={{ display: "flex", gap: 2 }}>
        {secondaryText && (
          <Button
            variant="outlined"
            onClick={onSecondary}
            sx={{
              px: 3,
              py: 1,
              borderRadius: "8px",
              border: "1.5px solid #1A4277",
              color: "#1A4277",
              fontWeight: 600,
              textTransform: "none",
              "&:hover": { border: "1.5px solid #1A4277", bgcolor: "#f1f5f9" },
            }}
          >
            {secondaryText}
          </Button>
        )}
        <Button
          variant="contained"
          disableElevation
          onClick={onAction}
          sx={{
            px: 3,
            py: 1,
            borderRadius: "8px",
            bgcolor: "#FEA501",
            color: "#fff",
            fontWeight: 500,
            textTransform: "none",
            "&:hover": { bgcolor: "#e69500" },
          }}
        >
          {buttonText}
        </Button>
      </Box>
    </DialogContent>
  </StyledDialog>
);

export default SuccessDialog;

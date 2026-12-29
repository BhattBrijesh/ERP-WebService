import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  Typography,
} from "@mui/material";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";

interface Props {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
  className?: string;
  institutionName?: string;
  isSubmitting?: boolean;
}

function PublishConfirmDialog({
  open,
  onClose,
  onConfirm,
  className,
  institutionName,
  isSubmitting = false,
}: Props) {
  return (
    <Dialog
      open={open}
      onClose={isSubmitting ? undefined : onClose}
      maxWidth="xs"
      fullWidth
      sx={{
        "& .MuiDialog-paper": {
          borderRadius: "12px",
          padding: 1,
        },
      }}
    >
      <DialogContent sx={{ textAlign: "center", pt: 4 }}>
        <Box
          sx={{
            width: 56,
            height: 56,
            borderRadius: "50%",
            bgcolor: "#EEF2FF",
            color: "#1A4277",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            mx: "auto",
            mb: 2,
          }}
        >
          <InfoOutlinedIcon sx={{ fontSize: 28 }} />
        </Box>

        <Typography
          sx={{ fontSize: 20, fontWeight: 700, color: "#0F172A", mb: 1 }}
        >
          Publish Fee Structure?
        </Typography>

        <Typography sx={{ fontSize: 13.5, color: "#475569", lineHeight: 1.6 }}>
          Are you sure you want to publish Fee Structure of{" "}
          <Box component="span" sx={{ fontWeight: 700, color: "#0F172A" }}>
            {className || "-"}
          </Box>{" "}
          for{" "}
          <Box component="span" sx={{ fontWeight: 700, color: "#0F172A" }}>
            {institutionName || "-"}
          </Box>
          ?
        </Typography>
      </DialogContent>

      <DialogActions sx={{ p: 2, pt: 0, gap: 2, justifyContent: "center" }}>
        <Button
          onClick={onClose}
          disabled={isSubmitting}
          variant="outlined"
          sx={{
            minWidth: 130,
            height: 42,
            textTransform: "none",
            borderRadius: "8px",
            color: "#1A4277",
            borderColor: "#1A4277",
            fontWeight: 600,
            "&:hover": { borderColor: "#1A4277", bgcolor: "#F8FAFC" },
          }}
        >
          Cancel
        </Button>
        <Button
          onClick={onConfirm}
          disabled={isSubmitting}
          variant="contained"
          disableElevation
          sx={{
            minWidth: 130,
            height: 42,
            textTransform: "none",
            borderRadius: "8px",
            bgcolor: "#FEA501",
            color: "#fff",
            fontWeight: 600,
            "&:hover": { bgcolor: "#e69500" },
          }}
        >
          {isSubmitting ? "Publishing..." : "Publish"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default PublishConfirmDialog;

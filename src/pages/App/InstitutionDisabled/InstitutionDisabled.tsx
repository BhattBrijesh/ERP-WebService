import { Box, Button, Typography } from "@mui/material";
import BlockIcon from "@mui/icons-material/Block";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { ROUTES } from "../../../routes/paths";
import { logout } from "../../Auth/authSlice";
import { tokenStorage } from "@/utils/tokenStorage";

function InstitutionDisabled() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const handleBack = () => {
    tokenStorage.clearRefresh();
    dispatch(logout());
    navigate(ROUTES.LOGIN, { replace: true });
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#F8FAFC",
        p: 3,
      }}
    >
      <Box
        sx={{
          maxWidth: 480,
          width: "100%",
          backgroundColor: "#FFFFFF",
          borderRadius: "16px",
          p: { xs: 3, sm: 4 },
          textAlign: "center",
          boxShadow: "0 8px 24px rgba(15,23,42,0.08)",
        }}
      >
        <Box
          sx={{
            width: 72,
            height: 72,
            borderRadius: "50%",
            backgroundColor: "#FEE2E2",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            mx: "auto",
            mb: 2.5,
          }}
        >
          <BlockIcon sx={{ fontSize: 36, color: "#DC2626" }} />
        </Box>

        <Typography
          sx={{ fontSize: 20, fontWeight: 700, color: "#1E293B", mb: 1 }}
        >
          Institution Temporarily Disabled
        </Typography>

        <Typography sx={{ fontSize: 14, color: "#64748B", mb: 3 }}>
          Your institution account has been temporarily disabled. Please contact
          your administrator to restore access.
        </Typography>

        <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
          <Button
            variant="contained"
            disableElevation
            href="mailto:support@ERP-WebService.com"
            sx={{
              height: 44,
              textTransform: "none",
              borderRadius: "8px",
              backgroundColor: "#FFA10A",
              fontWeight: 500,
              "&:hover": { backgroundColor: "#E69100" },
            }}
          >
            Contact Administrator
          </Button>

          <Button
            variant="outlined"
            onClick={handleBack}
            sx={{
              height: 44,
              textTransform: "none",
              borderRadius: "8px",
              color: "#1A4277",
              borderColor: "#1A4277",
              fontWeight: 500,
            }}
          >
            Back to Login
          </Button>
        </Box>

        <Typography sx={{ fontSize: 12, color: "#94A3B8", mt: 3 }}>
          Need immediate help? Email us at{" "}
          <a
            href="mailto:support@ERP-WebService.com"
            style={{ color: "#1A4277" }}
          >
            support@ERP-WebService.com
          </a>
        </Typography>
      </Box>
    </Box>
  );
}

export default InstitutionDisabled;

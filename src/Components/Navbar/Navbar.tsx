import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import Box from "@mui/material/Box";
import AppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";
import IconButton from "@mui/material/IconButton";
import ButtonBase from "@mui/material/ButtonBase";
import Stack from "@mui/material/Stack";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import Skeleton from "@mui/material/Skeleton";

import KeyboardArrowDownRoundedIcon from "@mui/icons-material/KeyboardArrowDownRounded";
import LogoutRoundedIcon from "@mui/icons-material/LogoutRounded";

import schoolLogo from "@/assets/Navbar/Header-Title.svg";
import calender from "@/assets/Navbar/calender.svg";
import userAvtar from "@/assets/Navbar/Avatar.svg";

import type { RootState } from "@/store/store";
import { logout } from "@/pages/Auth/authSlice";
import { ROUTES } from "@/routes/paths";
import { useQueryClient } from "@tanstack/react-query";
import { usePostRequest } from "@/hooks/useApi";
import { SERVICE_URL } from "@/axios/services";
import { useInstitutionOverview } from "@/hooks/useInstitutionOverview";
import { tokenStorage } from "@/utils/tokenStorage"; // 👈 add this

function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { postRequest, loading: loggingOut } = usePostRequest();

  const userDetailFromStore = useSelector(
    (state: RootState) => state.auth.user,
  );

  const institutionId = useSelector(
    (state: RootState) => state.auth.institutionId,
  );

  const { data: overviewData, isLoading: isLoadingOverview } =
    useInstitutionOverview(institutionId ?? undefined);

  const institutionName = overviewData?.institution?.name;

  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const open = Boolean(anchorEl);

  const handleOpen = (e: React.MouseEvent<HTMLElement>) =>
    setAnchorEl(e.currentTarget);
  const handleClose = () => setAnchorEl(null);

  const handleLogout = async () => {
    if (loggingOut) return;
    handleClose();

    const payload = { source: "WEB" };
    try {
      await postRequest("/auth/logout", payload, {
        baseURL: SERVICE_URL.auth,
      });
    } catch {
      //
    } finally {
      tokenStorage.clearRefresh();
      dispatch(logout());
      queryClient.clear();
      navigate(ROUTES.LOGIN, { replace: true });
      sessionStorage.clear();
    }
  };

  return (
    <Box sx={{ width: "100%", minWidth: 0 }}>
      <AppBar
        position="static"
        elevation={0}
        sx={{
          bgcolor: "white",
          color: "#1A4277",
          borderBottom: "1px solid #E2E8F0",
        }}
      >
        <Toolbar sx={{ gap: 1, minWidth: 0, px: { xs: 1, sm: 2, md: 3 } }}>
          {institutionName ? (
            <IconButton
              size="large"
              edge="start"
              color="inherit"
              aria-label="menu"
              sx={{ p: 1, flexShrink: 0 }}
            >
              <Box
                component="img"
                src={schoolLogo}
                alt="logo"
                sx={{ width: 44, height: 54, objectFit: "contain" }}
              />
            </IconButton>
          ) : null}

          {isLoadingOverview ? (
            <Skeleton
              variant="text"
              width={220}
              sx={{ fontSize: { xs: "16px", md: "20px", lg: "24px" } }}
            />
          ) : (
            <Typography
              variant="h6"
              component="div"
              noWrap
              sx={{
                flexGrow: 1,
                minWidth: 0,
                color: "#1A4277",
                fontSize: { xs: "16px", md: "20px", lg: "24px" },
              }}
            >
              {institutionName ?? ""}
            </Typography>
          )}

          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: { xs: "8px", md: "20px" },
              flexShrink: 0,
            }}
          >
            {/* Date chip */}
            {/* <Box
              sx={{
                display: { xs: "none", sm: "flex" },
                alignItems: "center",
                justifyContent: "center",
                gap: "4px",
                borderRadius: "6px",
                background: "#F1F5F9",
                padding: "0 12px",
                height: "31px",
              }}
            >
              <Box
                component="img"
                src={calender}
                alt=""
                sx={{ width: 14, height: 14, objectFit: "contain" }}
              />
              <Typography
                variant="body1"
                component="div"
                noWrap
                sx={{ color: "#475569", fontSize: "12px" }}
              >
                05 Aug 2026
              </Typography>
            </Box> */}

            {/* Profile trigger */}
            <ButtonBase
              onClick={handleOpen}
              aria-label="profile menu"
              aria-haspopup="true"
              aria-expanded={open}
              aria-controls={open ? "profile-menu" : undefined}
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 0.5,
                py: 0.5,
                pl: 0.5,
                pr: { xs: 0.5, md: 1 },
                borderRadius: "10px",
                transition: "background-color .2s",
                "&:hover": { bgcolor: "#F1F5F9" },
                ...(open && { bgcolor: "#F1F5F9" }),
              }}
            >
              <Box
                component="img"
                src={userAvtar}
                alt=""
                sx={{ width: 34, height: 34, objectFit: "contain" }}
              />

              <Stack
                sx={{
                  display: { xs: "none", md: "flex" },
                  textAlign: "left",
                  ml: 0.5,
                }}
              >
                <Typography
                  variant="subtitle1"
                  component="div"
                  noWrap
                  sx={{ fontWeight: 600, fontSize: "14px", color: "#1A4277" }}
                >
                  {userDetailFromStore?.fullname ?? null}
                </Typography>
                <Typography
                  variant="subtitle2"
                  component="div"
                  sx={{ color: "#10B981" }}
                >
                  {userDetailFromStore?.role ?? null}
                </Typography>
              </Stack>

              <KeyboardArrowDownRoundedIcon
                sx={{
                  color: "#64748B",
                  transition: "transform .2s",
                  transform: open ? "rotate(180deg)" : "rotate(0deg)",
                }}
              />
            </ButtonBase>

            <Menu
              id="profile-menu"
              anchorEl={anchorEl}
              open={open}
              onClose={handleClose}
              anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
              transformOrigin={{ vertical: "top", horizontal: "right" }}
              sx={{
                "& .MuiPaper-root": {
                  mt: 1.5,
                  minWidth: 180,
                  borderRadius: "12px",
                  border: "1px solid #E2E8F0",
                  overflow: "visible",
                  boxShadow: "0 12px 32px rgba(15, 27, 77, 0.14)",
                  "&::before": {
                    content: '""',
                    position: "absolute",
                    top: 0,
                    right: 26,
                    width: 12,
                    height: 12,
                    bgcolor: "#fff",
                    borderTop: "1px solid #E2E8F0",
                    borderLeft: "1px solid #E2E8F0",
                    transform: "translateY(-50%) rotate(45deg)",
                  },
                },
                "& .MuiList-root": { p: 0.75 },
              }}
            >
              <MenuItem
                onClick={handleLogout}
                sx={{
                  gap: 1.5,
                  py: 1,
                  borderRadius: "8px",
                  color: "#EF4444",
                  fontSize: 14,
                  fontWeight: 500,
                  "&:hover": { bgcolor: "#FEF2F2" },
                }}
              >
                <Box
                  sx={{
                    width: 32,
                    height: 32,
                    display: "grid",
                    placeItems: "center",
                    borderRadius: "8px",
                    bgcolor: "#FEE2E2",
                  }}
                >
                  <LogoutRoundedIcon sx={{ fontSize: 18 }} />
                </Box>
                Logout
              </MenuItem>
            </Menu>
          </Box>
        </Toolbar>
      </AppBar>
    </Box>
  );
}

export default Navbar;

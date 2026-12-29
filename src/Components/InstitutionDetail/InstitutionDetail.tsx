import { Box, Stack, Typography } from "@mui/material";
import { StyledMUButton } from "../ui/StyledButton";
import EditIcon from "../../assets/rename.svg";
import defaultLogo from "../../assets/School-Crest1.png";
import type { InstitutionStatus } from "@/types/institution";
import LocationPinIcon from '@mui/icons-material/LocationPin';

interface Props {
  name: string;
  city?: string | null;
  status?: InstitutionStatus;
  logoUrl?: string | null;
  branchType?: string;
  isMainBranch?: boolean;
  onEdit?: () => void;
  hasBranches?: boolean;
  // onAddBranch?: () => void; TO-DO to be removed
}

const statusColor = (status?: string) => {
  switch (status) {
    case "ACTIVE":
      return { bg: "#E8FFF4", fg: "#00A86B" };
    case "PENDING":
      return { bg: "#FFF7E6", fg: "#B45309" };
    case "INACTIVE":
      return { bg: "#FEE2E2", fg: "#B91C1C" };
    default:
      return { bg: "#EEF2F7", fg: "#475569" };
  }
};

function InstitutionDetail({
  name,
  city,
  status = "ACTIVE",
  logoUrl,
  branchType,
  isMainBranch = false,
  onEdit,
  hasBranches = true,
  // onAddBranch,   // TO-DO to be removed
}: Props) {
  const { bg, fg } = statusColor(status);

  // ── Empty state: no branches exist yet ─────────────────────────────
  if (!hasBranches) {
    return (
      <Box
        sx={{
          width: "100%",
          minHeight: { xs: "auto", md: "106px" },
          backgroundColor: "#FFFFFF",
          borderRadius: "12px",
          display: "flex",
          flexDirection: { xs: "column", sm: "row" },
          alignItems: { xs: "flex-start", sm: "center" },
          justifyContent: "space-between",
          gap: 2,
          padding: { xs: "16px", md: "24px" },
          boxShadow: "0 4px 12px rgba(0,0,0,0.02)",
          border: "1px dashed #CBD5E1",
          my: "12px",
          boxSizing: "border-box",
        }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: { xs: "16px", md: "24px" },
            minWidth: 0,
            flex: 1,
          }}
        >
          <Box
            sx={{
              width: { xs: 48, md: 56 },
              height: { xs: 48, md: 56 },
              borderRadius: "12px",
              display: "grid",
              placeItems: "center",
              backgroundColor: "#EFF6FF",
              flexShrink: 0,
              fontSize: 26,
            }}
          >
            🏫
          </Box>

          <Stack spacing={0.5} sx={{ minWidth: 0 }}>
            <Typography
              sx={{
                fontSize: { xs: "15px", md: "18px" },
                fontWeight: 700,
                lineHeight: "24px",
                color: "#1E293B",
              }}
            >
              No branch added yet
            </Typography>
            <Typography
              sx={{
                fontSize: "13px",
                color: "#64748B",
                lineHeight: "20px",
              }}
            >
              Create a branch first to manage classes, students, employees and
              other settings.
            </Typography>
          </Stack>
        </Box>
      </Box>
    );
  }

  // ── Normal state: a branch is selected ─────────────────────────────
  return (
    <Box
      sx={{
        width: "100%",
        minHeight: { xs: "auto", md: "106px" },
        backgroundColor: "#FFFFFF",
        borderRadius: "12px",
        display: "flex",
        flexDirection: { xs: "column", sm: "row" },
        alignItems: { xs: "flex-start", sm: "center" },
        justifyContent: "space-between",
        gap: { xs: 2, sm: 2 },
        padding: { xs: "16px", md: "24px" },
        boxShadow: "0 4px 12px rgba(0,0,0,0.02)",
        my: "12px",
        boxSizing: "border-box",
      }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: { xs: "16px", md: "28px" },
          minWidth: 0,
          flex: 1,
          width: "100%",
        }}
      >
        <Box
          sx={{
            width: { xs: 56, md: 68 },
            height: { xs: 56, md: 72 },
            borderRadius: "6px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
            overflow: "hidden",
          }}
        >
          <Box
            component="img"
            src={logoUrl || defaultLogo}
            alt={`${name} logo`}
            sx={{
              width: "100%",
              height: "100%",
              objectFit: "contain",
            }}
          />
        </Box>

        <Stack spacing={0.5} sx={{ minWidth: 0 }}>
          <Typography
            sx={{
              fontSize: { xs: "16px", md: "20px" },
              fontWeight: 600,
              lineHeight: "28px",
              color: "#292929",
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {name}
          </Typography>

          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              flexWrap: "wrap",
            }}
           >
            {city && (
              <Typography
  sx={{
    fontSize: "12px",
    color: "#6B7280",
    lineHeight: "18px",
    display: "flex",
    alignItems: "center",
    gap: 0.5,
  }}
>
  <LocationPinIcon sx={{ fontSize: 14, color: "#6B7280" }} />
  {city}
</Typography>
            )}

            <Box
              sx={{
                width: "3px",
                height: "3px",
                borderRadius: "50%",
                backgroundColor: "#9CA3AF",
              }}
            />

            <Box
              sx={{
                backgroundColor: bg,
                borderRadius: "10px",
                padding: "2px 8px",
                display: "flex",
                alignItems: "center",
              }}
            >
              <Typography
                sx={{
                  fontSize: "11px",
                  fontWeight: 500,
                  color: fg,
                  lineHeight: "16px",
                  textTransform: "capitalize",
                }}
              >
                {status}
              </Typography>
            </Box>

            {isMainBranch && (
              <Box
                sx={{
                  backgroundColor: "#E0F2FE",
                  borderRadius: "10px",
                  padding: "2px 8px",
                  display: "flex",
                  alignItems: "center",
                }}
              >
                <Typography
                  sx={{
                    fontSize: "11px",
                    fontWeight: 500,
                    color: "#0369A1",
                    lineHeight: "16px",
                  }}
                >
                  Main Branch
                </Typography>
              </Box>
            )}

             <Box
              sx={{
                backgroundColor: bg,
                borderRadius: "10px",
                padding: "2px 8px",
                display: "flex",
                alignItems: "center",
              }}
            >
              <Typography
                sx={{
                  fontSize: "11px",
                  fontWeight: 500,
                  color: fg,
                  lineHeight: "16px",
                  textTransform: "capitalize",
                }}
              >
                {branchType.toUpperCase()}
              </Typography>
            </Box>
          </Box>
        </Stack>
      </Box>

      <StyledMUButton
        variant="outlined"
        title="Edit"
        bgColor="#FFFFFF"
        textColor="#1A4277"
        onClick={onEdit}
        icon={EditIcon}
        sx={{
          width: "60px",
          height: "32px",
          minWidth: "60px",
          fontSize: "11px",
          fontWeight: 500,
          border: "1px solid #1A4277",
          borderRadius: "6px",
          padding: 0,
          alignSelf: { xs: "flex-end", sm: "center" },
        }}
      />
    </Box>
  );
}

export default InstitutionDetail;

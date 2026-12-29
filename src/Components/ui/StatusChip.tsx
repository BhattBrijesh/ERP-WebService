import { Chip } from "@mui/material";

const STATUS_MAP: Record<string, { bg: string; fg: string }> = {
  ACTIVE: { bg: "#E8FFF4", fg: "#00A86B" },
  INACTIVE: { bg: "#FEE2E2", fg: "#DC2626" },
  CLOSED: { bg: "#F1F5F9", fg: "#475569" },
  PENDING: { bg: "#FFF7E6", fg: "#B45309" },
  UPCOMING: { bg: "#E0F2FE", fg: "#0369A1" },
};

const FALLBACK = { bg: "#F1F5F9", fg: "#475569" };

interface StatusChipProps {
  status: string;
  clickable?: boolean;
  onClick?: () => void;
}

function StatusChip({ status, clickable = false, onClick }: StatusChipProps) {
  const key = String(status ?? "").toUpperCase();
  const { bg, fg } = STATUS_MAP[key] ?? FALLBACK;
  const label = key.charAt(0) + key.slice(1).toLowerCase();

  return (
    <Chip
      label={label}
      size="small"
      onClick={clickable ? onClick : undefined}
      sx={{
        fontSize: 11,
        fontWeight: 600,
        height: 22,
        color: fg,
        backgroundColor: bg,
        cursor: clickable ? "pointer" : "default",
        "&:hover": clickable ? { backgroundColor: bg, opacity: 0.85 } : {},
      }}
    />
  );
}

export default StatusChip;

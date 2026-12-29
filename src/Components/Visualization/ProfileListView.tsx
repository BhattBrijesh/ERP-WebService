// components/Visualization/ProfileListView.tsx
import { Box, Typography, Avatar, Stack } from "@mui/material";

interface ColumnConfig {
  key: string;
  label: string;
  isHidden?: boolean;
  type?: string; // optional: "image" | "avatar" | "date" etc.
}

interface ProfileListViewProps {
  data: any[];
  columnsConfig?: ColumnConfig[];
  maxItems?: number;
}

const ProfileListView = ({
  data = [],
  columnsConfig = [],
  maxItems = 6,
}: ProfileListViewProps) => {
  const items = data.slice(0, maxItems);

  // -------------------------------------------------------
  // Fully dynamic column resolution (NO hardcoded keys)
  // -------------------------------------------------------
  const visibleColumns = columnsConfig.filter((c) => !c.isHidden);
  const hiddenColumns = columnsConfig.filter((c) => c.isHidden);

  // 1. Avatar column → prefer explicit type, otherwise any hidden column
  //    whose key/label suggests image, or any hidden column that has image-like values
  const avatarCol =
    columnsConfig.find((c) => c.type === "image" || c.type === "avatar") ||
    hiddenColumns.find(
      (c) =>
        c.key.toLowerCase().includes("photo") ||
        c.key.toLowerCase().includes("avatar") ||
        c.key.toLowerCase().includes("image") ||
        c.label.toLowerCase().includes("photo") ||
        c.label.toLowerCase().includes("avatar")
    ) ||
    hiddenColumns[0]; // fallback: first hidden column

  // 2. Primary text column (Name) → first visible column
  const primaryCol = visibleColumns[0];

  // 3. Secondary columns (Role | Department) → next visible columns
  const secondaryCols = visibleColumns.slice(1, 3); // take up to 2 more

  // 4. Right-side column (Joined date etc.) → last visible column (if different)
  const rightCol =
    visibleColumns.length > 1
      ? visibleColumns[visibleColumns.length - 1]
      : undefined;

  // Avoid using the same column for both secondary and right side
  const finalSecondaryCols = secondaryCols.filter(
    (c) => !rightCol || c.key !== rightCol.key
  );

  if (!items.length) {
    return (
      <Box sx={{ py: 4, textAlign: "center" }}>
        <Typography variant="body2" color="text.secondary">
          No data found
        </Typography>
      </Box>
    );
  }

  return (
    <Stack spacing={0}>
      {items.map((item, index) => {
        const avatarUrl = avatarCol ? item[avatarCol.key] : undefined;
        const primaryText = primaryCol ? item[primaryCol.key] : "—";
        const secondaryText = finalSecondaryCols
          .map((c) => item[c.key])
          .filter(Boolean)
          .join(" | ");
        const rightText = rightCol ? item[rightCol.key] : undefined;

        return (
          <Box
            key={item.id ?? item.employeeId ?? index}
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1.5,
              py: 1.25,
              px: 0.5,
              borderBottom:
                index === items.length - 1 ? "none" : "1px solid #f1f5f9",
              "&:hover": {
                backgroundColor: "#f8fafc",
                borderRadius: 1,
              },
            }}
          >
            {/* Avatar / Profile Badge */}
            <Avatar
              src={avatarUrl}
              alt={String(primaryText)}
              sx={{
                width: 40,
                height: 40,
                fontSize: "0.95rem",
                fontWeight: 600,
                bgcolor: "#e2e8f0",
                color: "#475569",
              }}
            >
              {String(primaryText)?.charAt(0)?.toUpperCase() || "?"}
            </Avatar>

            {/* Primary + Secondary Text */}
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography
                sx={{
                  fontWeight: 600,
                  fontSize: "0.9rem",
                  color: "#0f172a",
                  lineHeight: 1.3,
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {primaryText || "—"}
              </Typography>

              {secondaryText && (
                <Typography
                  sx={{
                    fontSize: "0.78rem",
                    color: "#64748b",
                    mt: 0.2,
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {secondaryText}
                </Typography>
              )}
            </Box>

            {/* Right side text (Joined On etc.) */}
            {rightText && (
              <Typography
                sx={{
                  fontSize: "0.78rem",
                  color: "#64748b",
                  whiteSpace: "nowrap",
                  flexShrink: 0,
                }}
              >
                {rightText}
              </Typography>
            )}
          </Box>
        );
      })}
    </Stack>
  );
};

export default ProfileListView;
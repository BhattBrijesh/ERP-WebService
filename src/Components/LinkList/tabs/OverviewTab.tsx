import { Box, Typography, Grid, Skeleton } from "@mui/material";
import type { InstitutionOverviewPayload } from "@/types/institution";
import { useBranchById } from "@/hooks/useBranch";

interface Props {
  institution: InstitutionOverviewPayload["institution"];
  overview: InstitutionOverviewPayload["overview"];
  branches: InstitutionOverviewPayload["branches"];
  selectedBranchId?: string;
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "flex-start",
        gap: 2,
        py: 1.25,
        borderBottom: "1px solid #F1F5F9",
        "&:last-of-type": { borderBottom: "none" },
      }}
    >
      <Typography sx={{ fontSize: 13, color: "#64748B", flexShrink: 0 }}>
        {label}
      </Typography>
      <Typography
        sx={{
          fontSize: 13,
          color: "#1E293B",
          fontWeight: 500,
          textAlign: "right",
          wordBreak: "break-word",
        }}
      >
        {value}
      </Typography>
    </Box>
  );
}

type Activity = { title: string; timestamp: string };

function ActivityItem({
  title,
  timestamp,
  isLast,
}: Activity & { isLast: boolean }) {
  return (
    <Box
      sx={{
        display: "flex",
        gap: 1.5,
        position: "relative",
        pb: isLast ? 0 : 3,
      }}
    >
      <Box
        sx={{
          position: "relative",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <Box
          sx={{
            width: 8,
            height: 8,
            borderRadius: "50%",
            backgroundColor: "#22C55E",
            mt: "5px",
            flexShrink: 0,
            zIndex: 1,
          }}
        />
        {!isLast && (
          <Box
            sx={{
              position: "absolute",
              top: 13,
              width: 1,
              height: "calc(100% - 4px)",
              backgroundColor: "#E2E8F0",
            }}
          />
        )}
      </Box>
      <Box sx={{ minWidth: 0 }}>
        <Typography sx={{ fontSize: 13, color: "#1E293B", fontWeight: 500 }}>
          {title}
        </Typography>
        <Typography sx={{ fontSize: 11, color: "#94A3B8", mt: 0.25 }}>
          {timestamp}
        </Typography>
      </Box>
    </Box>
  );
}

function Card({
  title,
  children,
  action,
}: {
  title: string;
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <Box
      sx={{
        backgroundColor: "#FFFFFF",
        borderRadius: "12px",
        border: "1px solid rgba(226,232,240,1)",
        p: { xs: 2, md: 2.5 },
        height: "100%",
        display: "flex",
        flexDirection: "column",
        boxSizing: "border-box",
      }}
    >
      <Typography
        sx={{ fontSize: 15, fontWeight: 700, color: "#1E293B", mb: 2 }}
      >
        {title}
      </Typography>
      <Box sx={{ flex: 1 }}>{children}</Box>
      {action && (
        <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 2 }}>
          {action}
        </Box>
      )}
    </Box>
  );
}

const MOCK_ACTIVITY: Activity[] = [
  { title: "Fee structure updated", timestamp: "May 20, 2025 10:30 AM" },
  { title: "New academic session created", timestamp: "May 18, 2025 02:15 PM" },
  { title: "Institution activated", timestamp: "May 10, 2025 11:45 AM" },
];

function OverviewTab({ institution, branches, selectedBranchId }: Props) {
  const fallbackBranch = branches.find((b) => b.isMainBranch) ?? branches[0];
  const activeBranchId = selectedBranchId ?? fallbackBranch?.id;

  const { data: branchDetail, isFetching } = useBranchById(
    activeBranchId ?? null,
  );

  // 🚫 No branches at all → skip the cards entirely
  if (branches.length === 0) {
    return (
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          py: 6,
        }}
      >
        <Typography sx={{ fontSize: 13, color: "#94A3B8" }}>
          Branch details will appear here once you add a branch.
        </Typography>
      </Box>
    );
  }

  const branch = branchDetail ?? fallbackBranch;

  const addressParts = [
    branch?.address,
    branch?.city,
    branch?.state,
    branch?.pinCode,
  ].filter(Boolean);

  const branchInfo: Record<string, string> = {
    "Branch Code": branch?.code ?? "—",
    "Branch Type": branch?.type ?? "—",
    Address: addressParts.length ? addressParts.join(", ") : "—",
    Phone: branch?.contactNumber || institution.contactNumber || "—",
    "Email Address": branch?.email || institution.email || "—",
    "Contact Person Name":
      branch?.contactPersonName || institution.contactPersonName || "—",
    "Contact Person Email":
      branch?.contactPersonEmail || institution.contactPersonEmail || "—",
  };

  return (
    <Grid container spacing={{ xs: 2, md: 3 }}>
      <Grid size={{ xs: 12, md: 6 }}>
        <Card title="Branch Info">
          {isFetching && !branchDetail ? (
            <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} variant="rounded" height={28} />
              ))}
            </Box>
          ) : (
            <Box>
              {Object.entries(branchInfo).map(([label, value]) => (
                <InfoRow key={label} label={label} value={value} />
              ))}
            </Box>
          )}
        </Card>
      </Grid>

      <Grid size={{ xs: 12, md: 6 }}>
        <Card
          title="Recent Activity"
          action={
            <Typography
              component="a"
              href="#"
              sx={{
                fontSize: 13,
                fontWeight: 600,
                color: "#1A4277",
                textDecoration: "none",
                "&:hover": { textDecoration: "underline" },
              }}
            >
              View all activity →
            </Typography>
          }
        >
          <Box>
            {MOCK_ACTIVITY.map((a, i) => (
              <ActivityItem
                key={i}
                title={a.title}
                timestamp={a.timestamp}
                isLast={i === MOCK_ACTIVITY.length - 1}
              />
            ))}
          </Box>
        </Card>
      </Grid>
    </Grid>
  );
}

export default OverviewTab;

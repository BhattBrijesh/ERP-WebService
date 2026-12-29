import { Box } from "@mui/material";
import { INSTITUTION_STAT_ICON } from "@/Constant/Institution";
import StatCard from "@/Components/StatCard/StatCard";
import type { InstitutionStat, StatKey } from "@/types/institution";

const STAT_CONFIG: Record<StatKey, { icon: string }> = {
  total: { icon: INSTITUTION_STAT_ICON.total },
  active: { icon: INSTITUTION_STAT_ICON.active },
  pending: { icon: INSTITUTION_STAT_ICON.pending },
  inactive: { icon: INSTITUTION_STAT_ICON.inactive },
};

interface InstitutionStatsProps {
  stats?: InstitutionStat[];
  loading?: boolean;
}

const InstitutionStats = ({
  stats = [],
  loading = false,
}: InstitutionStatsProps) => {
  const items: InstitutionStat[] = loading
    ? [
        { key: "total", label: "Total Institutions", value: 0 },
        { key: "active", label: "Active", value: 0 },
        { key: "pending", label: "Pending", value: 0 },
        { key: "inactive", label: "Inactive", value: 0 },
      ]
    : stats;

  return (
    <Box
      sx={{
        display: "grid",
        gap: 2,
        gridTemplateColumns: {
          xs: "1fr",
          sm: "repeat(2, 1fr)",
          md: "repeat(4, 1fr)",
        },
      }}
    >
      {items.map((stat) => (
        <StatCard
          key={stat.key}
          label={stat.label}
          value={stat.value}
          icon={STAT_CONFIG[stat.key].icon}
          loading={loading}
        />
      ))}
    </Box>
  );
};

export default InstitutionStats;

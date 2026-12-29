import { Box, Paper, Skeleton, Typography } from "@mui/material";

interface StatCardProps {
  label: string;
  value: number;
  icon: string;
  loading?: boolean;
}

const StatCard = ({ label, value, icon, loading }: StatCardProps) => {
  return (
    <Paper
      elevation={0}
      sx={{
        display: "flex",
        alignItems: "center",
        gap: 2,
        p: 2,
        borderRadius: 2,
        bgcolor: "#fff",
        minWidth: 0,
      }}
    >
      <Box
        component="img"
        src={icon}
        alt={label}
        sx={{ width: 48, height: 48, flexShrink: 0, display: "block" }}
      />

      <Box sx={{ minWidth: 0 }}>
        <Typography
          noWrap
          sx={{
            fontSize: 13,
            fontWeight: 500,
            color: "#64748B",
            lineHeight: 1.4,
          }}
        >
          {label}
        </Typography>

        {loading ? (
          <Skeleton width={60} height={28} />
        ) : (
          <Typography
            sx={{
              fontSize: 20,
              fontWeight: 700,
              color: "#0f1b4d",
              lineHeight: 1.3,
            }}
          >
            {value.toLocaleString("en-IN")}
          </Typography>
        )}
      </Box>
    </Paper>
  );
};

export default StatCard;

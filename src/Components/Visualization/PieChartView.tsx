// components/Visualization/PieChartView.tsx
import { Box, Typography, useMediaQuery, useTheme } from "@mui/material";
import { PieChart } from "@mui/x-charts/PieChart";

interface Props {
  data: any[];
  chartConfig?: any;
}

const PieChartView: React.FC<Props> = ({ data, chartConfig }) => {
  const theme = useTheme();
  // Responsive breakpoints for the chart size
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const isTablet = useMediaQuery(theme.breakpoints.between("sm", "md"));

  if (!data || data.length === 0) {
    return (
      <Box sx={{ p: 4, textAlign: "center", color: "text.secondary" }}>
        No data to display.
      </Box>
    );
  }

  const pieChartData = data.map((item, index) => ({
    id: index,
    value: Number(item.value) || 0,
    label: item.name,
  }));

  const customColors = data.map((item) => item.color).filter(Boolean);
  const totalValue =
    data[0]?.total ||
    data.reduce((sum, item) => sum + (Number(item.value) || 0), 0);

  // Dynamic chart size based on screen resolution
  const chartSize = isMobile ? 180 : isTablet ? 220 : 200;

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: { xs: "column", md: "row" }, // Stack vertically on mobile
        alignItems: "center",
        justifyContent: "center",
        width: "100%",
        height: "100%",
        gap: { xs: 3, md: 5 },
        p: 2,
      }}
    >
      {/* CHART SECTION */}
      <Box
        sx={{
          width: chartSize,
          height: chartSize,
          position: "relative",
          flexShrink: 0,
        }}
      >
        <PieChart
          series={[
            {
              data: pieChartData,
              // Calculate radii proportionally so it scales perfectly
              innerRadius: chartSize * 0.28, 
              outerRadius: chartSize * 0.48,
              paddingAngle: 0,
              cornerRadius: 0,
              highlightScope: { fade: "global", highlight: "item" },
              faded: {
                innerRadius: chartSize * 0.28,
                additionalRadius: -10,
                color: "gray",
              },
            },
          ]}
          colors={customColors}
          margin={{ top: 0, bottom: 0, left: 0, right: 0 }}
          slots={{ legend: () => null }}
        />

        {/* CENTER TEXT */}
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            pointerEvents: "none",
          }}
        >
          <Typography
            variant={isMobile ? "h6" : "h4"}
            sx={{ fontWeight: 700, color: "#1e293b", lineHeight: 1 }}
          >
            {totalValue}
          </Typography>
          <Typography
            variant="caption"
            sx={{ color: "#64748b", fontWeight: 600, letterSpacing: 1, mt: 0.5 }}
          >
            TOTAL
          </Typography>
        </Box>
      </Box>

      {/* CUSTOM LEGEND SECTION */}
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          gap: 1.5,
          width: { xs: "100%", md: "auto" }, // Takes full width on mobile
          // minWidth: { md: 200 }, // Fixes width on desktop so text aligns
          maxWidth: { xs: 300, md: "none" }, // Prevents overly wide legend on tablet
        }}
      >
        {data.map((item, index) => (
          <Box
            key={index}
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 1,
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 1}}>
              <Box
                sx={{
                  width: 10,
                  height: 10,
                  borderRadius: "50%",
                  bgcolor: item.color || customColors[index],
                  flexShrink: 0,
                }}
              />
              <Typography
                variant="body2"
                sx={{ color: "#475569", fontWeight: 500, whiteSpace: "nowrap" }}
              >
                {item.name}
              </Typography>
            </Box>
            
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <Typography
                variant="body2"
                sx={{ fontWeight: 700, color: "#1e293b", textAlign: "right" }}
              >
                {item.value}
              </Typography>
              <Typography
                variant="caption"
                sx={{
                  color: "#64748b",
                  fontWeight: 500,
                  minWidth: 30,
                  textAlign: "right",
                }}
              >
                ({item.percentage}%)
              </Typography>
            </Box>
          </Box>
        ))}
      </Box>
    </Box>
  );
};

export default PieChartView;
// components/ReportVisualization/BarChartView.tsx
import { Box, Typography } from "@mui/material";
import { BarChart } from "@mui/x-charts/BarChart";

interface Props {
  data: any[];
  chartConfig?: any;
}

const BarChartView: React.FC<Props> = ({ data, chartConfig }) => {
  if (!data || data.length === 0) {
    return <Box sx={{ p: 4, textAlign: "center", color: "text.secondary" }}>No data to display.</Box>;
  }

  // If chartConfig is provided by the backend (as in your new response), use it.
  if (chartConfig && chartConfig.xKey && chartConfig.series) {
    const { xKey, series, yAxisLabel } = chartConfig;

    // Extract the data formatted for MUI X Charts
    const chartData = data.map((item) => {
      const formattedRow: Record<string, any> = {
        label: String(item[xKey]),
      };
      series.forEach((s: any) => {
        formattedRow[s.key] = Number(item[s.key]) || 0;
      });
      return formattedRow;
    });
    console.log("chartData", chartData);
    // Map the series and apply the specific hex colors from the backend
    const barSeries = series.map((s: any) => ({
      dataKey: s.key,
      label: s.label,
      color: s.color,
    }));


    return (
      <Box sx={{ p: 2, width: "100%" }}>
        <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
          Graph Comparison
        </Typography>
        <Box sx={{ width: "100%", height: 400 }}>
          <BarChart
            dataset={chartData}
            xAxis={[{ scaleType: "band", dataKey: "label" }]}
            yAxis={[{ label: yAxisLabel }]} // <-- Apply Y-Axis label
            series={barSeries}              // <-- Apply series with custom colors
            margin={{ bottom: 50, left: 60, right: 20 }}
          />
        </Box>
      </Box>
    );
  }

  // Fallback: If no config exists, use the automatic dynamic logic from before
  const labelKey = Object.keys(data[0]).find(
    (k) => typeof data[0][k] === "string" && k !== "color"
  );
  
  const valueKeys = Object.keys(data[0]).filter(
    (k) => typeof data[0][k] === "number" || (!isNaN(Number(data[0][k])) && k !== labelKey)
  );

  if (!labelKey || valueKeys.length === 0) {
    return <Box sx={{ p: 4, textAlign: "center", color: "text.secondary" }}>Data format is not suitable for a bar chart.</Box>;
  }

  const fallbackData = data.map((item) => {
    const formattedRow: Record<string, any> = { label: String(item[labelKey]) };
    valueKeys.forEach((key) => {
      formattedRow[key] = Number(item[key]) || 0;
    });
    return formattedRow;
  });

  const fallbackSeries = valueKeys.map((key) => ({
    dataKey: key,
    label: key.replace(/([A-Z])/g, " $1").replace(/^./, (str) => str.toUpperCase()),
  }));

  return (
    <Box sx={{ p: 2, width: "100%" }}>
      <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
        Graph Comparison
      </Typography>
      <Box sx={{ width: "100%", height: 400 }}>
        <BarChart
          dataset={fallbackData}
          xAxis={[{ scaleType: "band", dataKey: "label" }]}
          series={fallbackSeries}
          margin={{ bottom: 50, left: 60, right: 20 }}
        />
      </Box>
    </Box>
  );
};

export default BarChartView;
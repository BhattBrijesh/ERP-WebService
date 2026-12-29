// components/Visualization/BarChartView.tsx
import { Box } from "@mui/material";
import { BarChart } from "@mui/x-charts/BarChart";

interface Props {
  data: any[];
  chartConfig?: any;
}

const BarChartView: React.FC<Props> = ({ data, chartConfig }) => {
  if (!data || data.length === 0) {
    return <Box sx={{ p: 4, textAlign: "center", color: "text.secondary" }}>No data to display.</Box>;
  }

  const { xKey, series, yAxisLabel } = chartConfig || {};

  if (!chartConfig || !xKey || !series) {
    return <Box sx={{ p: 4, textAlign: "center", color: "text.secondary" }}>Invalid chart config.</Box>;
  }

  const chartData = data.map((item) => {
    const formattedRow: Record<string, any> = { label: String(item[xKey]) };
    series.forEach((s: any) => {
      formattedRow[s.key] = Number(item[s.key]) || 0;
    });
    return formattedRow;
  });
  console.log("chartData", chartData);

  const barSeries = series.map((s: any) => ({
    dataKey: s.key,
    label: s.label,
    color: s.color,
  }));

  return (
    <Box sx={{ width: "100%", height: "100%", p: 1 }}>
      <BarChart
        dataset={chartData}
        xAxis={[{ scaleType: "band", dataKey: "label" }]}
        yAxis={[{ label: yAxisLabel }]}
        series={barSeries}
        margin={{ bottom: 40, left: 50, right: 10, top: 20 }}
      />
    </Box>
  );
};

export default BarChartView;
// components/ReportVisualization/ReportVisualization.tsx
import { Box, Skeleton } from "@mui/material";
import DynamicTable from "@/Components/Visualization/DynamicTable";
import StatGrid from "@/Components/Visualization/StateGrid";
import PieChartView from "@/Components/Visualization/PieChartView";
import BarChartView from "@/Components/Visualization/BarChartView";

interface Props {
  displayType: string;
  data: any[];
  columnsConfig?: any[];
  chartConfig?: any;
  loading: boolean;
  total: number;
  page: number;
  pageSize: number;
  onPageChange: (page: number, size: number) => void;
  // --- child/expandable support ---
  childColumnsConfig?: any[];
  loadChildData?: (row: any) => Promise<any[]>;
}

const ReportVisualization: React.FC<Props> = ({
  displayType,
  data,
  columnsConfig = [],
  chartConfig,
  loading,
  total,
  page,
  pageSize,
  onPageChange,
  childColumnsConfig,
  loadChildData,
}) => {
  if (loading) {
    return (
      <Box sx={{ py: 2 }}>
        <Skeleton width={260} height={28} sx={{ mb: 2 }} />
        <Skeleton variant="rectangular" height={400} sx={{ borderRadius: 1 }} />
      </Box>
    );
  }

  if (!data || data.length === 0) {
    return (
      <Box sx={{ p: 4, textAlign: "center", color: "text.secondary" }}>
        No data available to display.
      </Box>
    );
  }

  const flattenColumns = (cols: any[]): any[] => {
    let flat: any[] = [];
    cols.forEach((col) => {
      if (!col.children || col.children.length === 0) flat.push(col);
      if (col.children && col.children.length > 0)
        flat = [...flat, ...flattenColumns(col.children)];
    });
    return flat;
  };
  const flatColumns = flattenColumns(columnsConfig);

  switch (displayType) {
    case "grid":
      return <StatGrid data={data} chartConfig={chartConfig} />;
    case "pie":
      return <PieChartView data={data} chartConfig={chartConfig} />;
    case "graph":
    case "chart":
    case "bar":
      return <BarChartView data={data} chartConfig={chartConfig} />;
    case "table":
    default:
      return (
        <DynamicTable
          data={data}
          columnsConfig={flatColumns}
          total={total}
          page={page}
          pageSize={pageSize}
          loading={loading}
          onPageChange={onPageChange}
          showActions={false}
          childColumnsConfig={childColumnsConfig}
          loadChildData={loadChildData}
        />
      );
  }
};

export default ReportVisualization;
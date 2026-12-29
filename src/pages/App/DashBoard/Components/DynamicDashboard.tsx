// components/Dashboard/DynamicDashboardWidget.tsx
import { useEffect, useState, useCallback } from "react";
import type { ReactNode } from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  CircularProgress,
  Alert,
  Select,
  MenuItem,
} from "@mui/material";
import { reportsApi } from "@/api/report";
import type { DashboardMaster, ReportDataResponse } from "@/types/reports";
import StatGrid from "@/Components/Visualization/StateGrid";
import BarChartView from "@/Components/Visualization/BarChartView";
import PieChartView from "@/Components/Visualization/PieChartView";
import DynamicTable from "@/Components/Visualization/DynamicTable";
import ProfileListView from "@/Components/Visualization/ProfileListView";
import dayjs from "dayjs";

interface CardWrapperProps {
  title: string;
  actionText?: string;
  onActionClick?: () => void;
  noPadding?: boolean;
  config?: any;
  headerRight?: ReactNode;
  children: ReactNode;
}

const CardWrapper = ({
  title,
  actionText,
  onActionClick,
  noPadding,
  config,
  headerRight,
  children,
}: CardWrapperProps) => {
  const cardSx: any = {
    borderRadius: 2,
    boxShadow: "0 1px 3px 0 rgb(0 0 0 / 0.1)",
    border: "1px solid #e2e8f0",
    display: "flex",
    flexDirection: "column",
    bgcolor: "white",
    overflow: "hidden",
    width: "100%",
    height: config?.height || "100%",
  };

  return (
    <Card sx={cardSx}>
      <CardContent
        sx={{
          p: noPadding ? 0 : 2,
          flexGrow: 1,
          display: "flex",
          flexDirection: "column",
          minHeight: 0,
          "&:last-child": { pb: noPadding ? 0 : 2 },
        }}
      >
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            mb: noPadding ? 0 : 1.5,
            px: noPadding ? 2.5 : 0,
            pt: noPadding ? 2 : 0,
            pb: noPadding ? 1.5 : 0,
            borderBottom: noPadding ? "1px solid #e2e8f0" : "none",
          }}
        >
          <Typography
            variant="h6"
            sx={{ fontWeight: 700, fontSize: "0.95rem", color: "#0f172a" }}
          >
            {title}
          </Typography>

          {headerRight ? (
            headerRight
          ) : actionText ? (
            <Typography
              variant="body2"
              sx={{
                color: "#3b82f6",
                cursor: "pointer",
                fontWeight: 500,
                fontSize: "0.85rem",
                "&:hover": { textDecoration: "underline" },
              }}
              onClick={onActionClick}
            >
              {actionText}
            </Typography>
          ) : null}
        </Box>

        <Box sx={{ flexGrow: 1, minHeight: 0, position: "relative" }}>
          {children}
        </Box>
      </CardContent>
    </Card>
  );
};

interface Props {
  master: DashboardMaster;
  globalFilters?: Record<string, any>;
  defaultTimeRange?: string;
  title?: string;
  actionText?: string;
  onActionClick?: () => void;
}

const DynamicDashboardWidget = ({
  master,
  globalFilters = {},
  defaultTimeRange = "6m",
  title,
  actionText,
  onActionClick,
}: Props) => {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [total, setTotal] = useState(0);
  const [timeRange, setTimeRange] = useState(defaultTimeRange);

  // ✅ 1. State to hold the CHILD master config
  const [childMaster, setChildMaster] = useState<DashboardMaster | null>(null);
  const branchId = globalFilters.branchId;

  // ✅ 2. Fetch the Child Master Config if "master.child" exists
  useEffect(() => {
    if (!master.child) {
      setChildMaster(null);
      return;
    }
    const fetchChildMaster = async () => {
      try {
        const res = await reportsApi.getReportMasterById(master.child);
        const childM = Array.isArray(res) ? res[0] : res;
        setChildMaster(childM || null);
      } catch (err) {
        console.warn("Failed to load child master:", err);
      }
    };
    fetchChildMaster();
  }, [master.child]);

  // Fetch main data
  useEffect(() => {
    let isMounted = true;

    const fetchData = async () => {
      try {
        setLoading(true);

        const calculatedFilters: Record<string, any> = {};
        if (branchId) {
          calculatedFilters.branchId = branchId;
        }

        if (master.dashboardMasterType === "chart") {
          const endDate = dayjs().format("YYYY-MM-DD");
          let startDate = dayjs();

          if (timeRange === "3m") startDate = dayjs().subtract(3, "month");
          else if (timeRange === "6m") startDate = dayjs().subtract(6, "month");
          else if (timeRange === "1y") startDate = dayjs().subtract(1, "year");

          calculatedFilters.fromDate = startDate.format("YYYY-MM-DD");
          calculatedFilters.toDate = endDate;
        }

        const res = (await reportsApi.getReportData({
          dashboardMasterId: master.dashboardMasterId,
          filters: calculatedFilters,
          type: "generate",
          page: page - 1,
          size: pageSize,
        })) as ReportDataResponse;

        if (isMounted) {
          setData(res.result || res.items || []);
          setTotal(res.total || res.length || 0);
          setError(null);
        }
      } catch (err: any) {
        if (isMounted) setError("Failed to load widget data");
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchData();
    return () => { isMounted = false; };
  }, [master.dashboardMasterId, master.dashboardMasterType, page, pageSize, branchId, timeRange]);

  // ✅ 3. Create the loadChildData function for the table
  const loadChildData = useCallback(
    async (row: Record<string, any>): Promise<any[]> => {
      if (!master.child) return [];

      const childFilters: Record<string, any> = { ...globalFilters };
      
      // Pass relevant identifiers from the parent row to the child API
      if (row.branchId) childFilters.branchId = row.branchId;
      if (row.id) childFilters.id = row.id;

      const res = (await reportsApi.getReportData({
        dashboardMasterId: master.child,
        filters: childFilters,
        type: "generate",
        page: 0,
        size: 10, // Fetch top 10 children, adjust as needed
      })) as ReportDataResponse;

      return res.result || res.items || [];
    },
    [master.child, globalFilters]
  );

  let renderType = master.dashboardMasterType?.toLowerCase() || "table";
  const innerChartType = master.json?.chart?.type?.toLowerCase();

  if (renderType === "chart" || renderType === "graph") {
    if (innerChartType === "pie" || innerChartType === "donut") renderType = "pie";
    else if (innerChartType === "line") renderType = "line";
    else renderType = "bar";
  }

  const displayTitle = title || master.dashboardMasterName;

  if (loading && data.length === 0) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
        <CircularProgress size={28} />
      </Box>
    );
  }

  if (error) return <Alert severity="error">{error}</Alert>;

  const timeRangeDropdown = (
    <Select
      size="small"
      value={timeRange}
      onChange={(e) => setTimeRange(e.target.value)}
      sx={{ height: 30, fontSize: "0.8rem", bgcolor: "#f8fafc" }}
    >
      <MenuItem value="3m">Last 3 Months</MenuItem>
      <MenuItem value="6m">Last 6 Months</MenuItem>
      <MenuItem value="1y">Last 1 Year</MenuItem>
    </Select>
  );

  switch (renderType) {
    case "grid":
      return <StatGrid data={data} chartConfig={master} />;

    case "pie":
    case "donut":
      return (
        <CardWrapper title={displayTitle} config={master.config}>
          <PieChartView data={data} chartConfig={master.json?.chart} />
        </CardWrapper>
      );

    case "bar":
    case "line":
      return (
        <CardWrapper title={displayTitle} config={master.config} headerRight={timeRangeDropdown}>
          <BarChartView data={data} chartConfig={master.json?.chart} />
        </CardWrapper>
      );

    case "profile":
    case "profilegrid":
      return (
        <CardWrapper title={displayTitle} actionText={actionText} onActionClick={onActionClick} config={master.config}>
          <ProfileListView data={data} columnsConfig={master.json?.columns} />
        </CardWrapper>
      );

    case "table":
    default:
      return (
        <CardWrapper title={displayTitle} actionText={actionText} onActionClick={onActionClick} noPadding config={master.config}>
          <DynamicTable
            data={data}
            columnsConfig={master.json?.columns}
            total={total}
            page={page}
            pageSize={pageSize}
            onPageChange={(newPage, newSize) => { setPage(newPage); setPageSize(newSize); }}
            showActions={false}
            hidePagination={true} // ✅ Hides the pagination on the dashboard
            childColumnsConfig={childMaster?.json?.columns}
            loadChildData={master.child ? loadChildData : undefined}
          />
        </CardWrapper>
      );
  }
};

export default DynamicDashboardWidget;
// pages/DashboardPage.tsx
import { useEffect, useState, useMemo } from "react";
import { Box, Typography, Select, MenuItem, CircularProgress } from "@mui/material";
import DynamicDashboardWidget from "./Components/DynamicDashboard";
import { useNavigate } from "react-router-dom";
import { reportsApi } from "@/api/report";
import type { DashboardMaster } from "@/types/reports";

export default function DashboardPage() {
  const navigate = useNavigate();
  const [masters, setMasters] = useState<DashboardMaster[]>([]);
  const [loading, setLoading] = useState(true);
  const [branchFilter, setBranchFilter] = useState("All");

  const globalFilters = useMemo(() => {
    return branchFilter !== "All" ? { branchId: branchFilter } : {};
  }, [branchFilter]);

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        setLoading(true);
        const areas = await reportsApi.getReportAreas();
        const dashArea =
          areas.find(
            (a) =>
              a.dashboardAreaName?.toLowerCase().includes("dashboard") ||
              a.dashboardAreaCode?.toLowerCase().includes("dashboard")
          ) || areas[0];

        if (dashArea) {
          const mastersRes = await reportsApi.getReportMaster(dashArea.dashboardAreaId);
          setMasters(mastersRes || []);
        }
      } catch (err) {
        console.error("Failed to fetch dashboard configuration", err);
      } finally {
        setLoading(false);
      }
    };
    loadDashboardData();
  }, []);

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "80vh" }}>
        <CircularProgress />
      </Box>
    );
  }

  const getChartType = (m: DashboardMaster) => {
    const outer = m.dashboardMasterType?.toLowerCase();
    if (outer === "chart" || outer === "graph") return m.json?.chart?.type?.toLowerCase() || "bar";
    return outer;
  };

  // ─── Position helper ───────────────────────────────────────
  const getPosition = (m: DashboardMaster): "left" | "middle" | "right" | "full" => {
    const pos = (m.config?.position || "").toLowerCase();

    if (pos.includes("right")) return "right";
    if (pos.includes("center")) return "full";
    if (pos.includes("middle") || pos.includes("middel") || pos.includes("mid")) {
      return "middle";
    }
    return "left";
  };

  const gridMaster = masters.find((m) => m.dashboardMasterType?.toLowerCase() === "grid");
  const pieMaster = masters.find((m) => ["pie", "donut"].includes(getChartType(m) as string));
  const barMasters = masters.filter((m) => ["bar", "line"].includes(getChartType(m) as string));
  
  // ✅ Add "profile" and "profilegrid" to the list-based masters
  const listMasters = masters.filter((m) => 
    ["table", "profile", "profilegrid"].includes(m.dashboardMasterType?.toLowerCase() || "")
  );

  // Group charts
  const leftCharts: DashboardMaster[] = [];
  const middleCharts: DashboardMaster[] = [];
  const rightCharts: DashboardMaster[] = [];
  const fullCharts: DashboardMaster[] = [];

  [...barMasters, ...(pieMaster ? [pieMaster] : [])].forEach((m) => {
    const pos = getPosition(m);
    if (pos === "full") fullCharts.push(m);
    else if (pos === "right") rightCharts.push(m);
    else if (pos === "middle") middleCharts.push(m);
    else leftCharts.push(m);
  });

  // Group lists (Tables & Profiles)
  const leftLists: DashboardMaster[] = [];
  const middleLists: DashboardMaster[] = [];
  const rightLists: DashboardMaster[] = [];
  const fullLists: DashboardMaster[] = [];

  listMasters.forEach((m) => {
    const pos = getPosition(m);
    if (pos === "full") fullLists.push(m);
    else if (pos === "right") rightLists.push(m);
    else if (pos === "middle") middleLists.push(m);
    else leftLists.push(m);
  });

  // Wrapper that respects width/height from config
  const getWrapperSx = (master: DashboardMaster, isFullWidth = false) => {
    const hasWidth = !!master.config?.width;

    if (isFullWidth) {
      return {
        display: "flex",
        flexDirection: "column",
        width: "100%",
        minWidth: "100%",
      };
    }

    return {
      display: "flex",
      flexDirection: "column",
      minWidth: "280px",
      flex: hasWidth ? "none" : 1,
      width: hasWidth ? master.config.width : "100%",
      maxWidth: hasWidth ? master.config.width : "100%",
    };
  };

  // Reusable column renderer
  const renderColumn = (items: DashboardMaster[], keyPrefix: string) => (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        gap: 2.5,
        flex: 1,
        minWidth: 0,
      }}
    >
      {items.map((master, idx) => (
        <Box key={`${keyPrefix}-${master.child}`} sx={getWrapperSx(master)}>
          <DynamicDashboardWidget
            master={master}
            globalFilters={globalFilters}
            defaultTimeRange={keyPrefix.includes("chart") && idx === 0 ? "6m" : "3m"}
            actionText={keyPrefix.includes("list") ? "View All →" : undefined}
            onActionClick={
              keyPrefix.includes("list")
                ? () => navigate(`/reports-details/${master.child}`)
                : undefined
            }
          />
        </Box>
      ))}
    </Box>
  );

  // Full-width renderer
  const renderFullWidth = (items: DashboardMaster[], keyPrefix: string) => (
    <>
      {items.map((master, idx) => (
        <Box
          key={`${keyPrefix}-full-${master?.child}`}
          sx={{ ...getWrapperSx(master, true), mb: 2.5 }}
        >
          <DynamicDashboardWidget
            master={master}
            globalFilters={globalFilters}
            defaultTimeRange={keyPrefix.includes("chart") && idx === 0 ? "6m" : "3m"}
            actionText={keyPrefix.includes("list") ? "View All →" : undefined}
            onActionClick={
              keyPrefix.includes("list")
                ? () => navigate(`/reports-details/${master?.child}`)
                : undefined
            }
          />
        </Box>
      ))}
    </>
  );

  return (
    <Box sx={{ p: { xs: 2, md: 3 }, bgcolor: "#f8fafc", minHeight: "100vh" }}>
      {/* 1. BANNER */}
      <Box
        sx={{
          height: { xs: 160, md: 200 },
          borderRadius: 3,
          backgroundImage:
            "url('https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=80&w=2070&auto=format&fit=crop')",
          backgroundSize: "cover",
          backgroundPosition: "center",
          mb: 3,
          position: "relative",
          overflow: "hidden",
          display: "flex",
          alignItems: "center",
        }}
      >
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(90deg, rgba(255,255,255,0.92) 0%, rgba(255,255,255,0.75) 45%, rgba(255,255,255,0.4) 100%)",
          }}
        />
        <Box sx={{ position: "relative", zIndex: 1, px: { xs: 3, md: 5 } }}>
          <Typography
            variant="h5"
            sx={{ fontWeight: 700, color: "#0f172a", fontSize: { xs: "1.4rem", md: "1.75rem" } }}
          >
            Here's a quick overview of your school operations today.
          </Typography>
        </Box>
      </Box>

      {/* 2. HEADER + GLOBAL FILTER */}
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
        <Typography variant="h5" sx={{ fontWeight: 700, color: "#0f172a", fontSize: "1.4rem" }}>
          Dashboard
        </Typography>
        <Select
          size="small"
          value={branchFilter}
          onChange={(e) => setBranchFilter(e.target.value)}
          sx={{
            bgcolor: "white",
            minWidth: 150,
            borderRadius: 2,
            "& .MuiOutlinedInput-notchedOutline": { borderColor: "#e2e8f0" },
          }}
        >
          <MenuItem value="All">Branch: All</MenuItem>
          <MenuItem value="Main">Main Branch</MenuItem>
          <MenuItem value="South">South Branch</MenuItem>
        </Select>
      </Box>

      {/* 3. STAT CARDS (grid) */}
      {gridMaster && (
        <Box sx={{ mb: 3 }}>
          <DynamicDashboardWidget master={gridMaster} globalFilters={globalFilters} />
        </Box>
      )}

      {/* 4. FULL-WIDTH CHARTS */}
      {fullCharts.length > 0 && renderFullWidth(fullCharts, "chart")}

      {/* 5. CHARTS ROW – Left / Middle / Right */}
      {(leftCharts.length > 0 || middleCharts.length > 0 || rightCharts.length > 0) && (
        <Box
          sx={{
            display: "flex",
            gap: 2.5,
            mb: 3,
            alignItems: "stretch",
            flexWrap: { xs: "wrap", lg: "nowrap" },
          }}
        >
          {renderColumn(leftCharts, "chart-left")}
          {renderColumn(middleCharts, "chart-middle")}
          {renderColumn(rightCharts, "chart-right")}
        </Box>
      )}

      {/* 6. FULL-WIDTH LISTS (Tables & Profiles) */}
      {fullLists.length > 0 && renderFullWidth(fullLists, "list")}

      {/* 7. LISTS ROW – Left / Middle / Right (Tables & Profiles) */}
      {(leftLists.length > 0 || middleLists.length > 0 || rightLists.length > 0) && (
        <Box
          sx={{
            display: "flex",
            gap: 2.5,
            alignItems: "stretch",
            flexWrap: { xs: "wrap", lg: "nowrap" },
          }}
        >
          {renderColumn(leftLists, "list-left")}
          {renderColumn(middleLists, "list-middle")}
          {renderColumn(rightLists, "list-right")}
        </Box>
      )}
    </Box>
  );
}
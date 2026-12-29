// pages/Reports.tsx
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Card,
  CardActionArea,
  CardContent,
  CircularProgress,
  Typography,
} from "@mui/material";
import { toast } from "react-toastify";
import { reportsApi } from "@/api/report";
import type { DashboardMaster } from "@/types/reports";

const ReportsPage = () => {
  const [loading, setLoading] = useState(true);
  const [masters, setMasters] = useState<DashboardMaster[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const areas = await reportsApi.getReportAreas();

        const reportsArea =
          areas.find(
            (a) =>
              a.dashboardAreaCode?.toUpperCase() === "REPORTS" ||
              a.dashboardAreaName?.toLowerCase().includes("report")
          ) || areas[0];

        if (!reportsArea) {
          toast.warning("No Reports area found");
          return;
        }

        if (reportsArea.subNavMenu?.length) {
          setMasters(
            reportsArea.subNavMenu.filter(
              (m) => m.isActiveFlg !== 0 && m.isHiddenFlg !== 1
            )
          );
        } else {
          const list = await reportsApi.getReportMaster(
            reportsArea.dashboardAreaId
          );
          setMasters(
            list.filter((m) => m.isActiveFlg !== 0 && m.isHiddenFlg !== 1)
          );
        }
      } catch (err: any) {
        toast.error(err?.message || "Failed to load reports");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 12 }}>
        <CircularProgress size={48} />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h5" sx={{ fontWeight: 600, mb: 0.5 }}>
        Reports
      </Typography>
      <Typography variant="body2" color="text.secondary">
        Home &gt; Reports
      </Typography>

      {/* Hero banner */}
      <Box
        sx={{
          background: "linear-gradient(90deg, #e0f2fe 0%, #f0f9ff 100%)",
          borderRadius: 2,
          px: { xs: 3, md: 5 },
          py: 4,
          my: 3,
        }}
      >
        <Typography
          variant="h4"
          sx={{ m: 0, mb: 1, color: "#0f172a", fontWeight: 700 }}
        >
          Turn your data into Insights.
        </Typography>
        <Typography variant="body1" sx={{ fontSize: 16 }}>
          Generate, view, and download reports to monitor transactions,
          student fees and administrator activity.
        </Typography>
      </Box>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
          gap: 3,
          "@media (min-width: 900px)": { gridTemplateColumns: "repeat(2, 1fr)" },
          "@media (min-width: 1200px)": {
            gridTemplateColumns: "repeat(3, 1fr)",
          },
        }}
      >
        {masters.map((master) => (
          <Card
            key={master.dashboardMasterId}
            sx={{
              height: "100%",
              borderRadius: 2,
              border: "1px solid #e2e8f0",
              boxShadow: "none",
              transition: "all 0.2s ease",
              "&:hover": {
                boxShadow: "0 10px 25px -5px rgb(0 0 0 / 0.08)",
              },
            }}
          >
            <CardActionArea
              sx={{ height: "100%" }}
              onClick={() =>
                navigate(`/reports/${master.dashboardMasterId}`, {
                  state: { master },
                })
              }
            >
              <CardContent
                sx={{ p: 2.5, display: "flex", gap: 2, alignItems: "flex-start" }}
              >
                <Box
                  sx={{
                    width: 48,
                    height: 48,
                    borderRadius: 2,
                    bgcolor: "#dbeafe",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 22,
                    flexShrink: 0,
                  }}
                >
                  📊
                </Box>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography
                    variant="subtitle1"
                    sx={{ fontWeight: 700, mb: 0.5 }}
                  >
                    {master.dashboardMasterName}
                  </Typography>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ fontSize: 13 }}
                  >
                    {master.json?.description ||
                      master.json?.config?.description ||
                      `View detailed ${master.dashboardMasterName.toLowerCase()}`}
                  </Typography>
                </Box>
              </CardContent>
            </CardActionArea>
          </Card>
        ))}
      </Box>
    </Box>
  );
};

export default ReportsPage;
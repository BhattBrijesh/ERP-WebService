
import { useEffect, useState } from "react";
import { useNavigate, useParams,useLocation } from "react-router-dom";
import {
  Box,
  Card,
  CardActionArea,
  CardContent,
  CircularProgress,
  Typography,
} from "@mui/material";
import { reportsApi } from "@/api/report";
import type { DashboardMaster } from "@/types/reports";
import arrowIcon from "@/assets/arrow-right.svg";

const ReportMaster = () => {
  const { id } = useParams<{ id: string }>();
  const [loading, setLoading] = useState(true);
  const [masters, setMasters] = useState<DashboardMaster[]>([]);
  const navigate = useNavigate();
// const location = useLocation() 
  useEffect(() => {
    const loadMasters = async () => {
      if (!id) {
        console.error("No ID found in URL params!");
        setLoading(false);
        return;
      }
      try {

        
        setLoading(true);
        const res = await reportsApi.getReportMaster(id);
        
        if (Array.isArray(res)) {
          setMasters(res);
        } else if (res && typeof res === 'object') {
          // If the API returns a single object instead of an array, wrap it
          setMasters([res as unknown as DashboardMaster]);
        } else {
          setMasters([]);
        }
      } catch (err: any) {
        console.error("Failed to load masters:", err);
      } finally {
        setLoading(false);
      }
    };
    loadMasters();
  }, [id]);

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 12 }}>
        <CircularProgress size={48} />
      </Box>
    );
  }

  // Handle empty state
  if (masters.length === 0) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography variant="h5" sx={{ fontWeight: 600 }} gutterBottom>
          Reports
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mt: 4, textAlign: "center" }}>
          No masters found for this area.
        </Typography>
      </Box>
    );
  }

  const getIconBg = (index: number) => {
    const colors = ["#e0f2fe", "#dcfce7", "#fef3c7", "#f3e8ff"];
    return colors[index % colors.length];
  };

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h5" sx={{ fontWeight: 600 }} gutterBottom>
          Reports
        </Typography>
        <Typography variant="body2" color="text.secondary">
          <Box component="span" sx={{ cursor: "pointer" }} onClick={() => navigate("/dashboard")}>Home</Box>
          {" > "}
          <Box component="span" sx={{ cursor: "pointer" }} onClick={() => navigate("/report-areas")}>Areas</Box>
          {" > "}
          <Box component="span" color="text.primary">Masters</Box>
        </Typography>
      </Box>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
          gap: 3,
          "@media (min-width: 1100px)": { gridTemplateColumns: "repeat(3, 1fr)" },
        }}
      >
        {masters.map((master, index) => (
          <Card
            key={master.dashboardMasterId || index}
            sx={{
              width: "100%",
              height: 130,
              borderRadius: 2,
              border: "1px solid #e2e8f0",
              boxShadow: "none",
              transition: "all 0.2s ease",
              "&:hover": { boxShadow: "0 10px 25px -5px rgb(0 0 0 / 0.08)" },
            }}
          >
            <CardActionArea
              sx={{ height: "100%", width: "100%" }}
              onClick={() =>
                navigate(`/reports-details/${master.dashboardMasterId}`, {
                  state: { areaId:id  },
                })
              }
            >
              <CardContent sx={{ p: 2.5, display: "flex", alignItems: "center", gap: 2, height: "100%" }}>
                <Box sx={{ width: 52, height: 52, borderRadius: 2, bgcolor: getIconBg(index), display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Box component="img" src={arrowIcon} alt="" sx={{ width: 20, height: 20, filter: "brightness(0) saturate(100%)" }} />
                </Box>
                <Box sx={{ flex: 1, minWidth: 0, pr: 1 }}>
                  <Typography variant="subtitle1" sx={{ mb: 0.5, fontWeight: 700, fontSize: "1rem", color: "#0f172a" }}>
                    {master.dashboardMasterName || "Unnamed Report"}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden", lineHeight: 1.4, fontSize: "0.85rem" }}>
                    {master.dashboardMasterCode ? `View detailed ${master.dashboardMasterCode} reports` : `View detailed reports`}
                  </Typography>
                </Box>
                <Box sx={{ width: 28, height: 28, borderRadius: 1, border: "1px solid #e2e8f0", display: "flex", alignItems: "center", justifyContent: "center", bgcolor: "#f8fafc" }}>
                  <Box component="img" src={arrowIcon} alt="" sx={{ width: 14, height: 14, filter: "brightness(0) saturate(100%) invert(40%) sepia(80%) saturate(2000%) hue-rotate(200deg)" }} />
                </Box>
              </CardContent>
            </CardActionArea>
          </Card>
        ))}
      </Box>
    </Box>
  );
};

export default ReportMaster;
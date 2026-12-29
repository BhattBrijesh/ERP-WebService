// pages/Report.tsx
import { useEffect, useState } from "react";
import { useNavigate,useLocation } from "react-router-dom";
import {
  Box,
  Card,
  CardActionArea,
  CardContent,
  CircularProgress,
  Typography,
} from "@mui/material";
import { reportsApi } from "@/api/report";
import type { DashboardArea } from "@/types/reports";
import arrowIcon from "@/assets/arrow-right.svg";
import bannerGraphic from "@/assets/zenveroReportBanner.svg"



const ReportsPage = () => {
  const [loading, setLoading] = useState(true);
  const [areas, setAreas] = useState<DashboardArea[]>([]);
  const navigate = useNavigate();
  const location = useLocation()

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const res = await reportsApi.getReportAreas();
        setAreas(res);
      } catch (err: any) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [location?.pathname]);

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 12 }}>
        <CircularProgress size={48} />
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
          <Box
            component="span"
            sx={{ cursor: "pointer", "&:hover": { textDecoration: "underline" } }}
            onClick={() => navigate("/dashboard")}
          >
            Home
          </Box>
          {" > "}
          <Box component="span" color="text.primary">Reports</Box>
        </Typography>
      </Box>

      <Box
        sx={{
          background: "linear-gradient(90deg, #e0f2fe 0%, #dbeafe 100%)",
          borderRadius: 3,
          p: { xs: 3, md: 5 },
          mb: 4,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          minHeight: 160,
          position: "relative",
          overflow: "hidden",
          width: "100%",
          
          // Image configuration
          backgroundImage: `url(${bannerGraphic})`,
          backgroundRepeat: "no-repeat",
          backgroundSize: "cover", // Shows the whole graphic without cutting it off

        }}
      >
        <Box sx={{ zIndex: 1, maxWidth: { xs: "100%", md: "60%" } }}>
          <Typography variant="h4" sx={{ color: "#1e3a8a", mb: 1,fontWeight: 700 }}>
            Turn your data into Insights.
          </Typography>
          <Typography variant="body1" sx={{ color: "#475569",textWrap: "wrap",width: "60%" }}>
            Generate, view, and download reports to monitor transactions,
            student fees and administrator activity.
          </Typography>
        </Box>
      </Box>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
          gap: 3,
          "@media (min-width: 1100px)": { gridTemplateColumns: "repeat(3, 1fr)" },
        }}
      >
        {areas
          .map((area, index) => (
            <Card
              key={area.dashboardAreaId}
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
                  navigate(`/report-master/${area.dashboardAreaId}`, {
                    state: { id: area.dashboardAreaId },
                  })
                }
              >
                <CardContent sx={{ p: 2.5, display: "flex", alignItems: "center", gap: 2, height: "100%" }}>
                  <Box sx={{ width: 52, height: 52, borderRadius: 2, bgcolor: getIconBg(index), display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <Box component="img" src={arrowIcon} alt="" sx={{ width: 20, height: 20, filter: "brightness(0) saturate(100%)" }} />
                  </Box>
                  <Box sx={{ flex: 1, minWidth: 0, pr: 1 }}>
                    <Typography variant="subtitle1" sx={{ mb: 0.5, fontWeight: 700, fontSize: "1rem", color: "#0f172a" }}>
                      {area.dashboardAreaName}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden", lineHeight: 1.4, fontSize: "0.85rem" }}>
                      {area.description || `View detailed ${area.dashboardAreaName.toLowerCase()} reports`}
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

export default ReportsPage;
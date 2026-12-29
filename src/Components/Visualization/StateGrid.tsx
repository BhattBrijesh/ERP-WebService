// components/ReportVisualization/StatGrid.tsx
import { Box, Card, CardContent, Typography, Grid } from "@mui/material";
import { useNavigate } from "react-router-dom";
import AccountTreeIcon from "@mui/icons-material/AccountTree";
import PeopleIcon from "@mui/icons-material/People";
import PersonIcon from "@mui/icons-material/Person";
import MonetizationOnIcon from "@mui/icons-material/MonetizationOn";
import ReceiptIcon from "@mui/icons-material/Receipt";
import ArrowUpwardIcon from "@mui/icons-material/ArrowUpward";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";

interface StatGridProps {
  data: any[];
  chartConfig?: any;
}

export default function StatGrid({ data, chartConfig }: StatGridProps) {
  // ✅ 1. Call the hook at the very top, unconditionally
  const navigate = useNavigate();

  // ✅ 2. Then do the early return for empty data
  if (!data || data.length === 0) return null;

  // API returns an array with a single object containing all stats
  const stats = data[0];
  console.log("Stats data:", stats);
  console.log("Chart config :", chartConfig);

  const cards = [
    {
      title: "Total Branches",
      value: stats.totalBranches ?? 0,
      change: stats.branchesChangePct,
      icon: <AccountTreeIcon sx={{ fontSize: 22 }} />,
      bgColor: "#e0f2fe",
      iconColor: "#0284c7",
    },
    {
      title: "Total Students",
      value: stats.totalStudents ?? 0,
      change: stats.studentsChangePct,
      icon: <PeopleIcon sx={{ fontSize: 22 }} />,
      bgColor: "#dcfce7",
      iconColor: "#16a34a",
    },
    {
      title: "Total Staff",
      value: stats.totalStaff ?? 0,
      change: stats.staffChangePct,
      icon: <PersonIcon sx={{ fontSize: 22 }} />,
      bgColor: "#f3e8ff",
      iconColor: "#9333ea",
    },
    {
      title: "Fee Collected",
      value: stats.feeCollectedLabel || stats.feeCollected || "₹ 0",
      change: stats.feeChangePct,
      icon: <MonetizationOnIcon sx={{ fontSize: 22 }} />,
      bgColor: "#fef3c7",
      iconColor: "#d97706",
    },
    {
      title: "Outstanding Fees",
      value: stats.outstandingFeesLabel || stats.outstandingFees || "₹ 0",
      change: stats.outstandingChangePct,
      icon: <ReceiptIcon sx={{ fontSize: 22 }} />,
      bgColor: "#fee2e2",
      iconColor: "#dc2626",
    },
  ];

  return (
    <Box sx={{ width: "100%" }}>
      <Grid
        container
        spacing={2}
        sx={{
          flexWrap: { xs: "wrap", lg: "nowrap" },
          overflowX: { xs: "visible", lg: "auto" },
        }}
      >
        {cards.map((card, index) => {
          const changeValue = Number(card.change);
          const isPositive = changeValue > 0;
          const isNegative = changeValue < 0;

          return (
            <Grid
              key={index}
              size={{ xs: 12, sm: 6, md: 4, lg: "grow" }}
              sx={{ minWidth: { lg: 200 } }}
            >
              <Card
                elevation={0}
                sx={{
                  borderRadius: 1,
                  border: "1px solid #e2e8f0",
                  boxShadow: "0 1px 2px 0 rgb(0 0 0 / 0.05)",
                  height: "100%",
                  transition: "box-shadow 0.2s ease",
                  "&:hover": {
                    boxShadow: "0 4px 12px -2px rgb(0 0 0 / 0.08)",
                  },
                }}
              >
                <CardContent
                  sx={{
                    p: 2.25,
                    display: "flex",
                    alignItems: "flex-start",
                    gap: 1.75,
                    height: "100%",
                    "&:last-child": { pb: 2.25 },
                  }}
                >
                  {/* Icon */}
                  <Box
                    sx={{
                      width: 44,
                      height: 44,
                      borderRadius: 2,
                      bgcolor: card.bgColor,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: card.iconColor,
                      flexShrink: 0,
                    }}
                  >
                    {card.icon}
                  </Box>

                  {/* Content */}
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography
                      variant="body2"
                      sx={{
                        color: "#64748b",
                        fontWeight: 500,
                        fontSize: "0.8rem",
                        mb: 0.4,
                        lineHeight: 1.2,
                      }}
                    >
                      {card.title}
                    </Typography>

                    <Typography
                      variant="h6"
                      sx={{
                        fontWeight: 700,
                        color: "#0f172a",
                        fontSize: "1.35rem",
                        lineHeight: 1.2,
                        mb: 0.6,
                      }}
                    >
                      {typeof card.value === "number"
                        ? card.value.toLocaleString()
                        : card.value}
                    </Typography>

                    {/* Trend */}
                    {card.change !== null && card.change !== undefined && (
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          gap: 0.4,
                        }}
                      >
                        {isPositive && (
                          <ArrowUpwardIcon
                            sx={{ fontSize: 13, color: "#16a34a" }}
                          />
                        )}
                        {isNegative && (
                          <ArrowDownwardIcon
                            sx={{ fontSize: 13, color: "#dc2626" }}
                          />
                        )}

                        <Typography
                          component="span"
                          sx={{
                            fontSize: "0.75rem",
                            fontWeight: 600,
                            color: isPositive
                              ? "#16a34a"
                              : isNegative
                              ? "#dc2626"
                              : "#64748b",
                          }}
                        >
                          {Math.abs(changeValue)}%
                        </Typography>

                        <Typography
                          component="span"
                          sx={{
                            fontSize: "0.75rem",
                            color: "#94a3b8",
                            ml: 0.25,
                          }}
                        >
                          vs last year
                        </Typography>
                      </Box>
                    )}
                  </Box>

                  {/* Chevron */}
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      height: 44,
                      color: "#cbd5e1",
                      cursor: chartConfig?.child ? "pointer" : "default", // Added cursor pointer for better UX
                    }}
                    onClick={() => {
                      if (chartConfig?.child) {
                        navigate(`/reports-details/${chartConfig.child}`);
                      }
                    }}
                  >
                    <ChevronRightIcon sx={{ fontSize: 20 }} />
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          );
        })}
      </Grid>
    </Box>
  );
}
// components/ReportHistory.tsx
import React from "react";
import {
  Box,
  Button,
  Card,
  CardContent,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Paper,
  Typography,
  IconButton,
  Tooltip,
} from "@mui/material";
import VisibilityIcon from "@mui/icons-material/Visibility";
import csvIcon from "@/assets/csv_icon.svg";
import excelIcon from "@/assets/excel_icon.svg";
import pdfIcon from "@/assets/pdf_icon.svg";
import type { RecentDownloadResponse } from "@/types/reports";

interface Props {
  recentDownloads: RecentDownloadResponse["items"];
  loading: boolean;
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (newPage: number) => void;
  onPageSizeChange: (newSize: number) => void;
  onViewRecent: (savedFilters: Record<string, any>) => void;
}

const ReportHistory: React.FC<Props> = ({
  recentDownloads,
  loading,
  page,
  pageSize,
  total,
  onPageChange,
  onPageSizeChange,
  onViewRecent,
}) => {
  
  const renderFileFormat = (fileType: string) => {
    const type = (fileType || "XLSX").toUpperCase();
    
    let bgColor = "#dcfce7"; // Default light green
    let textColor = "#166534";
    let iconSrc = excelIcon; 
    let label = "Excel";

    if (type === "PDF") {
      bgColor = "#fee2e2"; 
      textColor = "#991b1b";
      iconSrc = pdfIcon;
      label = "PDF";
    } else if (type === "CSV") {
      bgColor = "#e0f2fe"; 
      textColor = "#075985";
      iconSrc = csvIcon;
      label = "CSV";
    } else if (type === "XLSX" || type === "XLS" || type === "EXCEL") {
      bgColor = "#dcfce7"; 
      textColor = "#166534";
      iconSrc = excelIcon; 
      label = "Excel";
    }

    return (
      <Box
        sx={{
          display: "inline-flex",
          alignItems: "center",
          px: 1,
          py: 0.5,
          borderRadius: 1,
          bgcolor: bgColor,
          color: textColor,
          fontSize: "0.75rem",
          fontWeight: 600,
          whiteSpace: "nowrap", // Prevents badge from wrapping
        }}
      >
        <Box 
          component="img" 
          src={iconSrc} 
          alt={label}
          sx={{ width: 16, height: 16, mr: 0.5, objectFit: "contain" }} 
        />
        {label}
      </Box>
    );
  };

  return (
    <Card
      sx={{
        mb: 3,
        borderRadius: 2,
        border: "1px solid #e2e8f0",
        boxShadow: "none",
        overflow: "hidden", // Prevents card from stretching the page
      }}
    >
      <CardContent sx={{ p: 0 }}>
        <Box sx={{ p: 2, borderBottom: "1px solid #e2e8f0" }}>
          <Typography variant="h6" sx={{ fontWeight: 700 }}>
            Recently Downloaded Reports
          </Typography>
        </Box>
        <TableContainer component={Paper} elevation={0} sx={{ width: "100%" }}>
          {/* tableLayout="fixed" forces the table to respect the column widths */}
          <Table sx={{ tableLayout: "fixed", minWidth: 900 }}>
            <TableHead sx={{ bgcolor: "#f8fafc" }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 600, width: "8%" }}>REPORT ID</TableCell>
                <TableCell sx={{ fontWeight: 600, width: "18%" }}>REPORT NAME</TableCell>
                <TableCell sx={{ fontWeight: 600, width: "34%" }}>FILTERS</TableCell>
                <TableCell sx={{ fontWeight: 600, width: "15%" }}>GENERATED ON</TableCell>
                <TableCell sx={{ fontWeight: 600, width: "12%" }}>FILE FORMAT</TableCell>
                <TableCell sx={{ fontWeight: 600, width: "13%" }} align="right">
                  ACTIONS
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                Array.from(new Array(5)).map((_, idx) => (
                  <TableRow key={idx}>
                    <TableCell><Skeleton width={40} /></TableCell>
                    <TableCell><Skeleton width={120} /></TableCell>
                    <TableCell><Skeleton width={200} /></TableCell>
                    <TableCell><Skeleton width={100} /></TableCell>
                    <TableCell><Skeleton width={60} /></TableCell>
                    <TableCell align="right"><Skeleton width={100} sx={{ ml: "auto" }} /></TableCell>
                  </TableRow>
                ))
              ) : recentDownloads.length > 0 ? (
                recentDownloads.map((row) => (
                  <TableRow key={row.reportId}>
                    <TableCell>#{row.reportId}</TableCell>
                    
                    {/* Truncate long file names */}
                    <TableCell sx={{ textOverflow: "ellipsis", overflow: "hidden", whiteSpace: "nowrap" }} title={row.fileName || "Report File"}>
                      {row.fileName || "Report File"}
                    </TableCell>
                    
                    <TableCell>
                      {row.filters && Object.keys(row.filters).length > 0 ? (
                        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
                          {Object.entries(row.filters).map(([key, value]) => {
                            const filterText = `${key}: ${String(value)}`;
                            return (
                              <Tooltip title={filterText} key={key} arrow>
                                <Box
                                  sx={{
                                    px: 0.75,
                                    py: 0.25,
                                    borderRadius: 1,
                                    bgcolor: "#f1f5f9",
                                    fontSize: "0.7rem",
                                    color: "#334155",
                                    fontWeight: 500,
                                    maxWidth: "100%",
                                    whiteSpace: "nowrap",
                                    overflow: "hidden",
                                    textOverflow: "ellipsis",
                                  }}
                                >
                                  {filterText}
                                </Box>
                              </Tooltip>
                            );
                          })}
                        </Box>
                      ) : (
                        <Typography variant="body2" color="text.secondary">
                          —
                        </Typography>
                      )}
                    </TableCell>
                    
                    <TableCell sx={{ whiteSpace: "nowrap" }}>
                      {row.createdOn ? new Date(row.createdOn).toLocaleString() : "N/A"}
                    </TableCell>
                    
                    <TableCell>
                      {renderFileFormat(row?.fileType ?? "XLSX")}
                    </TableCell>
                    
                    <TableCell align="right">
                      <Button
                        size="small"
                        variant="outlined"
                        href={row.fileLink}
                        target="_blank"
                        sx={{ 
                          mr: 1, 
                          textTransform: "none",
                          color: "#f59e0b",        // Orange text to match image
                          borderColor: "#f59e0b",  // Orange border
                          "&:hover": {
                            borderColor: "#d97706",
                            backgroundColor: "#fffbeb",
                          }
                        }}
                      >
                        Download
                      </Button>
                      <IconButton
                        size="small"
                        onClick={() => onViewRecent(row.filters)}
                        sx={{ bgcolor: "#e0f2fe", color: "#0369a1" }}
                      >
                        <VisibilityIcon fontSize="small" />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 6, color: "text.secondary" }}>
                    No recently downloaded reports found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          component="div"
          count={total}
          page={page}
          onPageChange={(_, newPage) => onPageChange(newPage)}
          rowsPerPage={pageSize}
          onRowsPerPageChange={(e) => {
            onPageSizeChange(parseInt(e.target.value, 10));
          }}
          rowsPerPageOptions={[5, 10, 20, 50]}
        />
      </CardContent>
    </Card>
  );
};

export default ReportHistory;
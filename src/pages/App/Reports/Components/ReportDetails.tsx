// pages/ReportDetail.tsx
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Box,
  Button,
  Card,
  CardContent,
  Skeleton,
  Stack,
  Typography,
  IconButton,
  Menu,
  MenuItem,
  Dialog,
  DialogContent,
  DialogActions,
  LinearProgress,
  CircularProgress,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import DownloadIcon from "@mui/icons-material/Download";
import DescriptionIcon from "@mui/icons-material/Description";
import GridOnIcon from "@mui/icons-material/GridOn";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";

import DynamicFilters from "@/Components/DynamicFilter/DynamicFilter";
import ReportVisualization from "./ReportVisualization";
import RecentDownloadsTable from "./ReportHistory";
import { reportsApi } from "@/api/report";
import type {
  ReportDataResponse,
  DashboardMaster,
  RecentDownloadResponse,
} from "@/types/reports";
import csvIcon from "@/assets/csv_icon.svg";
import excelIcon from "@/assets/excel_icon.svg";
import pdfIcon from "@/assets/pdf_icon.svg";
import { toast } from "react-toastify";

// ---------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------
const readInstitutionId = (): string | number | undefined => {
  const raw = localStorage.getItem("userInstitutionId");
  if (raw === null || raw === "") return undefined;
  const asNum = Number(raw);
  return Number.isNaN(asNum) ? raw : asNum;
};

const cleanFilters = (values: Record<string, any>): Record<string, any> => {
  const out: Record<string, any> = {};
  for (const [key, v] of Object.entries(values)) {
    if (v === null || v === undefined) continue;
    if (typeof v === "string" && v.trim() === "") continue;
    if (Array.isArray(v) && v.length === 0) continue;
    out[key] = v;
  }
  return out;
};

const readChildMasterId = (m: DashboardMaster | null): number | null => {
  const child = (m as any)?.child;
  if (child == null) return null;
  if (typeof child === "number") return child;
  if (typeof child === "string" && /^\d+$/.test(child)) return Number(child);
  if (typeof child === "object" && child.dashboardMasterId != null) {
    return Number(child.dashboardMasterId);
  }
  return null;
};

// ---------------------------------------------------------------
// Main Component
// ---------------------------------------------------------------
const ReportDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [master, setMaster] = useState<DashboardMaster | null>(null);
  const [childMaster, setChildMaster] = useState<DashboardMaster | null>(null);
  const [reportData, setReportData] = useState<ReportDataResponse | null>(null);

  // Recent Downloads
  const [recentDownloads, setRecentDownloads] = useState<
    RecentDownloadResponse["items"]
  >([]);
  const [downloadPage, setDownloadPage] = useState(0);
  const [downloadPageSize, setDownloadPageSize] = useState(10);
  const [downloadTotal, setDownloadTotal] = useState(0);
  const [downloadsLoading, setDownloadsLoading] = useState(false);

  const [filters, setFilters] = useState<Record<string, any>>({});
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);

  // Download states
  const [downloading, setDownloading] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [downloadingFormat, setDownloadingFormat] = useState("");
  const [downloadedFormat, setDownloadedFormat] = useState("");
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [successDialogOpen, setSuccessDialogOpen] = useState(false);

  const institutionId = useMemo(() => readInstitutionId(), []);

  // ---------------------- Data Fetching ----------------------
  const fetchData = useCallback(
    async (currentFilters: Record<string, any>, p = 0, s = 10) => {
      if (!id) return;
      setLoading(true);
      try {
        const res = await reportsApi.getReportData({
          dashboardMasterId: Number(id),
          filters: currentFilters,
          size: s,
          page: p,
          type: "generate",
        });
        setReportData(res as ReportDataResponse);
      } catch (err: any) {
        console.error(err);
        toast.error(
          err?.response?.data?.message || err.message || "Failed to load report"
        );
      } finally {
        setLoading(false);
      }
    },
    [id]
  );

  useEffect(() => {
    const initPage = async () => {
      if (!id) return;
      try {
        setPageLoading(true);
        const res = await reportsApi.getReportMasterById(id);

        if (!res || (Array.isArray(res) && res.length === 0)) {
          toast.error("No master found for the given ID");
          setMaster(null);
          return;
        }

        const masterData = Array.isArray(res) ? res[0] : res;
        setMaster(masterData);

        const type = masterData.dashboardMasterType?.toLowerCase() || "table";
        if (type !== "table") {
          await fetchData({}, 0, 10);
        }
      } catch (err) {
        console.error("Failed to load master:", err);
        toast.error("Failed to load report master config");
      } finally {
        setPageLoading(false);
      }
    };
    initPage();
  }, [id, fetchData]);

  // Child master
  const childMasterId = readChildMasterId(master);

  useEffect(() => {
    if (!childMasterId) {
      setChildMaster(null);
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const res = await reportsApi.getReportMasterById(String(childMasterId));
        if (cancelled) return;
        const m = Array.isArray(res) ? res[0] : res;
        setChildMaster(m ?? null);
      } catch (err) {
        console.warn("Failed to load child master:", err);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [childMasterId]);

  // Recent downloads
  const fetchRecentDownloads = useCallback(async () => {
    if (!id) return;
    setDownloadsLoading(true);
    try {
      const res = await reportsApi.getRecentDownloads(
        id,
        downloadPage,
        downloadPageSize
      );
      setRecentDownloads(res.items);
      setDownloadTotal(res.total);
    } catch (err) {
      console.error("Failed to load recent downloads:", err);
      setRecentDownloads([]);
      setDownloadTotal(0);
    } finally {
      setDownloadsLoading(false);
    }
  }, [id, downloadPage, downloadPageSize]);

  useEffect(() => {
    fetchRecentDownloads();
  }, [fetchRecentDownloads]);

  // ---------------------- Handlers ----------------------
  const handleSearch = (values: Record<string, any>) => {
    const clean = cleanFilters(values);
    setFilters(clean);
    setPage(0);
    fetchData(clean, 0, pageSize);
  };

  const handleReset = () => {
    setFilters({});
    setPage(0);
    setReportData(null);
  };

  const handlePageChange = (newPage: number, newSize: number) => {
    setPage(newPage - 1);
    setPageSize(newSize);
    fetchData(filters, newPage - 1, newSize);
  };

  const handleViewRecent = (savedFilters: Record<string, any>) => {
    const merged =
      institutionId != null
        ? { institutionId, ...savedFilters }
        : savedFilters;
    const clean = cleanFilters(merged);
    setFilters(clean);
    setPage(0);
    fetchData(clean, 0, pageSize);
  };

  const handleDownload = async (fileType: "csv" | "xlsx" | "pdf") => {
    if (!id) return;

    setAnchorEl(null);
    setDownloading(true);
    setDownloadProgress(0);
    setDownloadingFormat(fileType.toUpperCase());

    // Simulated progress
    const progressInterval = setInterval(() => {
      setDownloadProgress((prev) => {
        if (prev >= 90) {
          clearInterval(progressInterval);
          return 90;
        }
        return prev + Math.random() * 15;
      });
    }, 200);

    try {
      const clean = cleanFilters(filters);
      const blobData = await reportsApi.getReportData({
        dashboardMasterId: Number(id),
        filters: clean,
        type: "download",
        fileType,
      });

      clearInterval(progressInterval);
      setDownloadProgress(100);

      const url = window.URL.createObjectURL(new Blob([blobData as Blob]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute(
        "download",
        `${master?.dashboardMasterName || "Report"}_${Date.now()}.${fileType}`
      );
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      fetchRecentDownloads();

      setTimeout(() => {
        setDownloadedFormat(fileType.toUpperCase());
        setSuccessDialogOpen(true);
        setDownloading(false);
        setDownloadProgress(0);
      }, 400);
    } catch (err) {
      clearInterval(progressInterval);
      console.error(err);
      toast.error("Failed to download report");
      setDownloading(false);
      setDownloadProgress(0);
    }
  };

  const loadChildData = useCallback(
    async (row: Record<string, any>): Promise<any[]> => {
      if (!childMasterId) return [];

      const studentId = row.studentId ?? row.student_id ?? row.id;
      if (!studentId) return [];

      const childFilters: Record<string, any> = { studentId };
      const inst = row.institutionId ?? institutionId;
      if (inst != null) childFilters.institutionId = inst;

      const res: any = await reportsApi.getReportData({
        dashboardMasterId: childMasterId,
        filters: cleanFilters(childFilters),
        type: "generate",
        page: 0,
        size: 10,
      });

      if (Array.isArray(res)) return res;
      if (Array.isArray(res?.result)) return res.result;
      if (Array.isArray(res?.items)) return res.items;
      if (Array.isArray(res?.data?.result)) return res.data.result;
      if (Array.isArray(res?.data?.items)) return res.data.items;
      if (Array.isArray(res?.data)) return res.data;
      return [];
    },
    [childMasterId, institutionId]
  );

  // ---------------------- Memoized values ----------------------
  const filtersConfig = useMemo(() => master?.json?.filters ?? [], [master]);
  const columnsConfig = useMemo(() => master?.json?.columns ?? [], [master]);
  const chartConfig = useMemo(() => master?.json?.chart, [master]);
  const displayType = master?.dashboardMasterType?.toLowerCase() || "table";
  const childColumnsConfig = useMemo(
    () => (childMaster?.json as any)?.columns ?? [],
    [childMaster]
  );
  const initialFilterValues = useMemo(
    () => (institutionId != null ? { institutionId, ...filters } : filters),
    [institutionId, filters]
  );

  // ---------------------- Loading / Error states ----------------------
  if (pageLoading) {
    return (
      <Box sx={{ p: 3 }}>
        <Stack direction="row" spacing={2} sx={{ mb: 3 }}>
          <Skeleton variant="rectangular" width={100} height={40} />
          <Box>
            <Skeleton width={220} height={32} />
            <Skeleton width={180} height={20} />
          </Box>
        </Stack>
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Stack direction="row" spacing={2}>
              <Skeleton width={180} height={40} />
              <Skeleton width={180} height={40} />
              <Skeleton width={100} height={40} />
            </Stack>
          </CardContent>
        </Card>
        <Skeleton variant="rectangular" height={400} sx={{ borderRadius: 2 }} />
      </Box>
    );
  }

  if (!master) {
    return (
      <Box sx={{ p: 5, textAlign: "center" }}>
        <Typography variant="h6" color="text.secondary">
          Report Master not found.
        </Typography>
        <Button onClick={() => navigate(-1)} sx={{ mt: 2 }} variant="outlined">
          Go Back
        </Button>
      </Box>
    );
  }

  // ---------------------- Render ----------------------
  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ display: "flex", alignItems: "center", mb: 4, gap: 2 }}>
        <IconButton
          onClick={() => navigate(-1)}
          sx={{
            border: "1px solid #e2e8f0",
            borderRadius: 2,
            bgcolor: "white",
          }}
        >
          <ArrowBackIcon fontSize="small" />
        </IconButton>
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 700, color: "#0f172a" }}>
            {master.dashboardMasterName}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            <Box
              component="span"
              sx={{ cursor: "pointer" }}
              onClick={() => navigate("/dashboard")}
            >
              Home
            </Box>
            {" > "}
            <Box
              component="span"
              sx={{ cursor: "pointer" }}
              onClick={() => navigate("/report-areas")}
            >
              Reports
            </Box>
            {" > "}
            <Box component="span" color="text.primary">
              {master.dashboardMasterName}
            </Box>
          </Typography>
        </Box>
      </Box>

      {/* Filters */}
      {displayType === "table" && (
        <>
          <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
            Filters
          </Typography>
          <Box sx={{ mb: 4 }}>
            <DynamicFilters
              filtersConfig={filtersConfig}
              initialValues={initialFilterValues}
              onSearch={handleSearch}
              onReset={handleReset}
              loading={loading}
            />
          </Box>
        </>
      )}

      {/* Download Section with Progress */}
      {displayType === "table" && reportData && (
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-end",
            mb: 2,
            gap: 1,
          }}
        >
          {/* Progress Indicator */}
          {downloading && (
            <Box sx={{ width: 280 }}>
              <Box sx={{ display: "flex", justifyContent: "space-between", mb: 0.5 }}>
                <Typography variant="caption" sx={{ color: "#0369a1", fontWeight: 500 }}>
                  Preparing {downloadingFormat}...
                </Typography>
                <Typography variant="caption" sx={{ color: "#64748b" }}>
                  {Math.round(downloadProgress)}%
                </Typography>
              </Box>
              <LinearProgress
                variant="determinate"
                value={downloadProgress}
                sx={{
                  height: 6,
                  borderRadius: 3,
                  bgcolor: "#e0f2fe",
                  "& .MuiLinearProgress-bar": {
                    borderRadius: 3,
                    bgcolor: "#0284c7",
                  },
                }}
              />
            </Box>
          )}

          {/* Download Button */}
          <Button
            variant="contained"
            startIcon={
              downloading ? (
                <CircularProgress size={16} color="inherit" />
              ) : (
                <DownloadIcon />
              )
            }
            endIcon={!downloading && <KeyboardArrowDownIcon />}
            disabled={loading || downloading}
            onClick={(e) => setAnchorEl(e.currentTarget)}
            sx={{
              bgcolor: downloading ? "#bae6fd" : "#e0f2fe",
              color: "#0369a1",
              boxShadow: "none",
              "&:hover": { bgcolor: "#bae6fd" },
              textTransform: "none",
              fontWeight: 600,
              minWidth: 180,
            }}
          >
            {downloading
              ? `Downloading ${downloadingFormat}...`
              : "Download Report"}
          </Button>

          {/* Dropdown Menu */}
          <Menu
  anchorEl={anchorEl}
  open={Boolean(anchorEl)}
  onClose={() => setAnchorEl(null)}
  anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
  transformOrigin={{ vertical: "top", horizontal: "right" }}
  slotProps={{
    paper: {
      sx: {
        mt: 1,
        minWidth: 260,
        borderRadius: 2,
        boxShadow: "0px 4px 20px rgba(0,0,0,0.08)",
        border: "1px solid #e2e8f0",
      },
    },
  }}
>
            <Box sx={{ px: 2, py: 1.5, borderBottom: "1px solid #f1f5f9" }}>
              <Typography
                variant="subtitle2"
                sx={{ fontWeight: 700, color: "#0f172a" }}
              >
                Download Report
              </Typography>
            </Box>

            <MenuItem
              onClick={() => handleDownload("csv")}
              disabled={downloading}
              sx={{ py: 1.5, gap: 2 }}
            >
              <Box
              component="img"
                src={csvIcon}
                alt="CSV Icon"
                sx={{
                  width: 36,
                  height: 36,
                  borderRadius: 1.5,
                  bgcolor: "#e0f2fe",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              />
              <Box>
                <Typography sx={{ fontWeight: 600, fontSize: "0.875rem" }}>
                  Download as CSV
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Best for data analysis
                </Typography>
              </Box>
            </MenuItem>

            <MenuItem
              onClick={() => handleDownload("xlsx")}
              disabled={downloading}
              sx={{ py: 1.5, gap: 2 }}
            >
              <Box
              component="img"
                src={excelIcon}
                alt="Excel Icon"
                sx={{
                  width: 36,
                  height: 36,
                  borderRadius: 1.5,
                  bgcolor: "#dcfce7",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}/>
             
              <Box>
                <Typography sx={{ fontWeight: 600, fontSize: "0.875rem" }}>
                  Download as Excel
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  With formatting
                </Typography>
              </Box>
            </MenuItem>

            <MenuItem
              onClick={() => handleDownload("pdf")}
              disabled={downloading}
              sx={{ py: 1.5, gap: 2 }}
            >
              <Box
              component="img"
                src={pdfIcon}
                alt="PDF Icon"
                sx={{
                  width: 36,
                  height: 36,
                  borderRadius: 1.5,
                  bgcolor: "#fee2e2",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              />
              <Box>
                <Typography sx={{ fontWeight: 600, fontSize: "0.875rem" }}>
                  Download as PDF
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Best for sharing
                </Typography>
              </Box>
            </MenuItem>
          </Menu>
        </Box>
      )}

      {/* Loading skeleton */}
      {loading && !reportData && (
        <Skeleton variant="rectangular" height={400} sx={{ borderRadius: 2 }} />
      )}

      {/* Recent Downloads */}
      {!reportData && !loading && (
        <RecentDownloadsTable
          recentDownloads={recentDownloads}
          loading={downloadsLoading}
          page={downloadPage}
          pageSize={downloadPageSize}
          total={downloadTotal}
          onPageChange={setDownloadPage}
          onPageSizeChange={(size) => {
            setDownloadPageSize(size);
            setDownloadPage(0);
          }}
          onViewRecent={handleViewRecent}
        />
      )}

      {/* Report Content */}
      {reportData && (
        <Card
          sx={{
            borderRadius: 2,
            border: "1px solid #e2e8f0",
            boxShadow: "none",
          }}
        >
          <CardContent sx={{ p: 0 }}>
            <Box sx={{ p: displayType === "grid" ? 0 : 2 }}>
              <ReportVisualization
                displayType={displayType}
                data={reportData.result || []}
                columnsConfig={columnsConfig}
                chartConfig={chartConfig}
                loading={loading}
                total={reportData.length || 0}
                page={page + 1}
                pageSize={pageSize}
                onPageChange={handlePageChange}
                childColumnsConfig={childColumnsConfig}
                loadChildData={childMasterId ? loadChildData : undefined}
              />
            </Box>
          </CardContent>
        </Card>
      )}

      {/* Success Dialog */}
      <Dialog
        open={successDialogOpen}
        onClose={() => setSuccessDialogOpen(false)}
        slotProps={{
          paper: {
            sx: {
              borderRadius: 2,
              boxShadow: "0px 10px 30px rgba(0,0,0,0.1)",
              width: "100%",
              maxWidth: 450,
              p: 1,
            },
          },
        }}
      >
        <Box sx={{ pt: 2, px: 3 }}>
          <Typography
            variant="caption"
            sx={{ color: "#3b82f6", fontWeight: 500, fontSize: "0.8rem" }}
          >
            Download
          </Typography>
        </Box>

        <DialogContent
          sx={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            pb: 1,
          }}
        >
          <Box
            sx={{
              width: 100,
              height: 100,
              border: "1px dashed #cbd5e1",
              borderRadius: 2,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              mb: 3,
              bgcolor: "#f8fafc",
            }}
          >
            <CheckCircleIcon sx={{ fontSize: 60, color: "#94a3b8" }} />
          </Box>

          <Typography
            variant="h6"
            sx={{
              fontWeight: 700,
              color: "#0f172a",
              textAlign: "center",
              mb: 2,
              lineHeight: 1.2,
            }}
          >
            Report downloaded
            <br />
            successfully!!
          </Typography>

          <Typography
            variant="body2"
            sx={{ color: "#64748b", textAlign: "center", mb: 1 }}
          >
            Your {master?.dashboardMasterName || "Report"} ({downloadedFormat})
            has been downloaded.
          </Typography>
        </DialogContent>

        <DialogActions sx={{ justifyContent: "center", pb: 4, px: 3 }}>
          <Button
            onClick={() => setSuccessDialogOpen(false)}
            variant="contained"
            sx={{
              bgcolor: "#f59e0b",
              color: "white",
              fontWeight: 600,
              textTransform: "none",
              minWidth: 150,
              py: 1,
              fontSize: "1rem",
              borderRadius: 1.5,
              boxShadow: "none",
              "&:hover": { bgcolor: "#d97706" },
            }}
          >
            OK
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ReportDetailPage;
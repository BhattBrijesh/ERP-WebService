// components/Visualization/DynamicTable.tsx
import React, { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  TablePagination,
  Chip,
  IconButton,
  Box,
  CircularProgress,
  Typography,
  Collapse,
  Alert,
} from "@mui/material";
import VisibilityIcon from "@mui/icons-material/Visibility";
import DownloadIcon from "@mui/icons-material/Download";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";

interface Props {
  data: any[];
  columnsConfig?: { key: string; label: string; type?: string }[];
  loading?: boolean;
  total: number;
  page: number; 
  pageSize: number;
  onPageChange: (page: number, pageSize: number) => void;
  onDownloadRow?: (row: any) => void;
  onViewRow?: (row: any) => void;
  showActions?: boolean;
  hidePagination?: boolean; // ✅ Added this prop
  childColumnsConfig?: { key: string; label: string; type?: string }[];
  loadChildData?: (row: any) => Promise<any[]>;
}

const autoCols = (rows: any) => {
  if (!Array.isArray(rows) || rows.length === 0) return [];
  const firstRow = rows[0];
  if (!firstRow || typeof firstRow !== "object") return [];

  return Object.keys(firstRow)
    .filter((k) => k !== "child")
    .map((k) => ({
      key: k,
      label: k.replace(/([A-Z])/g, " $1").replace(/^./, (s) => s.toUpperCase()),
    }));
};

interface RowProps {
  row: any;
  columns: { key: string; label: string }[];
  showActions: boolean;
  onViewRow?: (row: any) => void;
  onDownloadRow?: (row: any) => void;
  renderCell: (key: string, value: any) => React.ReactNode;
  childColumns?: { key: string; label: string }[];
  loadChildData?: (row: any) => Promise<any[]>;
}

const Row: React.FC<RowProps> = ({
  row,
  columns,
  showActions,
  onViewRow,
  onDownloadRow,
  renderCell,
  childColumns,
  loadChildData,
}) => {
  const [open, setOpen] = useState(false);
  const [childData, setChildData] = useState<any[] | null>(null);
  const [childLoading, setChildLoading] = useState(false);
  const [childError, setChildError] = useState<string | null>(null);

  const embeddedChild =
    row?.child && Array.isArray(row.child) && row.child.length > 0
      ? (row.child as any[])
      : null;

  const canLoad = !!loadChildData && !embeddedChild;
  const expandable = !!embeddedChild || canLoad;

  const handleToggle = async () => {
    const next = !open;
    setOpen(next);

    if (next && canLoad && !childData && !childLoading) {
      setChildLoading(true);
      setChildError(null);
      try {
        const result = await loadChildData!(row);
        setChildData(Array.isArray(result) ? result : []);
      } catch (e: any) {
        setChildError(
          e?.response?.data?.errorMessage ||
            e?.response?.data?.message ||
            e?.message ||
            "Failed to load details"
        );
      } finally {
        setChildLoading(false);
      }
    }
  };

  const effectiveChild = embeddedChild ?? childData ?? [];

  const derivedChildCols =
    childColumns && childColumns.length > 0
      ? childColumns
      : effectiveChild.length > 0
        ? autoCols(effectiveChild)
        : columns;

  const isSingleRecord = effectiveChild.length === 1;
  const singleRecord = isSingleRecord ? effectiveChild[0] : null;

  return (
    <>
      <TableRow hover>
        {columns.map((col) => (
          <TableCell key={col.key}>{renderCell(col.key, row[col.key])}</TableCell>
        ))}

        {showActions && (
          <TableCell>
            {onViewRow && (
              <IconButton size="small" onClick={() => onViewRow(row)} title="View">
                <VisibilityIcon fontSize="small" />
              </IconButton>
            )}
            {onDownloadRow && (
              <IconButton
                size="small"
                onClick={() => onDownloadRow(row)}
                title="Download"
              >
                <DownloadIcon fontSize="small" />
              </IconButton>
            )}
          </TableCell>
        )}

        <TableCell sx={{ width: 40, px: 1 }}>
          {expandable && (
            <IconButton size="small" onClick={handleToggle}>
              {open ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
            </IconButton>
          )}
        </TableCell>
      </TableRow>

      {expandable && (
        <TableRow>
          <TableCell
            style={{ paddingBottom: 0, paddingTop: 0 }}
            colSpan={columns.length + (showActions ? 2 : 1)}
          >
            <Collapse in={open} timeout="auto" unmountOnExit>
              <Box sx={{ margin: 1.5, backgroundColor: "#f8fafc", borderRadius: 2, p: 2.5, border: "1px solid #e2e8f0" }}>
                {childLoading && (
                  <Box sx={{ display: "flex", justifyContent: "center", py: 3 }}>
                    <CircularProgress size={24} />
                  </Box>
                )}

                {childError && (
                  <Alert severity="error" sx={{ mb: 2 }}>
                    {childError}
                  </Alert>
                )}

                {!childLoading && !childError && (
                  <>
                    <Typography variant="subtitle2" gutterBottom sx={{ mb: 2, fontWeight: 700, color: "#475569" }}>
                      Details
                    </Typography>

                    {effectiveChild.length === 0 ? (
                      <Typography variant="body2" color="text.secondary" sx={{ py: 2 }}>
                        No details found.
                      </Typography>
                    ) : isSingleRecord && singleRecord ? (
                      <Box
                        sx={{
                          display: "grid",
                          gridTemplateColumns: {
                            xs: "1fr",
                            sm: "1fr 1fr",
                            md: "repeat(auto-fill, minmax(160px, 1fr))",
                          },
                          gap: 2.5,
                          alignContent: "start",
                        }}
                      >
                        {derivedChildCols.map((col) => (
                          <Box key={col.key} sx={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
                            <Typography
                              variant="caption"
                              sx={{
                                color: "text.secondary",
                                fontWeight: 600,
                                textTransform: "uppercase",
                                fontSize: "0.65rem",
                                letterSpacing: 0.5,
                                mb: 0.5,
                              }}
                            >
                              {col.label}
                            </Typography>
                            <Typography
                              variant="body2"
                              sx={{
                                fontWeight: 600,
                                color: "#0f172a",
                                whiteSpace: "nowrap",
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                              }}
                              title={String(singleRecord[col.key] || "-")}
                            >
                              {renderCell(col.key, singleRecord[col.key])}
                            </Typography>
                          </Box>
                        ))}
                      </Box>
                    ) : (
                      <TableContainer sx={{ maxWidth: "100%", overflowX: "auto" }}>
                        <Table size="small">
                          <TableHead>
                            <TableRow>
                              {derivedChildCols.map((col) => (
                                <TableCell
                                  key={col.key}
                                  sx={{ fontWeight: 600, color: "text.secondary", whiteSpace: "nowrap" }}
                                >
                                  {col.label}
                                </TableCell>
                              ))}
                            </TableRow>
                          </TableHead>
                          <TableBody>
                            {effectiveChild.map((childRow: any, idx: number) => (
                              <TableRow key={childRow.id ?? childRow.studentId ?? idx}>
                                {derivedChildCols.map((col) => (
                                  <TableCell key={col.key}>
                                    {renderCell(col.key, childRow[col.key])}
                                  </TableCell>
                                ))}
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </TableContainer>
                    )}
                  </>
                )}
              </Box>
            </Collapse>
          </TableCell>
        </TableRow>
      )}
    </>
  );
};

const DynamicTable: React.FC<Props> = ({
  data,
  columnsConfig,
  loading = false,
  total,
  page,
  pageSize,
  onPageChange,
  onDownloadRow,
  onViewRow,
  showActions = true,
  hidePagination = false, // ✅ Default to false
  childColumnsConfig,
  loadChildData,
}) => {
  const safeData = Array.isArray(data) ? data : [];
  const autoColumns = autoCols(safeData);

  const columns = columnsConfig
    ? columnsConfig.map((c) => ({ key: c.key, label: c.label }))
    : autoColumns;

  const renderCell = (key: string, value: any): React.ReactNode => {
    if (value === null || value === undefined || value === "") return "-";
    if (typeof value === "boolean") return value ? "Yes" : "No";

    if (key.toLowerCase().includes("status")) {
      const status = String(value).toLowerCase();
      let color: "success" | "error" | "warning" | "default" = "default";
      if (status === "success" || status === "active") color = "success";
      else if (status === "pending") color = "warning";
      else if (status === "failed" || status === "error" || status === "inactive")
        color = "error";
      return <Chip label={value} color={color} size="small" />;
    }

    if (
      key.toLowerCase().includes("amount") ||
      key.toLowerCase().includes("fee") ||
      key.toLowerCase().includes("price")
    ) {
      return typeof value === "number" ? `₹${value.toLocaleString()}` : value;
    }

    return String(value);
  };

  const handleChangePage = (_: unknown, newPage: number) => {
    onPageChange(newPage + 1, pageSize);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    onPageChange(1, parseInt(event.target.value, 10));
  };

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (safeData.length === 0) {
    return (
      <Box sx={{ textAlign: "center", py: 6 }}>
        <Typography color="text.secondary">No data found</Typography>
      </Box>
    );
  }

  return (
    <Paper variant="outlined" sx={{ width: "100%", height: "100%", display: "flex", flexDirection: "column" }}>
      <TableContainer sx={{ flex: 1, overflow: "auto" }}>
        <Table stickyHeader size="small">
          <TableHead>
            <TableRow>
              {columns.map((col) => (
                <TableCell key={col.key} sx={{ fontWeight: 600, bgcolor: "#f8fafc" }}>
                  {col.label}
                </TableCell>
              ))}
              
              {showActions && (
                <TableCell sx={{ fontWeight: 600, bgcolor: "#f8fafc" }}>Actions</TableCell>
              )}

              <TableCell sx={{ width: 40, bgcolor: "#f8fafc" }} />
            </TableRow>
          </TableHead>

          <TableBody>
            {safeData.map((row, index) => (
              <Row
                key={row?.transactionId || row?.reportId || row?.studentId || row?.id || index}
                row={row}
                columns={columns}
                showActions={showActions}
                onViewRow={onViewRow}
                onDownloadRow={onDownloadRow}
                renderCell={renderCell}
                childColumns={childColumnsConfig}
                loadChildData={loadChildData}
              />
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* ✅ Conditionally render Pagination */}
      {!hidePagination && (
        <TablePagination
          component="div"
          count={total || safeData.length}
          page={page - 1}
          onPageChange={handleChangePage}
          rowsPerPage={pageSize}
          onRowsPerPageChange={handleChangeRowsPerPage}
          rowsPerPageOptions={[5, 10, 20, 50]}
          sx={{ borderTop: "1px solid #e2e8f0" }}
        />
      )}
    </Paper>
  );
};

export default DynamicTable;
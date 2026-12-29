import type { ReactNode } from "react";
import {
  Alert,
  Box,
  Pagination,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";

export interface Column<T> {
  key: string;
  header: string;
  render: (row: T) => ReactNode;
  align?: "left" | "center" | "right";
  nowrap?: boolean;
}

interface DataTableProps<T> {
  title: string;
  /** Right side of the header: search, filters, buttons */
  toolbar?: ReactNode;
  columns: Column<T>[];
  rows: T[];
  getRowId: (row: T) => string;

  isLoading?: boolean;
  isFetching?: boolean;
  errorMessage?: string | null;
  emptyText?: string;

  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  /** Used in the footer: "Showing 1 to 5 of 20 <itemLabel>" */
  itemLabel?: string;
  minWidth?: number;
  skeletonRows?: number;
}

const cellSx = { fontSize: 13, color: "#1E293B" };

function DataTable<T>({
  title,
  toolbar,
  columns,
  rows,
  getRowId,
  isLoading = false,
  isFetching = false,
  errorMessage,
  emptyText = "No records found",
  page,
  pageSize,
  total,
  totalPages,
  onPageChange,
  itemLabel = "Records",
  minWidth = 900,
  skeletonRows = 5,
}: DataTableProps<T>) {
  const showingFrom = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const showingTo = Math.min(page * pageSize, total);

  return (
    <Box
      sx={{
        backgroundColor: "#FFFFFF",
        borderRadius: "12px",
        border: "1px solid rgba(226,232,240,1)",
        p: { xs: 2, md: 3 },
        width: "100%",
        boxSizing: "border-box",
      }}
    >
      {/* Header */}
      <Box
        sx={{
          display: "flex",
          flexDirection: { xs: "column", md: "row" },
          alignItems: { xs: "stretch", md: "center" },
          justifyContent: "space-between",
          gap: 2,
          mb: 2,
        }}
      >
        <Typography
          sx={{
            fontSize: { xs: 16, md: 18 },
            fontWeight: 700,
            color: "#1E293B",
          }}
        >
          {title}
        </Typography>

        {toolbar && (
          <Box
            sx={{
              display: "flex",
              flexDirection: { xs: "column", sm: "row" },
              gap: 1.5,
              flexWrap: "wrap",
              alignItems: { xs: "stretch", sm: "center" },
            }}
          >
            {toolbar}
          </Box>
        )}
      </Box>

      {errorMessage && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {errorMessage}
        </Alert>
      )}

      {/* Table */}
      <TableContainer
        sx={{
          borderRadius: "8px",
          border: "1px solid rgba(226,232,240,1)",
          overflowX: "auto",
        }}
      >
        <Table size="small" sx={{ minWidth }}>
          <TableHead>
            <TableRow sx={{ backgroundColor: "#F8FAFC" }}>
              {columns.map((c) => (
                <TableCell
                  key={c.key}
                  align={c.align}
                  sx={{
                    fontSize: 11,
                    fontWeight: 700,
                    color: "#475569",
                    letterSpacing: 0.4,
                    whiteSpace: "nowrap",
                    textTransform: "uppercase",
                    py: 1.2,
                  }}
                >
                  {c.header}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>

          <TableBody>
            {isLoading &&
              Array.from({ length: skeletonRows }).map((_, i) => (
                <TableRow key={`sk-${i}`}>
                  {columns.map((c, j) => (
                    <TableCell key={c.key}>
                      <Skeleton variant="text" width={j === 0 ? 120 : 80} />
                    </TableCell>
                  ))}
                </TableRow>
              ))}

            {!isLoading &&
              rows.map((row) => (
                <TableRow
                  key={getRowId(row)}
                  hover
                  sx={{ "& td": { borderColor: "#EEF2F7" } }}
                >
                  {columns.map((c) => (
                    <TableCell
                      key={c.key}
                      align={c.align}
                      sx={{
                        ...cellSx,
                        whiteSpace: c.nowrap ? "nowrap" : "normal",
                      }}
                    >
                      {c.render(row)}
                    </TableCell>
                  ))}
                </TableRow>
              ))}

            {!isLoading && rows.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  align="center"
                  sx={{ py: 4, color: "#94A3B8" }}
                >
                  {emptyText}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Footer */}
      <Box
        sx={{
          display: "flex",
          flexDirection: { xs: "column", sm: "row" },
          alignItems: { xs: "flex-start", sm: "center" },
          justifyContent: "space-between",
          gap: 1.5,
          mt: 2,
        }}
      >
        <Typography sx={{ fontSize: 12, color: "#64748B" }}>
          Showing <b>{showingFrom}</b> to <b>{showingTo}</b> of <b>{total}</b>{" "}
          {itemLabel}
          {isFetching && !isLoading && (
            <Typography
              component="span"
              sx={{ fontSize: 12, color: "#94A3B8", ml: 1 }}
            >
              · refreshing…
            </Typography>
          )}
        </Typography>

        <Pagination
          count={totalPages}
          page={page}
          onChange={(_e, p) => onPageChange(p)}
          siblingCount={1}
          boundaryCount={1}
          shape="rounded"
          size="small"
          sx={{
            "& .MuiPaginationItem-root": {
              fontSize: 12,
              color: "#475569",
              border: "1px solid rgba(226,232,240,1)",
            },
            "& .Mui-selected": {
              backgroundColor: "#F59E0B !important",
              color: "#FFFFFF",
              borderColor: "#F59E0B",
            },
          }}
        />
      </Box>
    </Box>
  );
}

export default DataTable;

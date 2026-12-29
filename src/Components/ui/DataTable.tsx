import type { ReactNode } from "react";
import {
  Paper,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import { COLORS } from "./StyledFields";

export interface Column<T> {
  key: string;
  header: string;
  width?: number | string;
  align?: "left" | "center" | "right";
  render: (row: T) => ReactNode;
}

interface DataTableProps<T> {
  title?: string;
  columns: Column<T>[];
  rows: T[];
  getRowId: (row: T) => string | number;
  loading?: boolean;
  skeletonRows?: number;
  emptyText?: string;
}

const ROW_HEIGHT = 40;

function DataTable<T>({
  title,
  columns,
  rows,
  getRowId,
  loading = false,
  skeletonRows = 5,
  emptyText = "No data found",
}: DataTableProps<T>) {
  return (
    <Paper
      elevation={0}
      sx={{
        bgcolor: "#fff",
        border: `1px solid ${COLORS.border}`,
        borderRadius: 2,
        overflow: "hidden",
        minWidth: 0,
      }}
    >
      {title && (
        <Typography
          sx={{
            px: 2,
            py: 2,
            fontSize: 16,
            fontWeight: 700,
            color: "#0f1b4d",
          }}
        >
          {title}
        </Typography>
      )}

      {/* wide table ka scroll sirf yahan aayega, page me nahi */}
      <TableContainer sx={{ overflowX: "auto" }}>
        <Table
          sx={{
            minWidth: 900,
            "& .MuiTableCell-root": {
              borderBottom: `1px solid ${COLORS.border}`,
              px: 2,
            },
            "& .MuiTableBody-root .MuiTableRow-root:last-child .MuiTableCell-root":
              {
                borderBottom: 0,
              },
          }}
        >
          <TableHead>
            <TableRow sx={{ bgcolor: "#f8fafc", height: ROW_HEIGHT }}>
              {columns.map((col) => (
                <TableCell
                  key={col.key}
                  align={col.align ?? "left"}
                  sx={{
                    width: col.width,
                    py: 1,
                    fontSize: 11,
                    fontWeight: 700,
                    letterSpacing: "0.4px",
                    color: "#475569",
                    textTransform: "uppercase",
                    whiteSpace: "nowrap",
                  }}
                >
                  {col.header}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>

          <TableBody>
            {loading ? (
              Array.from({ length: skeletonRows }).map((_, i) => (
                <TableRow key={i} sx={{ height: ROW_HEIGHT }}>
                  {columns.map((col) => (
                    <TableCell key={col.key} sx={{ py: 0.75 }}>
                      <Skeleton />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : rows.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  align="center"
                  sx={{ py: 6, color: COLORS.headText }}
                >
                  {emptyText}
                </TableCell>
              </TableRow>
            ) : (
              rows.map((row) => (
                <TableRow key={getRowId(row)} hover sx={{ height: ROW_HEIGHT }}>
                  {columns.map((col) => (
                    <TableCell
                      key={col.key}
                      align={col.align ?? "left"}
                      sx={{
                        py: 0.75,
                        fontSize: 13,
                        lineHeight: 1.4,
                        whiteSpace: "nowrap",
                        color: COLORS.text,
                      }}
                    >
                      {col.render(row)}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Paper>
  );
}

export default DataTable;

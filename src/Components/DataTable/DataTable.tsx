import type { ReactNode } from "react";
import {
  Paper,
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
  width?: number | string;
  align?: "left" | "center" | "right";
  render: (row: T) => ReactNode;
}

interface DataTableProps<T> {
  title?: string;
  columns: Column<T>[];
  rows: T[];
  getRowId: (row: T) => string | number;
  footer?: ReactNode;
}

function DataTable<T>({
  title,
  columns,
  rows,
  getRowId,
  footer,
}: DataTableProps<T>) {
  return (
    <Paper
      elevation={0}
      sx={{
        border: "1px solid #e5e9f2",
        borderRadius: 2,
        overflow: "hidden",
        minWidth: 0,
      }}
    >
      {title && (
        <Typography sx={{ fontWeight: 700, px: 3, py: 2.5, color: "#0f1b4d" }}>
          {title}
        </Typography>
      )}

      <TableContainer sx={{ overflowX: "auto" }}>
        <Table sx={{ minWidth: 900 }}>
          <TableHead>
            <TableRow sx={{ bgcolor: "#f8fafc" }}>
              {columns.map((col) => (
                <TableCell
                  key={col.key}
                  align={col.align ?? "left"}
                  sx={{
                    width: col.width,
                    py: 1.5,
                    fontSize: 12,
                    fontWeight: 500,
                    color: "#64748b",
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
            {rows.map((row) => (
              <TableRow
                key={getRowId(row)}
                hover
                sx={{ "&:last-child td": { borderBottom: 0 } }}
              >
                {columns.map((col) => (
                  <TableCell
                    key={col.key}
                    align={col.align ?? "left"}
                    sx={{ py: 1.5, whiteSpace: "nowrap", color: "#1e293b" }}
                  >
                    {col.render(row)}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      {footer}
    </Paper>
  );
}

export default DataTable;

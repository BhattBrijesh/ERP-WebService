import { Box, ButtonBase, Typography } from "@mui/material";
import { COLORS } from "./StyledFields";

interface AppPaginationProps {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  label?: string;
}

const getPages = (page: number, totalPages: number): (number | "...")[] => {
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  const pages: (number | "...")[] = [1];
  const start = Math.max(2, page - 1);
  const end = Math.min(totalPages - 1, page + 1);
  if (start > 2) pages.push("...");
  for (let i = start; i <= end; i++) pages.push(i);
  if (end < totalPages - 1) pages.push("...");
  pages.push(totalPages);
  return pages;
};

const btnSx = (active = false, disabled = false) => ({
  minWidth: 32,
  height: 32,
  px: 1.25,
  borderRadius: "6px",
  fontSize: 13,
  fontWeight: active ? 600 : 400,
  border: `1px solid ${active ? "#FEA501" : COLORS.border}`,
  bgcolor: active ? "#FEA501" : "#fff",
  color: active ? "#fff" : disabled ? COLORS.placeholder : COLORS.text,
});

const AppPagination = ({
  page,
  limit,
  total,
  totalPages,
  onPageChange,
  label = "items",
}: AppPaginationProps) => {
  if (total === 0) return null;

  const from = (page - 1) * limit + 1;
  const to = Math.min(page * limit, total);

  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: 2,
      }}
    >
      <Typography sx={{ fontSize: 13, color: COLORS.headText }}>
        Showing <b style={{ color: COLORS.text }}>{from}</b> to{" "}
        <b style={{ color: COLORS.text }}>{to}</b> of{" "}
        <b style={{ color: COLORS.text }}>{total}</b> {label}
      </Typography>

      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        <ButtonBase
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          sx={btnSx(false, page <= 1)}
        >
          Previous
        </ButtonBase>

        {getPages(page, totalPages).map((p, i) =>
          p === "..." ? (
            <Typography
              key={`dots-${i}`}
              sx={{ px: 0.5, color: COLORS.headText }}
            >
              ...
            </Typography>
          ) : (
            <ButtonBase
              key={p}
              onClick={() => onPageChange(p)}
              sx={btnSx(p === page)}
            >
              {p}
            </ButtonBase>
          ),
        )}

        <ButtonBase
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          sx={btnSx(false, page >= totalPages)}
        >
          Next
        </ButtonBase>
      </Box>
    </Box>
  );
};

export default AppPagination;

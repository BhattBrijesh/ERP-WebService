import { useState } from "react";
import { generatePath, useNavigate, useParams } from "react-router-dom";
import {
  Avatar,
  Box,
  Button,
  Chip,
  CircularProgress,
  IconButton,
  InputAdornment,
  MenuItem,
  Paper,
  Select,
  Tab,
  Tabs,
  TextField,
  Typography,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";

import EditIcon from "@/assets/rename.svg";
import SearchIcon from "@mui/icons-material/Search";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";

import DataTable, { type Column } from "@/Components/ui/DataTable";
import { COLORS } from "@/Components/ui/StyledFields";
import StatusChip from "@/Components/ui/StatusChip";
import { ADMIN_ROLE_LABEL } from "@/Constant/Institution";
import { useInstitutionOverview } from "@/hooks/useInstitutions";
import { ROUTES } from "@/routes/paths";
import { StyledMUButton } from "@/Components/ui/StyledButton";

interface TransactionRow {
  id: string;
  studentName: string;
  admissionNo: string;
  className: string;
  amount: number;
  paymentType: string;
  dateTime: string;
  status: "Active" | "Pending" | "Failed";
}

const MOCK_TRANSACTIONS: TransactionRow[] = [
  {
    id: "t1",
    studentName: "Aarav Sharma",
    admissionNo: "DPS0012025001",
    className: "Class 1",
    amount: 24000,
    paymentType: "UPI-GPay",
    dateTime: "08 Aug 2026, 10:30AM",
    status: "Active",
  },
  {
    id: "t2",
    studentName: "Ananya Verma",
    admissionNo: "DPS0012025002",
    className: "Class 2",
    amount: 15000,
    paymentType: "Credit Card",
    dateTime: "08 Aug 2026, 10:30AM",
    status: "Active",
  },
  {
    id: "t3",
    studentName: "Vivaan Malhotra",
    admissionNo: "DPS0012025003",
    className: "Class 3",
    amount: 32000,
    paymentType: "UPI-PhonePay",
    dateTime: "08 Aug 2026, 10:30AM",
    status: "Active",
  },
  {
    id: "t4",
    studentName: "Siya Patel",
    admissionNo: "DPS0012025004",
    className: "Class 4",
    amount: 24000,
    paymentType: "ERP-WebService Wallet",
    dateTime: "08 Aug 2026, 10:30AM",
    status: "Pending",
  },
  {
    id: "t5",
    studentName: "Kabir Mehta",
    admissionNo: "DPS0012025005",
    className: "Class 5",
    amount: 50000,
    paymentType: "Credit Card",
    dateTime: "08 Aug 2026, 10:30AM",
    status: "Active",
  },
];

interface InfoRowProps {
  label: string;
  value?: string | number | null;
}

const InfoRow = ({ label, value }: InfoRowProps) => (
  <Box
    sx={{
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 2,
      minHeight: 40,
      py: 1,
      borderBottom: "1px solid #F1F5F9",
    }}
  >
    <Typography sx={{ fontSize: 14, color: COLORS.headText }}>
      {label}
    </Typography>
    <Typography
      sx={{
        fontSize: 14,
        fontWeight: 600,
        color: COLORS.text,
        textAlign: "right",
        wordBreak: "break-word",
      }}
    >
      {value ?? ""}
    </Typography>
  </Box>
);

const TxStatusChip = ({ status }: { status: TransactionRow["status"] }) => {
  const palette: Record<
    TransactionRow["status"],
    { bg: string; color: string }
  > = {
    Active: { bg: "#dcfce7", color: "#16a34a" },
    Pending: { bg: "#fee2e2", color: "#dc2626" },
    Failed: { bg: "#fee2e2", color: "#dc2626" },
  };
  const c = palette[status];
  return (
    <Chip
      label={status}
      size="small"
      sx={{
        bgcolor: c.bg,
        color: c.color,
        fontWeight: 600,
        fontSize: 12,
        height: 24,
      }}
    />
  );
};

const transactionColumns: Column<TransactionRow>[] = [
  { key: "studentName", header: "Student Name", render: (r) => r.studentName },
  { key: "admissionNo", header: "Admission No.", render: (r) => r.admissionNo },
  { key: "className", header: "Class", render: (r) => r.className },
  {
    key: "amount",
    header: "Amount",
    render: (r) => `₹${r.amount.toLocaleString("en-IN")}`,
  },
  { key: "paymentType", header: "Payment Type", render: (r) => r.paymentType },
  {
    key: "dateTime",
    header: "Transaction Date and Time",
    render: (r) => r.dateTime,
  },
  {
    key: "status",
    header: "Status",
    render: (r) => <TxStatusChip status={r.status} />,
  },
];

const backBtnSx = {
  width: 36,
  height: 36,
  p: 0,
  borderRadius: "8px",
  border: `1px solid ${COLORS.border}`,
  bgcolor: "#fff",
  "&:hover": { bgcolor: "#f8fafc" },
};

function InstitutionDetails() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const [tab, setTab] = useState(0);

  const { data, isLoading, isError } = useInstitutionOverview(id);

  if (isLoading) {
    return (
      <Box sx={{ minHeight: 320, display: "grid", placeItems: "center" }}>
        <CircularProgress size={28} />
      </Box>
    );
  }

  if (isError || !data) {
    return (
      <Box sx={{ p: "20px", display: "flex", alignItems: "center", gap: 2 }}>
        <IconButton onClick={() => navigate(-1)} sx={backBtnSx}>
          <ArrowBackIcon fontSize="small" sx={{ color: COLORS.text }} />
        </IconButton>
        <Typography sx={{ color: COLORS.headText }}>
          Unable to load institution details.
        </Typography>
      </Box>
    );
  }

  const { institution, overview } = data;

  return (
    <Box sx={{ p: "20px", display: "flex", flexDirection: "column", gap: 2.5 }}>
      <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
        <IconButton onClick={() => navigate("/institutions")} sx={backBtnSx}>
          <ArrowBackIcon fontSize="small" sx={{ color: COLORS.text }} />
        </IconButton>
        <Typography sx={{ fontSize: 24, fontWeight: 700, color: COLORS.text }}>
          Institution Details
        </Typography>
      </Box>

      <Paper
        elevation={0}
        sx={{
          p: 3,
          borderRadius: 3,
          bgcolor: "#fff",
          display: "flex",
          alignItems: "center",
          gap: 3,
        }}
      >
        <Avatar
          variant="rounded"
          alt={institution.name}
          sx={{
            width: 100,
            height: 100,
            borderRadius: 2,
            bgcolor: "#f8fafc",
            color: "#cbd5e1",
            border: `1px solid ${COLORS.border}`,
          }}
        />

        <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
          <Typography
            sx={{
              fontSize: 30,
              fontWeight: 700,
              color: COLORS.text,
              lineHeight: 1.2,
            }}
          >
            {institution.name}
          </Typography>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.25 }}>
            {institution.city && (
              <>
                <Typography sx={{ fontSize: 14, color: COLORS.headText }}>
                  {institution.city}
                </Typography>
                <Box
                  sx={{
                    width: 4,
                    height: 4,
                    borderRadius: "50%",
                    bgcolor: "#cbd5e1",
                  }}
                />
              </>
            )}
            <StatusChip status={institution.status} />
          </Box>
        </Box>

        <Box sx={{ ml: "auto", display: "flex", alignItems: "center" }}>
          <StyledMUButton
            variant="outlined"
            title="Edit"
            bgColor="#FFFFFF"
            textColor="#1A4277"
            onClick={() =>
              navigate(generatePath(ROUTES.EDIT_INSTITUTION, { id }))
            }
            icon={EditIcon}
            sx={{
              width: "60px",
              height: "32px",
              minWidth: "60px",
              fontSize: "11px",
              fontWeight: 500,
              border: "1px solid #1A4277",
              borderRadius: "6px",
              padding: 0,
            }}
          />
        </Box>
      </Paper>

      <Box sx={{ borderBottom: `1px solid ${COLORS.border}` }}>
        <Tabs
          value={tab}
          onChange={(_, v) => setTab(v)}
          sx={{
            minHeight: 40,
            "& .MuiTab-root": {
              textTransform: "none",
              fontSize: 15,
              fontWeight: 600,
              minHeight: 40,
              color: COLORS.headText,
            },
            "& .Mui-selected": { color: "#1A4277 !important" },
            "& .MuiTabs-indicator": { bgcolor: "#1A4277" },
          }}
        >
          <Tab label="Overview" />
          <Tab label="Transaction History" />
        </Tabs>
      </Box>

      {tab === 0 && (
        <Box
          sx={{
            display: "grid",
            gap: 3,
            gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
          }}
        >
          <Paper elevation={0} sx={{ p: 3, borderRadius: 3, bgcolor: "#fff" }}>
            <Typography
              sx={{
                fontSize: 18,
                fontWeight: 700,
                color: COLORS.text,
                mb: 1.5,
              }}
            >
              Institution Info
            </Typography>

            <InfoRow label="Institution Code" value={institution.code} />
            <InfoRow label="Phone" value={institution.contactNumber} />
            <InfoRow label="Email Address" value={institution.email} />
            <InfoRow label="Total Students" value={overview.totalStudents} />
          </Paper>

          <Paper elevation={0} sx={{ p: 3, borderRadius: 3, bgcolor: "#fff" }}>
            <Typography
              sx={{
                fontSize: 18,
                fontWeight: 700,
                color: COLORS.text,
                mb: 1.5,
              }}
            >
              Contact Person Info
            </Typography>

            <InfoRow label="Name" value={institution.contactPersonName} />
            <InfoRow label="Phone" value={institution.contactPersonNumber} />
            <InfoRow
              label="Email Address"
              value={institution.contactPersonEmail}
            />
            <InfoRow label="Role" value={ADMIN_ROLE_LABEL} />
          </Paper>
        </Box>
      )}

      {tab === 1 && (
        <Paper elevation={0} sx={{ p: 3, borderRadius: 3, bgcolor: "#fff" }}>
          <Box
            sx={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 2,
              mb: 2,
            }}
          >
            <Typography
              sx={{ fontSize: 18, fontWeight: 700, color: COLORS.text }}
            >
              Transaction History
            </Typography>

            <Box
              sx={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                gap: 1.5,
              }}
            >
              <TextField
                size="small"
                placeholder="Search by Student name, admission no..."
                sx={{
                  width: 320,
                  "& .MuiOutlinedInput-root": {
                    borderRadius: 2,
                    bgcolor: "#fff",
                  },
                }}
                slotProps={{
                  input: {
                    endAdornment: (
                      <InputAdornment position="end">
                        <SearchIcon sx={{ color: COLORS.headText }} />
                      </InputAdornment>
                    ),
                  },
                }}
              />

              <TextField
                size="small"
                value="01/05/2026  -  31/05/2026"
                slotProps={{
                  input: {
                    readOnly: true,
                    endAdornment: (
                      <InputAdornment position="end">
                        <CalendarTodayIcon
                          sx={{ color: COLORS.headText, fontSize: 18 }}
                        />
                      </InputAdornment>
                    ),
                  },
                }}
                sx={{
                  width: 220,
                  "& .MuiOutlinedInput-root": {
                    borderRadius: 2,
                    bgcolor: "#fff",
                  },
                }}
              />

              <Select
                size="small"
                displayEmpty
                value=""
                renderValue={() => "Payment Type"}
                sx={{
                  minWidth: 150,
                  borderRadius: 2,
                  bgcolor: "#fff",
                  fontSize: 14,
                  color: COLORS.headText,
                }}
              >
                <MenuItem value="upi">UPI</MenuItem>
                <MenuItem value="card">Credit Card</MenuItem>
                <MenuItem value="wallet">Wallet</MenuItem>
              </Select>

              <Select
                size="small"
                displayEmpty
                value=""
                renderValue={() => "Status"}
                sx={{
                  minWidth: 120,
                  borderRadius: 2,
                  bgcolor: "#fff",
                  fontSize: 14,
                  color: COLORS.headText,
                }}
              >
                <MenuItem value="active">Active</MenuItem>
                <MenuItem value="pending">Pending</MenuItem>
                <MenuItem value="failed">Failed</MenuItem>
              </Select>
            </Box>
          </Box>

          <DataTable<TransactionRow>
            columns={transactionColumns}
            rows={MOCK_TRANSACTIONS}
            getRowId={(r) => r.id}
            emptyText="No transactions found"
          />

          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              mt: 2,
            }}
          >
            <Typography sx={{ fontSize: 13, color: COLORS.headText }}>
              Showing <b>1</b> to <b>5</b> of <b>1120</b> transactions
            </Typography>

            <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
              <Button
                size="small"
                disabled
                sx={{
                  textTransform: "none",
                  color: COLORS.headText,
                  minWidth: 0,
                  px: 1,
                }}
              >
                Previous
              </Button>

              {[1, 2, 3, 4, 5].map((n) => (
                <Box
                  key={n}
                  sx={{
                    width: 28,
                    height: 28,
                    display: "grid",
                    placeItems: "center",
                    borderRadius: 1,
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: "pointer",
                    bgcolor: n === 1 ? "#FEA501" : "transparent",
                    color: n === 1 ? "#fff" : COLORS.text,
                    "&:hover": { bgcolor: n === 1 ? "#FEA501" : "#f1f5f9" },
                  }}
                >
                  {n}
                </Box>
              ))}

              <Typography
                sx={{ fontSize: 13, color: COLORS.headText, px: 0.5 }}
              >
                …
              </Typography>

              <Box
                sx={{
                  width: 32,
                  height: 28,
                  display: "grid",
                  placeItems: "center",
                  borderRadius: 1,
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: "pointer",
                  "&:hover": { bgcolor: "#f1f5f9" },
                }}
              >
                925
              </Box>

              <Button
                size="small"
                sx={{
                  textTransform: "none",
                  color: COLORS.text,
                  minWidth: 0,
                  px: 1,
                }}
              >
                Next
              </Button>
            </Box>
          </Box>
        </Paper>
      )}
    </Box>
  );
}

export default InstitutionDetails;

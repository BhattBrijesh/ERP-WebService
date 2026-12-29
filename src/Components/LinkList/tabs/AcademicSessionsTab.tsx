import { useMemo, useState } from "react";
import { Alert, IconButton } from "@mui/material";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import DataTable, { type Column } from "@/Components/DataTable/DataTable2";
import StatusChip from "@/Components/ui/StatusChip";
import { StyledMUButton } from "@/Components/ui/StyledButton";
import AddAcademicSessionModal from "@/Components/Model/AcademicSession/AddAcademicSessionModal";
import {
  useAcademicSessionList,
  useCreateAcademicSession,
  useUpdateAcademicSession,
} from "@/hooks/useAcademicSession";
import type {
  AcademicSession,
  AddAcademicSessionForm,
  CreateAcademicSessionPayload,
  UpdateAcademicSessionPayload,
} from "@/types/acedemicSession";

interface Props {
  branchId?: string;
}

const PAGE_SIZE = 10;

const fmtDate = (iso?: string) => {
  if (!iso) return "-";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const fmtDateTime = (iso?: string) => {
  if (!iso) return "-";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "-";
  const date = d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
  const time = d.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
  return `${date}, ${time}`;
};

const deriveCode = (name: string) => {
  const clean = name
    .replace(/[^a-zA-Z0-9]/g, "")
    .slice(0, 8)
    .toUpperCase();
  return `ASC-${clean || "SESS"}`;
};

function AcademicSessionsTab({ branchId }: Props) {
  const [page, setPage] = useState(1);
  const [addOpen, setAddOpen] = useState(false);
  const [editingSession, setEditingSession] = useState<AcademicSession | null>(
    null,
  );
  const [submitError, setSubmitError] = useState<string | null>(null);

  const createMutation = useCreateAcademicSession();
  const updateMutation = useUpdateAcademicSession();

  const { data, isLoading, isFetching, isError, error } =
    useAcademicSessionList({
      page,
      pageSize: PAGE_SIZE,
      branchId,
    });

  const handleOpenAdd = () => {
    setEditingSession(null);
    setAddOpen(true);
  };

  const handleOpenEdit = (session: AcademicSession) => {
    setEditingSession({ ...session });
    setAddOpen(true);
  };
  const handleCloseModal = () => {
    setAddOpen(false);
    setEditingSession(null);
  };

  const handleSubmit = async (form: AddAcademicSessionForm) => {
    if (!branchId) {
      setSubmitError("Branch is missing");
      throw new Error("Branch is missing");
    }

    try {
      setSubmitError(null);
      if (editingSession) {
        const payload: UpdateAcademicSessionPayload = {
          code: deriveCode(form.name),
          name: form.name,
          startDate: form.startDate,
          endDate: form.endDate,
          status: form.isActive ? "ACTIVE" : "INACTIVE",
          description: form.description?.trim() || undefined,
        };
        await updateMutation.mutateAsync({ id: editingSession.id, payload });
      } else {
        const payload: CreateAcademicSessionPayload = {
          branchId,
          code: deriveCode(form.name),
          name: form.name,
          startDate: form.startDate,
          endDate: form.endDate,
          description: form.description?.trim() || undefined,
          status: form.isActive ? "ACTIVE" : "INACTIVE",
        };
        await createMutation.mutateAsync(payload);
      }
      handleCloseModal();
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message ||
        (err as Error)?.message ||
        `Failed to ${editingSession ? "update" : "create"} academic session`;
      setSubmitError(message);
      throw err;
    }
  };

  const columns = useMemo<Column<AcademicSession>[]>(
    () => [
      {
        key: "name",
        header: "Session",
        render: (s) => s.name,
        nowrap: true,
      },
      {
        key: "startDate",
        header: "Start Date",
        render: (s) => fmtDate(s.startDate),
        nowrap: true,
      },
      {
        key: "endDate",
        header: "End Date",
        render: (s) => fmtDate(s.endDate),
        nowrap: true,
      },
      {
        key: "updatedAt",
        header: "Updated On",
        render: (s) => fmtDateTime(s.updatedAt),
        nowrap: true,
      },
      {
        key: "status",
        header: "Status",
        render: (s) => <StatusChip status={s.status} />,
      },
      {
        key: "actions",
        header: "Actions",
        render: (s) => (
          <IconButton
            size="small"
            onClick={() => handleOpenEdit(s)}
            sx={{
              color: s.isActive ? "#1A4277" : "#0284C7",
              backgroundColor: s.isActive ? "transparent" : "#E0F2FE",
              borderRadius: "6px",
              "&:hover": {
                backgroundColor: s.isActive ? "#F1F5F9" : "#BAE6FD",
              },
            }}
          >
            {s.isActive ? (
              <EditOutlinedIcon fontSize="small" />
            ) : (
              <VisibilityOutlinedIcon fontSize="small" />
            )}
          </IconButton>
        ),
      },
    ],
    [],
  );

  const isMutating = createMutation.isPending || updateMutation.isPending;

  return (
    <>
      {submitError && !addOpen && (
        <Alert
          severity="error"
          sx={{ mb: 2 }}
          onClose={() => setSubmitError(null)}
        >
          {submitError}
        </Alert>
      )}

      <DataTable<AcademicSession>
        title="Academic Sessions"
        itemLabel="Sessions"
        columns={columns}
        rows={data?.items ?? []}
        getRowId={(s) => s.id}
        isLoading={isLoading}
        isFetching={isFetching}
        errorMessage={
          isError
            ? (error as Error)?.message || "Failed to load academic sessions"
            : null
        }
        emptyText="No academic sessions found"
        page={page}
        pageSize={PAGE_SIZE}
        total={data?.meta?.total ?? 0}
        totalPages={data?.meta?.totalPages ?? 1}
        onPageChange={setPage}
        minWidth={900}
        toolbar={
          <>
            <StyledMUButton
              title="+Add Session"
              bgColor="#FFA500"
              textColor="#FFFFFF"
              onClick={handleOpenAdd}
              sx={{ minWidth: 140, height: 40, fontSize: 13 }}
            />
          </>
        }
      />

      <AddAcademicSessionModal
        open={addOpen}
        onClose={handleCloseModal}
        onSubmit={handleSubmit}
        isSubmitting={isMutating}
        errorMessage={addOpen ? submitError : null}
        editingSession={editingSession}
      />
    </>
  );
}

export default AcademicSessionsTab;

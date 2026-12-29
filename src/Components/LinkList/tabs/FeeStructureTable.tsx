import { useCallback, useEffect, useMemo, useState } from "react";
import { Box, IconButton, MenuItem, Select, Typography } from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import ErrorOutlineOutlinedIcon from "@mui/icons-material/ErrorOutlineOutlined";

import DataTable, { type Column } from "@/Components/DataTable/DataTable2";
import StatusChip from "@/Components/ui/StatusChip";
import { StyledMUButton } from "@/Components/ui/StyledButton";
import AddFeeStructureModal from "@/Components/Model/FeeStructure/AddFeeStructureModal";
import PublishConfirmDialog from "@/Components/Model/FeeStructure/PublishConfirmDialog";

import {
  useFeeStructureList,
  useCreateFeeStructure,
  useUpdateFeeStructure,
  usePublishFeeStructure,
  usePublishStudentFee,
  useDeactivateFeeStructure,
} from "@/hooks/useFeeStructure";
import { useClassList } from "@/hooks/useClass";
import { useAcademicSessionList } from "@/hooks/useAcademicSession";
import { STATUS_OPTIONS } from "@/Constant/FeeStructure";

import type {
  CreateFeeStructurePayload,
  FeeStructure,
  FeeStructureForm,
  UpdateFeeStructurePayload,
} from "@/types/feeStructure";
import { toast } from "react-toastify";

interface Props {
  branchId?: string;
  branchType?: string;
  institutionName?: string;
  institutionId?: string;
}

const PAGE_SIZE = 5;

const filterSelectSx = {
  minWidth: 140,
  height: 40,
  fontSize: 13,
  backgroundColor: "#fff",
  borderRadius: "8px",
  "& .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(226,232,240,1)" },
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
    hour12: true,
  });
  return `${date}, ${time}`;
};

const buildCreatePayload = (
  form: FeeStructureForm,
  forceUnpublish = false,
): CreateFeeStructurePayload => ({
  classId: form.classId,
  gracePeriod: form.gracePeriod || null,
  isPublish: forceUnpublish ? false : form.isPublish,
  isActive: form.isActive,
  items: form.items.map((i) => ({
    feeCategoryId: i.feeCategoryId,
    feeCategoryName: i.feeCategoryName,
    frequency: i.frequency as never,
    occurrences: Number(i.occurrences),
    feeAmount: Number(i.feeAmount),
    isAllowPartialPayment: i.isAllowPartialPayment,
  })),
});

const buildUpdatePayload = (
  form: FeeStructureForm,
  forceUnpublish = false,
): UpdateFeeStructurePayload => ({
  classId: form.classId,
  gracePeriod: form.gracePeriod || null,
  isPublish: forceUnpublish ? false : form.isPublish,
  isActive: form.isActive,
  items: form.items.map((i) => ({
    id: i.id,
    feeCategoryId: i.feeCategoryId,
    feeCategoryName: i.feeCategoryName,
    frequency: i.frequency as never,
    occurrences: Number(i.occurrences),
    feeAmount: Number(i.feeAmount),
    isAllowPartialPayment: i.isAllowPartialPayment,
  })),
});

function FeeStructureTable({
  branchId,
  branchType,
  institutionName,
  institutionId,
}: Props) {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const [filters, setFilters] = useState({
    sessionId: "",
    status: "",
    classId: "",
  });

  const [modalOpen, setModalOpen] = useState(false);
  const [selected, setSelected] = useState<FeeStructure | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const [publishTarget, setPublishTarget] = useState<FeeStructure | null>(null);
  const [pendingPublishData, setPendingPublishData] = useState<{
    values: FeeStructureForm;
    original: FeeStructure | null;
  } | null>(null);

  const createMutation = useCreateFeeStructure();
  const updateMutation = useUpdateFeeStructure();
  const publishMutation = usePublishFeeStructure();
  const publishStudentFeeMutation = usePublishStudentFee();
  const deactivateMutation = useDeactivateFeeStructure();

  const { data: classListData } = useClassList({
    page: 1,
    pageSize: 100,
    branchId,
  });

  const classItems = classListData?.items ?? [];

  const classOptions = useMemo(() => {
    const seen = new Set<string>();
    const opts: { label: string; value: string }[] = [];
    classItems
      .filter((c) => c.status === "ACTIVE" || c.isActive === true)
      .forEach((c) => {
        if (c.id && !seen.has(c.id)) {
          seen.add(c.id);
          opts.push({ label: c.displayName || c.name, value: c.id });
        }
      });
    return opts;
  }, [classItems]);

  const { data: sessionData } = useAcademicSessionList({
    page: 1,
    pageSize: 100,
    branchId,
  });

  const sessionOptions = useMemo(
    () =>
      (sessionData?.items ?? [])
        .filter((s) => s.status === "ACTIVE")
        .map((s) => ({ label: s.name, value: s.id })),
    [sessionData],
  );

  const isEdit = !!selected;

  useEffect(() => setPage(1), [branchId]);

  const { data, isLoading, isFetching, isError, error } = useFeeStructureList({
    page,
    pageSize: PAGE_SIZE,
    branchId,
    institutionId,
    classId: filters.classId || undefined,
    isActive: filters.status === "" ? undefined : filters.status === "true",
    sessionId: filters.sessionId || undefined,
  });

  const handleFilterChange = (key: keyof typeof filters) => (value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPage(1);
  };

  const handleOpenAdd = useCallback(() => {
    setSelected(null);
    setSubmitError(null);
    setModalOpen(true);
  }, []);

  const handleOpenEdit = useCallback((row: FeeStructure) => {
    setSelected(row);
    setSubmitError(null);
    setModalOpen(true);
  }, []);

  const handleCloseModal = useCallback(() => {
    setSubmitError(null);
    setModalOpen(false);
    setSelected(null);
  }, []);

  const handleStatusToggle = useCallback(
    async (row: FeeStructure) => {
      if (row.isActive) {
        try {
          await deactivateMutation.mutateAsync(String(row.id));

          toast.success("Fee structure deactivated");
        } catch (err) {
          console.error("Failed to deactivate fee structure", err);
          toast.error("Failed to deactivate fee structure");
        }
        return;
      }
      try {
        await updateMutation.mutateAsync({
          id: String(row.id),
          payload: {
            isActive: true,
            isPublish: row.isPublish,
          },
        });
        toast.success("Fee structure activated");
      } catch (err) {
        console.error("Failed to activate fee structure", err);
        toast.error("Failed to activate fee structure");
      }
    },
    [deactivateMutation, updateMutation],
  );

  const hasFormChanged = (
    form: FeeStructureForm,
    original: FeeStructure,
  ): boolean => {
    if (form.classId !== original.classId) return true;

    const formGrace = form.gracePeriod || "";
    const origGrace = String(original.gracePeriod ?? "").trim();
    if (formGrace !== origGrace) {
      const digitsMatch = /(\d+)/.exec(origGrace);
      if (!digitsMatch || digitsMatch[1] !== formGrace) return true;
    }

    if (form.isActive !== original.isActive) return true;
    if (form.items.length !== (original.items?.length ?? 0)) return true;

    for (let i = 0; i < form.items.length; i++) {
      const f = form.items[i];
      const o = original.items[i];
      if (!o) return true;
      if (f.feeCategoryId !== o.feeCategoryId) return true;
      if ((f.frequency || "") !== (o.frequency || "")) return true;
      if (String(Number(f.occurrences)) !== String(o.occurrences)) return true;
      if (String(Number(f.feeAmount)) !== String(Number(o.feeAmount)))
        return true;
      if (f.isAllowPartialPayment !== o.isAllowPartialPayment) return true;
    }

    return false;
  };

  const handleSubmit = async (
    form: FeeStructureForm,
    original: FeeStructure | null,
    mode: "save" | "publish",
  ) => {
    try {
      setSubmitError(null);

      if (mode === "save") {
        if (original) {
          // 1. Save the updated Fee Structure (keep isPublish as true if it was already true)
          await updateMutation.mutateAsync({
            id: String(original.id),
            payload: buildUpdatePayload(form),
          });

          // 2. If the structure was already published, silently sync the new items to students
          if (original.isPublish) {
            try {
              await publishStudentFeeMutation.mutateAsync(String(original.id));
            } catch (publishErr) {
              console.error("Failed to sync new fees to students", publishErr);
              toast.warning(
                "Structure saved, but failed to sync new fees to students.",
              );
            }
          }

          toast.success("Fee structure updated successfully");
        } else {
          await createMutation.mutateAsync(buildCreatePayload(form));
          toast.success("Fee structure created successfully");
        }
        setModalOpen(false);
        setSelected(null);
        return;
      }

      setPendingPublishData({ values: form, original });
      setPublishTarget(original || ({ classId: form.classId } as FeeStructure));
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message ||
        (err as Error)?.message ||
        (original
          ? "Failed to update fee structure"
          : "Failed to create fee structure");
      setSubmitError(message);
      toast.error(message);
      throw err;
    }
  };

  const handlePublishConfirm = async () => {
    if (!pendingPublishData) return;
    const { values, original } = pendingPublishData;

    try {
      let finalId: string;

      if (original) {
        await updateMutation.mutateAsync({
          id: String(original.id),
          payload: buildUpdatePayload(values, true),
        });
        finalId = String(original.id);
      } else {
        const created = await createMutation.mutateAsync(
          buildCreatePayload(values, true),
        );
        finalId = String(created.id);
      }

      await publishStudentFeeMutation.mutateAsync(finalId);
      await publishMutation.mutateAsync(finalId);

      toast.success("Fee structure published successfully");

      setPublishTarget(null);
      setPendingPublishData(null);
      setModalOpen(false);
      setSelected(null);
    } catch (err: any) {
      console.error("Failed to publish fee structure", err);
      const message =
        err?.response?.data?.message || "Failed to publish fee structure";
      toast.error(message);
    }
  };

  const handlePublishCancel = () => {
    setPublishTarget(null);
    setPendingPublishData(null);
  };

  const columns = useMemo<Column<FeeStructure>[]>(
    () => [
      {
        key: "class",
        header: "Class / Grade",
        render: (r) => (
          <Typography sx={{ fontSize: 13, color: "#1A4277" }}>
            {r.class?.displayName || r.class?.name || "-"}
          </Typography>
        ),
      },
      {
        key: "session",
        header: "Session",
        render: (r) => (
          <Typography sx={{ fontSize: 13, color: "#1A4277" }}>
            {r.class?.academicSessionId
              ? (sessionOptions.find(
                  (s) => s.value === r.class.academicSessionId,
                )?.label ?? "-")
              : "-"}
          </Typography>
        ),
      },
      {
        key: "updatedAt",
        header: "Updated On",
        render: (r) => (
          <Typography sx={{ fontSize: 13, color: "#1A4277" }}>
            {fmtDateTime(r.updatedAt)}
          </Typography>
        ),
        nowrap: true,
      },
      {
        key: "status",
        header: "Status",
        render: (r) => (
          <StatusChip status={r.isActive ? "ACTIVE" : "INACTIVE"} />
        ),
      },
      {
        key: "publishStatus",
        header: "Publish Status",
        render: (r) =>
          r.isPublish ? (
            <Typography sx={{ fontSize: 13, color: "#1A4277" }}>
              Published
            </Typography>
          ) : (
            <Box
              sx={{
                display: "inline-flex",
                alignItems: "center",
                gap: 0.5,
                // cursor: "pointer",
                color: "#DC2626",
                fontSize: 13,
                fontWeight: 600,
                "&:hover": { textDecoration: "none" },
              }}
            >
              <ErrorOutlineOutlinedIcon sx={{ fontSize: 16 }} />
              Publish Pending
            </Box>
          ),
      },
      {
        key: "actions",
        header: "Actions",
        render: (r) => (
          <IconButton
            size="small"
            onClick={() => handleOpenEdit(r)}
            sx={{ color: "#1A4277", "&:hover": { bgcolor: "#E0E7FF" } }}
          >
            <EditOutlinedIcon fontSize="small" />
          </IconButton>
        ),
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [handleOpenEdit, handleStatusToggle, sessionOptions],
  );

  return (
    <>
      <DataTable<FeeStructure>
        title="Fee Structures"
        itemLabel="Fee Structure"
        columns={columns}
        rows={data?.items ?? []}
        getRowId={(r) => String(r.id)}
        isLoading={isLoading}
        isFetching={isFetching}
        errorMessage={
          isError
            ? (error as Error)?.message || "Failed to load fee structures"
            : null
        }
        emptyText="No fee structures found"
        page={page}
        pageSize={PAGE_SIZE}
        total={data?.meta?.total ?? 0}
        totalPages={data?.meta?.totalPages ?? 1}
        onPageChange={setPage}
        minWidth={1100}
        toolbar={
          <>
            <Select
              size="small"
              displayEmpty
              value={filters.sessionId}
              onChange={(e) =>
                handleFilterChange("sessionId")(e.target.value as string)
              }
              sx={filterSelectSx}
              renderValue={(v) =>
                v ? (
                  sessionOptions.find((s) => s.value === v)?.label
                ) : (
                  <span style={{ color: "#94A3B8" }}>Session</span>
                )
              }
            >
              <MenuItem value="">All</MenuItem>
              {sessionOptions.map((s) => (
                <MenuItem key={s.value} value={s.value}>
                  {s.label}
                </MenuItem>
              ))}
            </Select>

            <Select
              size="small"
              displayEmpty
              value={filters.status}
              onChange={(e) =>
                handleFilterChange("status")(e.target.value as string)
              }
              sx={filterSelectSx}
              renderValue={(v) =>
                v ? (
                  STATUS_OPTIONS.find((o) => o.value === v)?.label
                ) : (
                  <span style={{ color: "#94A3B8" }}>Status</span>
                )
              }
            >
              <MenuItem value="">All</MenuItem>
              {STATUS_OPTIONS.map((s) => (
                <MenuItem key={s.value} value={s.value}>
                  {s.label}
                </MenuItem>
              ))}
            </Select>

            <Select
              size="small"
              displayEmpty
              value={filters.classId}
              onChange={(e) =>
                handleFilterChange("classId")(e.target.value as string)
              }
              sx={filterSelectSx}
              renderValue={(v) =>
                v ? (
                  classOptions.find((c) => c.value === v)?.label
                ) : (
                  <span style={{ color: "#94A3B8" }}>Grade/Class</span>
                )
              }
            >
              <MenuItem value="">All</MenuItem>
              {classOptions.map((c) => (
                <MenuItem key={c.value} value={c.value}>
                  {c.label}
                </MenuItem>
              ))}
            </Select>

            <StyledMUButton
              title="+Add Fee Structure"
              bgColor="#FFA500"
              textColor="#FFFFFF"
              onClick={handleOpenAdd}
              sx={{ minWidth: 180, height: 40, fontSize: 13 }}
            />
          </>
        }
      />

      <AddFeeStructureModal
        open={modalOpen}
        feeStructure={selected}
        onClose={handleCloseModal}
        onSubmit={handleSubmit}
        branchId={branchId}
        branchType={branchType}
        institutionName={institutionName}
        errorMessage={submitError}
      />

      <PublishConfirmDialog
        open={!!publishTarget}
        onClose={handlePublishCancel}
        onConfirm={handlePublishConfirm}
        className={
          publishTarget?.class?.displayName ||
          publishTarget?.class?.name ||
          classOptions.find((c) => c.value === publishTarget?.classId)?.label ||
          "Selected Class"
        }
        institutionName={institutionName}
        isSubmitting={
          createMutation.isPending ||
          updateMutation.isPending ||
          publishMutation.isPending ||
          publishStudentFeeMutation.isPending
        }
      />
    </>
  );
}

export default FeeStructureTable;

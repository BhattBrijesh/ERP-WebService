import { useState } from "react";
import { Box, Skeleton, Alert } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import InstitutionProfileHeader from "../../../Components/InstitutionProfileHeader/InstitutionProfileHeader";
import InstitutionDetail from "../../../Components/InstitutionDetail/InstitutionDetail";
import LinkList from "../../../Components/LinkList/LinkList";
import AddBranchModal from "../../../Components/Model/AddBranch/AddBranchModel";
import { useInstitutionOverview } from "@/hooks/useInstitutionOverview";
import {
  useBranchById,
  useCreateBranch,
  useUpdateBranch,
} from "@/hooks/useBranch";
import type { BranchSubmitPayload } from "@/types/branch";
import type { RootState } from "@/store/store";

function InstitutionProfile() {
  const navigate = useNavigate();

  const institutionId = useSelector(
    (state: RootState) => state.auth.institutionId,
  );

  const {
    data,
    isLoading: isLoadingOverview,
    isError,
    error,
  } = useInstitutionOverview(institutionId ?? undefined);

  const [selectedBranchId, setSelectedBranchId] = useState<string | null>(null);
  const [isAddBranchOpen, setIsAddBranchOpen] = useState(false);
  const [editingBranchId, setEditingBranchId] = useState<string | null>(null);
  const [addBranchError, setAddBranchError] = useState<string | null>(null);

  const createBranchMutation = useCreateBranch();
  const updateBranchMutation = useUpdateBranch();

  const { data: editingBranch, isLoading: isLoadingBranch } =
    useBranchById(editingBranchId);

  // ── Loading / error gates ────────────────────────────────────
  if (isLoadingOverview) {
    return (
      <Box
        sx={{
          p: { xs: 2, sm: 3 },
          display: "flex",
          flexDirection: "column",
          gap: 2,
        }}
      >
        <Skeleton variant="rounded" height={118} />
        <Skeleton variant="rounded" height={106} />
        <Skeleton variant="rounded" height={40} />
      </Box>
    );
  }

  if (!institutionId) {
    return (
      <Box sx={{ p: { xs: 2, sm: 3 } }}>
        <Alert severity="warning">
          No institution found in your session. Please log in again.
        </Alert>
      </Box>
    );
  }

  if (isError || !data) {
    return (
      <Box sx={{ p: { xs: 2, sm: 3 } }}>
        <Alert severity="error">
          {error?.message || "Failed to load institution profile"}
        </Alert>
      </Box>
    );
  }

  // ── Data guards passed — safe to compute derived values ────────
  const defaultBranch =
    data.branches.find((b) => b.isMainBranch) ?? data.branches[0];
  const activeBranchId = selectedBranchId ?? defaultBranch?.id ?? undefined;
  const activeBranch =
    data.branches.find((b) => b.id === activeBranchId) ?? defaultBranch;

  const hasBranches = data.branches.length > 0;

  const handleImport = () => console.log("Import", activeBranchId);

  const handleAddBranch = () => {
    setAddBranchError(null);
    setEditingBranchId(null);
    setIsAddBranchOpen(true);
  };

  const handleEditBranch = () => {
    if (!activeBranchId) return;
    setAddBranchError(null);
    setEditingBranchId(activeBranchId);
    setIsAddBranchOpen(true);
  };

  const handleCloseAddBranch = () => {
    if (createBranchMutation.isPending || updateBranchMutation.isPending) {
      return;
    }
    setIsAddBranchOpen(false);
    setEditingBranchId(null);
    setAddBranchError(null);
  };

  const handleSubmitBranch = async (submitData: BranchSubmitPayload) => {
    try {
      setAddBranchError(null);
      if (submitData.mode === "create") {
        await createBranchMutation.mutateAsync(submitData.payload);
      } else {
        await updateBranchMutation.mutateAsync({
          id: submitData.id,
          payload: submitData.payload,
        });
      }
      setIsAddBranchOpen(false);
      setEditingBranchId(null);
    } catch (err: any) {
      setAddBranchError(
        err?.response?.data?.message ??
          err?.message ??
          `Failed to ${submitData.mode === "create" ? "create" : "update"} branch. Please try again.`,
      );
    }
  };

  const handleEditInstitution = () =>
    navigate(`/institution/${data.institution.id}/edit`);

  return (
    <Box sx={{ p: { xs: 2, sm: 3 }, width: "100%", boxSizing: "border-box" }}>
      <InstitutionProfileHeader
        institution={data.institution}
        branches={data.branches}
        selectedBranchId={activeBranchId}
        onBranchChange={(id) => setSelectedBranchId(id)}
        onImport={handleImport}
        onAddBranch={handleAddBranch}
        hasBranches={hasBranches}
      />

      <InstitutionDetail
        name={activeBranch?.name ?? data.institution.name}
        city={activeBranch?.city}
        status={activeBranch?.status ?? data.institution.status}
        logoUrl={data.institution?.logoUrl}
        branchType={activeBranch?.type}
        isMainBranch={activeBranch?.isMainBranch}
        onEdit={handleEditBranch}
        hasBranches={hasBranches}
        // onAddBranch={handleAddBranch}
      />

      <LinkList
        institution={data.institution}
        overview={data.overview}
        branches={data.branches}
        selectedBranchId={activeBranchId}
        selectedBranchName={activeBranch?.name}
        branchType={activeBranch?.type}
        onAddBranch={handleAddBranch}
      />

      <AddBranchModal
        open={isAddBranchOpen}
        onClose={handleCloseAddBranch}
        institutionId={data.institution.id}
        branches={data.branches.map((b) => ({
          id: b.id,
          name: b.name,
          isMainBranch: b.isMainBranch,
          type: b.type,
          board: b.board,
        }))}
        editingBranch={editingBranch ?? null}
        isLoadingBranch={!!editingBranchId && isLoadingBranch}
        onSubmit={handleSubmitBranch}
        isSubmitting={
          createBranchMutation.isPending || updateBranchMutation.isPending
        }
        errorMessage={addBranchError}
      />
    </Box>
  );
}

export default InstitutionProfile;

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  createBranch,
  getBranchById,
  getBranchList,
  updateBranch,
} from "@/api/branchApi";
import type {
  BranchListParams,
  CreateBranchPayload,
  UpdateBranchPayload,
} from "@/types/branch";

export const branchKeys = {
  all: ["branches"] as const,
  list: (params: BranchListParams) =>
    [...branchKeys.all, "list", params] as const,
  detail: (id: string) => [...branchKeys.all, "detail", id] as const,
};

export const useBranchList = (params: BranchListParams) => {
  return useQuery({
    queryKey: branchKeys.list(params),
    queryFn: () => getBranchList(params),
    enabled: !!params.institutionId,
    staleTime: 5 * 60 * 1000,
  });
};

export const useBranchById = (branchId: string | null) => {
  return useQuery({
    queryKey: branchKeys.detail(branchId ?? ""),
    queryFn: () => getBranchById(branchId!),
    enabled: !!branchId,
    staleTime: 5 * 60 * 1000,
     placeholderData: (prev) => prev,
  });
};

export const useCreateBranch = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateBranchPayload) => createBranch(payload),
    onSuccess: (_data, variables) => {
      qc.invalidateQueries({
        queryKey: ["institution", "overview", variables.institutionId],
        refetchType: "active",
      });
      qc.invalidateQueries({
        queryKey: branchKeys.all,
        refetchType: "active",
      });
    },
  });
};

export const useUpdateBranch = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateBranchPayload;
    }) => updateBranch(id, payload),
    onSuccess: (_data, variables) => {
      qc.invalidateQueries({
        queryKey: ["institution", "overview"],
        refetchType: "active",
      });
      qc.invalidateQueries({
        queryKey: branchKeys.all,
        refetchType: "active",
      });
      qc.invalidateQueries({
        queryKey: branchKeys.detail(variables.id),
        refetchType: "active",
      });
    },
  });
};
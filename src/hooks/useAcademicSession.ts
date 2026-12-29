



import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  createAcademicSession,
  getAcademicSessionList,
  updateAcademicSession,
} from "@/api/acedemicSessionApi";
import type {
  AcademicSessionListParams,
  CreateAcademicSessionPayload,
  UpdateAcademicSessionPayload,
} from "@/types/acedemicSession";

export const academicSessionKeys = {
  all: ["academicSessions"] as const,
  list: (params: AcademicSessionListParams) =>
    [...academicSessionKeys.all, "list", params] as const,
};

export const useAcademicSessionList = (params: AcademicSessionListParams) => {
  return useQuery({
    queryKey: academicSessionKeys.list(params),
    queryFn: () => getAcademicSessionList(params),
    enabled: !!params.branchId,
    staleTime: 5 * 60 * 1000,
  });
};

export const useCreateAcademicSession = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateAcademicSessionPayload) =>
      createAcademicSession(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: academicSessionKeys.all });
    },
  });
};

export const useUpdateAcademicSession = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateAcademicSessionPayload;
    }) => updateAcademicSession(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: academicSessionKeys.all });
    },
  });
};

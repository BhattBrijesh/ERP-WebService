import { apiClient } from "@/axios/axios";
import { SERVICE_URL } from "@/axios/services";
import type { ApiResponse } from "@/types/api";

const config = { baseURL: SERVICE_URL.master };

export interface ProgramTypeOption {
  label: string;
  value: string;
  type: string;
}

const normalizeProgramType = (p: any): ProgramTypeOption => ({
  label: p.name ?? p.programTypeName ?? p.displayName ?? "-",
  value: String(p.id ?? p.programTypeId),
  type: p.type ?? "SCHOOL",
});

export const fetchProgramTypes = async (
  branchType: string
): Promise<ProgramTypeOption[]> => {
  const { data } = await apiClient.get<ApiResponse<any>>(
    "/program/programTypes",
    { ...config, params: { type: branchType.toUpperCase() } }
  );

  const root = data?.data ?? data;
  const rows: any[] =
    root?.items ??
    root?.programTypes ??
    root?.rows ??
    (Array.isArray(root) ? root : []);

  return rows.map(normalizeProgramType);
};
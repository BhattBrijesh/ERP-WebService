import { apiClient } from "@/axios/axios";
import { SERVICE_URL } from "@/axios/services";
import type { ApiResponse } from "@/types/api";

const config = { baseURL: SERVICE_URL.master };

export interface SectionOption {
  label: string;
  value: string;
  type: string;
}

const normalizeSection = (s: any): SectionOption => ({
  label: s.displayName ?? s.name ?? s.sectionName ?? "-",
  value: String(s.id ?? s.sectionId),
  type: s.type ?? "SCHOOL",
});

export const fetchSections = async (
  branchType: string
): Promise<SectionOption[]> => {
  const { data } = await apiClient.get<ApiResponse<any>>(
    "/program/sections",
    { ...config, params: { type: branchType.toUpperCase() } }
  );

  const root = data?.data ?? data;
  const rows: any[] =
    root?.items ??
    root?.sections ??
    root?.rows ??
    (Array.isArray(root) ? root : []);

  return rows.map(normalizeSection);
};
import { apiClient } from "@/axios/axios";
import { SERVICE_URL } from "@/axios/services";
import type { ApiResponse } from "@/types/api";

const config = { baseURL: SERVICE_URL.master };

export interface SemesterOption {
    label: string;
    value: string;
    type: string;
}

const normalizeSemester = (s: any): SemesterOption => ({
    label: s.displayName ?? s.name ?? s.semesterName ?? "-",
    value: String(s.id ?? s.semesterId ?? s.code),
    type: s.type ?? "SCHOOL",
});

export const fetchSemesters = async (
    branchType: string
): Promise<SemesterOption[]> => {
    const { data } = await apiClient.get<ApiResponse<any>>(
        "/program/semesters",
        { ...config, params: { type: branchType.toUpperCase() } }
    );

    const root = data?.data ?? data;
    const rows: any[] =
        root?.items ??
        root?.semesters ??
        root?.rows ??
        (Array.isArray(root) ? root : []);

    return rows.map(normalizeSemester);
};
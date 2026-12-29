import { apiClient } from "@/axios/axios";
import { SERVICE_URL } from "@/axios/services";
import type { ApiResponse, Paginated } from "@/types/api";
import type {
  CreatedInstitution,
  CreateInstitutionPayload,
  InstitutionDto,
  InstitutionListParams,
  InstitutionOverviewData,
  InstitutionStat,
  UpdateInstitutionPayload,
} from "@/types/institution";
import { ENDPOINTS } from "./endpoints";

const config = { baseURL: SERVICE_URL.campus };

export const createInstitution = async (payload: CreateInstitutionPayload) => {
  const { data } = await apiClient.post<ApiResponse<CreatedInstitution>>(
    ENDPOINTS.institutions.create,
    payload,
    config
  );
  return data.data;
};

export const getInstitutions = async (params?: InstitutionListParams) => {
  const { data } = await apiClient.get<ApiResponse<Paginated<InstitutionDto>>>(
    ENDPOINTS.institutions.list,
    { ...config, params }
  );
  return data.data;
};

export const getInstitutionOverview = async (id: string) => {
  const { data } = await apiClient.get<ApiResponse<InstitutionOverviewData>>(
    ENDPOINTS.institutions.overview(id),
    config
  );
  return data.data;
};


export const toInstitutionStats = (
  overview: { ACTIVE?: number; PENDING?: number; INACTIVE?: number } = {}
): InstitutionStat[] => {
  const total = Object.values(overview).reduce((sum, n) => sum + (n ?? 0), 0);

  return [
    { key: "total", label: "Total Institutions", value: total },
    { key: "active", label: "Active", value: overview.ACTIVE ?? 0 },
    { key: "pending", label: "Pending", value: overview.PENDING ?? 0 },
    { key: "inactive", label: "Inactive", value: overview.INACTIVE ?? 0 },
  ];
};

export const getInstitutionById = async (id: string) => {
  const { data } = await apiClient.get<ApiResponse<InstitutionDto>>(
    ENDPOINTS.institutions.byId(id),
    config
  );
  return data.data;
};

export const updateInstitution = async (id: string, payload: UpdateInstitutionPayload) => {
  const { data } = await apiClient.put<ApiResponse<unknown>>(
    ENDPOINTS.institutions.update(id),
    payload,
    config
  );
  return data.data;
};

export const updateInstitutionStatus = async (id: string, status: string) => {
  const { data } = await apiClient.put<ApiResponse<unknown>>(
    ENDPOINTS.institutions.updateStatus(id),
    { status },
    config
  );
  return data.data;
};
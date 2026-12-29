import { apiClient } from "@/axios/axios";
import { SERVICE_URL } from "@/axios/services";
import type { ApiResponse } from "@/types/api";
import type {
  Branch,
  BranchListParams,
  BranchListResponse,
  CreateBranchPayload,
  UpdateBranchPayload,
} from "@/types/branch";

const config = { baseURL: SERVICE_URL.campus };

const normalizeBranch = (b: any): Branch => ({
  id: String(b.id ?? b.branchId),
  name: b.name ?? "-",
  code: b.code ?? "-",
  type: b.type ?? "-",
  board: b.board ?? "",
  contactNumber: b.contactNumber ?? "",
  countryCode: b.countryCode ?? "+91",
  email: b.email ?? "",
  address: b.address ?? "",
  city: b.city ?? "",
  state: b.state ?? "",
  pinCode: b.pinCode ?? "",
  contactPersonName: b.contactPersonName ?? "",
  contactPersonEmail: b.contactPersonEmail ?? "",
  configurationType: b.configurationType,
  sourceBranchId: b.sourceBranchId ?? "",
  isMainBranch: b.isMainBranch ?? false,
  status: b.status ?? (b.isActive === false ? "INACTIVE" : "ACTIVE"),
  institutionId: String(b.institutionId ?? ""),
  createdAt: b.createdAt,
  updatedAt: b.updatedAt,
});

export const getBranchList = async (
  params: BranchListParams
): Promise<BranchListResponse> => {
  const { institutionId, ...rest } = params;

  const { data } = await apiClient.get<ApiResponse<any>>(
    `/branches/list/${institutionId}`,
    { ...config, params: rest }
  );

  const root = data?.data ?? data;
  const rows: any[] =
    root?.items ??
    root?.branches ??
    root?.rows ??
    (Array.isArray(root) ? root : []);

  const meta = root?.meta ?? root?.pagination ?? {};
  const total = meta.total ?? meta.totalItems ?? rows.length;
  const pageSize = meta.pageSize ?? meta.limit ?? rest.pageSize ?? 10;

  return {
    items: rows.map(normalizeBranch),
    meta: {
      page: meta.page ?? rest.page ?? 1,
      pageSize,
      total,
      totalPages: meta.totalPages ?? Math.max(1, Math.ceil(total / pageSize)),
    },
  };
};

export const getBranchById = async (branchId: string): Promise<Branch> => {
  const { data } = await apiClient.get<ApiResponse<any>>(
    `/branches/get-by/${branchId}`,
    config
  );
  return normalizeBranch(data.data ?? data);
};

export const createBranch = async (payload: CreateBranchPayload) => {
  const { data } = await apiClient.post<ApiResponse<any>>(
    "/branches/create",
    payload,
    config
  );
  return data.data ?? data;
};

export const updateBranch = async (
  id: string,
  payload: UpdateBranchPayload
) => {
  const { data } = await apiClient.put<ApiResponse<any>>(
    `/branches/update/${id}`,
    payload,
    config
  );
  return data.data ?? data;
};
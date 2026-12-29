import { apiClient } from "@/axios/axios";
import { SERVICE_URL } from "@/axios/services";
import type { ApiResponse } from "@/types/api";
import type {
  CreateEmployeePayload,
  CreatedEmployee,
  EmployeeListParams,
  EmployeeListResponse,
  InstituteEmployeeListParams,
  InstituteEmployeeListResponse,
  UpdateEmployeePayload,
  UpdateEmployeeStatusPayload,
  UpdatedEmployeeStatus,
} from "@/types/employee";
import { ENDPOINTS } from "./endpoints";

const config = { baseURL: SERVICE_URL.campus };

export const createEmployee = async (payload: CreateEmployeePayload) => {
  const { data } = await apiClient.post<ApiResponse<CreatedEmployee>>(
    ENDPOINTS.employee.create,
    payload,
    config
  );
  return data.data;
};

export const getEmployeeList = async (params: EmployeeListParams) => {
  const { page, pageSize, branchId, search, role, status } = params;

  const { data } = await apiClient.get<ApiResponse<EmployeeListResponse>>(
    ENDPOINTS.employee.list,
    {
      ...config,
      params: {
        page,
        limit: pageSize,
        ...(branchId && { branchId }),
        ...(search && { search }),
        ...(role && { role }),
        ...(status && { status }),
      },
    }
  );

  return data.data;
};

export const updateEmployee = async (
  id: string,
  payload: UpdateEmployeePayload,
) => {
  const { data } = await apiClient.put<ApiResponse<CreatedEmployee>>(
    ENDPOINTS.employee.update(id),
    payload,
    config,
  );
  return data.data;
};

export const updateEmployeeStatus = async (
  id: string,
  payload: UpdateEmployeeStatusPayload,
) => {
  const { data } = await apiClient.put<ApiResponse<UpdatedEmployeeStatus>>(
    ENDPOINTS.employee.updateStatus(id),
    payload,
    config,
  );
  return data.data;
};


export const getInstituteEmployees = async (
  params: InstituteEmployeeListParams = {}
): Promise<InstituteEmployeeListResponse> => {
  const { page = 1, limit = 100, type, branchId, search } = params;

  const { data } = await apiClient.get<ApiResponse<any>>(
    ENDPOINTS.employee.allInstitute,
    {
      ...config,
      params: {
        page,
        limit,
        ...(type && { type }),
        ...(branchId && { branchId }),
        ...(search && { search }),
      },
    }
  );

  const root = data?.data ?? data;
  const rows: any[] =
    root?.items ??
    root?.employees ??
    root?.rows ??
    (Array.isArray(root) ? root : []);

  const meta = root?.meta ?? root?.pagination ?? {};
  const total = meta.total ?? meta.totalItems ?? rows.length;
  const pageSize = meta.pageSize ?? meta.limit ?? limit;

  return {
    items: rows.map((e) => ({
      id: String(e.id ?? e.employeeId),
      name: e.name ?? e.fullName ?? "-",
      email: e.email ?? "",
      phone: e.phone ?? e.contactNumber ?? "",
      type: e.type,
      role: e.role,
      status: e.status,
      branchId: e.branchId,
      branchName: e.branchName,
    })),
    meta: {
      page: meta.page ?? page,
      pageSize,
      total,
      totalPages:
        meta.totalPages ?? Math.max(1, Math.ceil(total / pageSize)),
    },
  };
};
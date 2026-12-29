import { apiClient } from "@/axios/axios";
import { SERVICE_URL } from "@/axios/services";
import type { ApiResponse } from "@/types/api";
import type {
  ClassItem,
  ClassListParams,
  ClassListResponse,
  CreateClassOrProgramPayload,
  UpdateClassOrProgramPayload,
} from "@/types/class";

const config = { baseURL: SERVICE_URL.campus };

const normalizeClass = (c: any): ClassItem => ({
  id: String(c.id ?? c.classId),
  code: c.code ?? c.classCode ?? "-",
  name: c.name ?? c.className ?? "-",
  displayName: c.displayName ?? c.name ?? "-",

  sectionId: c.sectionId ? String(c.sectionId) : "",
  sectionName: c.sectionName ?? c.section?.name ?? "-",

  programId: c.programId ? String(c.programId) : "",
  programName: c.programName ?? c.program?.name ?? "",

  streamId: c.streamId ? String(c.streamId) : "",
  streamName: c.streamName ?? c.stream?.name ?? "",

  semesterId: c.semesterId ? String(c.semesterId) : "",
  semesterName: c.semesterName ?? c.semester?.name ?? "",

  academicSessionId: c.academicSessionId ?? c.academicSession?.id ?? "",
  sessionName:
    c.academicSessionName ?? c.academicSession?.name ?? c.sessionName ?? "-",

  employeeId: c.employeeId ?? c.employee?.id ?? c.incharge?.id ?? "",
  inchargeName:
    c.employeeName ?? c.employee?.fullName ?? c.incharge?.name ?? "-",
  inchargePhone:
    c.employeePhone ?? c.employee?.phone ?? c.incharge?.phone,

  isActive: c.isActive ?? c.status === "ACTIVE",
  updatedAt: c.updatedAt,
  status: c.status ?? (c.isActive === false ? "INACTIVE" : "ACTIVE"),
  rollNumberAdded: c.rollNumberAdded === "AUTO" ? "AUTO" : "MANUAL",
  rollNumberSequence: c?.rollNumberSequence ?? ""
});

export const getClassList = async (
  params: ClassListParams
): Promise<ClassListResponse> => {
  const { data } = await apiClient.get<ApiResponse<any>>(
    "/classes/all-classes/list",
    { ...config, params }
  );

  const root = data?.data ?? data;
  const rows: any[] =
    root?.items ??
    root?.classes ??
    root?.rows ??
    (Array.isArray(root) ? root : []);

  const meta = root?.meta ?? root?.pagination ?? root ?? {};

  const page = meta.page ?? params.page;
  const pageSize = meta.pageSize ?? meta.limit ?? params.pageSize;
  const total = meta.total ?? meta.totalItems ?? rows.length;
  const totalPages =
    meta.totalPages ?? Math.max(1, Math.ceil(total / pageSize));

  return {
    items: rows.map(normalizeClass),
    meta: { page, pageSize, total, totalPages },
  };
};

export const createClass = async (payload: CreateClassOrProgramPayload) => {
  const { data } = await apiClient.post<ApiResponse<any>>(
    "/classes/create",
    payload,
    config
  );
  return data.data ?? data;
};

export const updateClass = async (
  id: string,
  payload: UpdateClassOrProgramPayload
) => {
  const { data } = await apiClient.patch<ApiResponse<any>>(
    `/classes/class/${id}`,
    payload,
    config
  );
  return data.data ?? data;
};


export const searchClasses = async (
  params: ClassListParams
): Promise<ClassListResponse> => {
  const { data } = await apiClient.get<ApiResponse<any>>(
    "/classes/search",
    { ...config, params }
  );
  return normalizeListResponse(data, params);
};


const normalizeListResponse = (
  data: any,
  params: ClassListParams
): ClassListResponse => {
  const root = data?.data ?? data;
  const rows: any[] =
    root?.items ??
    root?.classes ??
    root?.rows ??
    (Array.isArray(root) ? root : []);

  const meta = root?.meta ?? root?.pagination ?? root ?? {};

  const page = meta.page ?? params.page;
  const pageSize = meta.pageSize ?? meta.limit ?? params.pageSize;
  const total = meta.total ?? meta.totalItems ?? rows.length;
  const totalPages =
    meta.totalPages ?? Math.max(1, Math.ceil(total / pageSize));

  return {
    items: rows.map(normalizeClass),
    meta: { page, pageSize, total, totalPages },
  };
};
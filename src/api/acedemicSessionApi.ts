import { apiClient } from '@/axios/axios';
import { SERVICE_URL } from '@/axios/services';
import type { ApiResponse } from '@/types/api';
import type {
  AcademicSession,
  AcademicSessionListParams,
  AcademicSessionListResponse,
  CreateAcademicSessionPayload,
  UpdateAcademicSessionPayload,
} from '@/types/acedemicSession';

const config = { baseURL: SERVICE_URL.campus };

const toDateInput = (iso?: string) => {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
};

const normalizeAcademicSession = (s: any): AcademicSession => ({
  id: String(s.id ?? s.sessionId),
  code: s.code ?? '-',
  name: s.name ?? '-',
  startDate: toDateInput(s.startDate),
  endDate: toDateInput(s.endDate),
  description: s.description ?? '',
  isActive: s.isActive ?? s.status === 'ACTIVE',
  status: s.status ?? (s.isActive === false ? 'INACTIVE' : 'ACTIVE'),
  updatedAt: s.updatedAt,
});

export const getAcademicSessionList = async (
  params: AcademicSessionListParams,
): Promise<AcademicSessionListResponse> => {
  const { data } = await apiClient.get<ApiResponse<any>>(
    '/academic-sessions/list',
    { ...config, params },
  );

  const root = data?.data ?? data;
  const rows: any[] =
    root?.items ??
    root?.sessions ??
    root?.rows ??
    (Array.isArray(root) ? root : []);

  const meta = root?.meta ?? root?.pagination ?? {};
  const total = meta.total ?? meta.totalItems ?? rows.length;
  const pageSize = meta.pageSize ?? meta.limit ?? params.pageSize;

  return {
    items: rows.map(normalizeAcademicSession),
    meta: {
      page: meta.page ?? params.page,
      pageSize,
      total,
      totalPages: meta.totalPages ?? Math.max(1, Math.ceil(total / pageSize)),
    },
  };
};

export const createAcademicSession = async (
  payload: CreateAcademicSessionPayload,
) => {
  const { data } = await apiClient.post<ApiResponse<any>>(
    '/academic-sessions/create',
    payload,
    config,
  );
  return data.data ?? data;
};

export const updateAcademicSession = async (
  id: string,
  payload: UpdateAcademicSessionPayload,
) => {
  const { data } = await apiClient.patch<ApiResponse<any>>(
    `/academic-sessions/update/${id}`,
    payload,
    config,
  );
  return data.data ?? data;
};

import { apiClient } from '@/axios/axios';
import { SERVICE_URL } from '@/axios/services';
import type { ApiResponse } from '@/types/api';
import type {
  CreateStudentPayload,
  Student,
  StudentListParams,
  StudentListResponse,
  UpdateStudentPayload,
} from '@/types/student';

const config = { baseURL: SERVICE_URL.campus };

const normalizeStudent = (s: any): Student => ({
  id: String(s.id ?? s.studentId),
  name: s.fullName ?? s.name ?? '-',
  admissionNo: s.admissionNo ?? '-',
  rollNo: s.rollNumber ?? s.rollNo ?? '-',
  classGrade: s.className ?? s.classGrade ?? s.class?.name ?? '-',
  academicSession:
    s.academicSessionName ?? s.academicSession?.name ?? s.sessionName ?? '-',
  parentName: s.parentName ?? '-',
  dob: s.dateOfBirth ?? '-',
  gender: s.gender ?? '-',
  addressLine1: s.addressLine1 ?? '-',
  city: s.city ?? '-',
  state: s.state ?? '-',
  pincode: s.pinCode ?? '-',
  email: s.parentEmail ?? '-',
  relationship: s.relationship ?? '-',
  contactNumber: s.parentContact ?? s.contactNumber ?? '-',
  status: s.status ?? 'ACTIVE',
  classId: s.classId ?? '',
  sectionId: s.sectionId ?? s.class?.sectionId ?? s.section?.id ?? '',
  sectionName: s.sectionName ?? s.class?.sectionName ?? s.section?.name ?? '',
  academicYearId: s.academicYearId ?? s.academicSessionId ?? '',
});

export const getStudentList = async (
  params: StudentListParams,
): Promise<StudentListResponse> => {
  const { data } = await apiClient.get<ApiResponse<any>>(
    '/students/students-list',
    { ...config, params },
  );

  const root = data?.data ?? data;
  const rows: any[] =
    root?.items ??
    root?.students ??
    root?.rows ??
    (Array.isArray(root) ? root : []);

  const meta = root?.meta ?? root?.pagination ?? {};
  const total = meta.total ?? meta.totalItems ?? rows.length;
  const limit = meta.limit ?? meta.pageSize ?? params.limit;

  return {
    items: rows.map(normalizeStudent),
    meta: {
      page: meta.page ?? params.page,
      limit,
      total,
      totalPages: meta.totalPages ?? Math.max(1, Math.ceil(total / limit)),
    },
  };
};

export const createStudent = async (payload: CreateStudentPayload) => {
  const { data } = await apiClient.post<ApiResponse<any>>(
    '/students/create/students',
    payload,
    config,
  );
  return data.data ?? data;
};

export const updateStudent = async (
  id: string,
  payload: UpdateStudentPayload,
) => {
  const { data } = await apiClient.patch<ApiResponse<any>>(
    `/students/update/${id}`,
    payload,
    config,
  );
  return data.data ?? data;
};

export const updateStudentStatus = async (id: string, status: string) => {
  const { data } = await apiClient.patch<ApiResponse<any>>(
    `/students/update/${id}/status`,
    { status },
    config,
  );
  return data.data ?? data;
};

export const importStudents = async (
  branchId: string,
  file: File,
  operation: 'validate' | 'create',
) => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('operation', operation);

  const { data } = await apiClient.post<ApiResponse<any>>(
    `/students/create/${branchId}/student/upload`,
    formData,
    {
      ...config,
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    },
  );
  return data.data ?? data;
};

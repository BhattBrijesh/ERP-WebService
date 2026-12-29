export interface AcademicSession {
  id: string;
  code: string;
  name: string;
  startDate: string;
  endDate: string;
  description?: string;
  isActive?: boolean;
  status: "ACTIVE" | "CLOSED" | "UPCOMING" | string;
  updatedAt?: string;
}

export interface AcademicSessionListParams {
  page: number;
  pageSize: number;
  branchId?: string;
  search?: string;
  status?: string;
}

export interface AcademicSessionListResponse {
  items: AcademicSession[];
  meta: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}

export interface AddAcademicSessionForm {
  name: string;
  startDate: string;
  endDate: string;
  description?: string;
  isActive: boolean;
}

export interface CreateAcademicSessionPayload {
  branchId: string;
  code: string;
  name: string;
  startDate: string;
  endDate: string;
  description?: string;
  status?: string;
}

export interface UpdateAcademicSessionPayload {
  code: string;
  name: string;
  startDate: string;
  endDate: string;
  description?: string;
  status?: string;
}

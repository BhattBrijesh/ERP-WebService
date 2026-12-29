/* ---------- Payload item (create / update) ---------- */
export interface FeeStructureItemPayload {
  id?: number;
  feeCategoryId: string;
  feeCategoryName: string;
  frequency: string;
  occurrences: number;
  feeAmount: number;
  isAllowPartialPayment: boolean;
}

export interface CreateFeeStructurePayload {
  classId: string;
  gracePeriod: string | null;
  isPublish: boolean;
  isActive: boolean;
  items: FeeStructureItemPayload[];
}

export interface UpdateFeeStructurePayload {
  classId?: string;
  gracePeriod?: string | null;
  isPublish: boolean;
  isActive: boolean;
  items?: FeeStructureItemPayload[];
}

/* ---------- Response ---------- */
export interface FeeStructureItem {
  id: number;
  feeStructureId: number;
  feeCategoryId: string;
  feeCategoryName: string;
  frequency: string;
  occurrences: number;
  feeAmount: string;
  isAllowPartialPayment: boolean;
  isActive: boolean;
  isPending?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface FeeStructureClass {
  id: string;
  code: string;
  name: string;
  displayName: string;
  institutionId: string;
  branchId: string;
  academicSessionId: string;
  programId: string;
  programName: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface FeeStructure {
  id: number;
  classId: string;
  gracePeriod: string | null;
  isPublish?: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  items: FeeStructureItem[];
  class: FeeStructureClass;
}

/* ---------- List ---------- */
export interface FeeStructureListParams {
  page?: number;
  pageSize?: number;
  classId?: string;
  isActive?: boolean;
  isPublish?: boolean;
  branchId?: string;
  institutionId?: string;
  sessionId?: string;
  status?: string;
  programId?: string;
  streamId?: string;
  semesterId?: string;
}

export interface FeeStructureListResponse {
  items: FeeStructure[];
  meta: { page: number; limit: number; total: number; totalPages: number };
}

/* ---------- Form ---------- */
export interface FeeStructureItemForm {
  id?: number;
  feeCategoryId: string;
  feeCategoryName: string;
  frequency: string;
  occurrences: string;
  feeAmount: string;
  isAllowPartialPayment: boolean;
}

export interface FeeStructureForm {
  classId: string;
  gracePeriod: string;
  isPublish: boolean;
  isActive: boolean;
  items: FeeStructureItemForm[];
}

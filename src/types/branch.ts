
export type BranchType =
  | "SCHOOL"
  | "COLLEGE"
  | "UNIVERSITY"
  | "INSTITUTE"
  | "COACHING";

export type BranchBoard =
  | "CBSE"
  | "ICSE"
  | "STATE_BOARD"
  | "IB"
  | "IGCSE";

export type BranchConfigurationType =
  | "START_FROM_SCRATCH"
  | "COPY_EXISTING_BRANCH";

export type BranchStatus = "ACTIVE" | "INACTIVE";

export interface Branch {
  id: string;
  name: string;
  code: string;
  type: string;
  board: string;
  contactNumber: string;
  countryCode?: string;
  email: string;
  address?: string;
  city?: string;
  state?: string;
  pinCode?: string;
  contactPersonName?: string;
  contactPersonEmail?: string;
  configurationType?: BranchConfigurationType;
  sourceBranchId?: string | null;
  isMainBranch: boolean;
  status: BranchStatus;
  institutionId: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface BranchOption {
  id: string;
  name: string;
  isMainBranch?: boolean;
}

export interface AddBranchForm {
  name: string;
  code: string;
  type: string;
  board: string;
  contactNumber: string;
  countryCode: string;
  email: string;
  address: string;
  city: string;
  state: string;
  pinCode: string;
  contactPersonName: string;
  contactPersonEmail: string;
  configurationType: BranchConfigurationType;
  sourceBranchId: string;
  isMainBranch: boolean;
}

export interface CreateBranchPayload {
  name: string;
  code: string;
  type: string;
  board: string;
  contactNumber: string;
  countryCode: string;
  email: string;
  address: string;
  city: string;
  state: string;
  pinCode: string;
  contactPersonName: string;
  contactPersonEmail: string;
  configurationType: BranchConfigurationType;
  sourceBranchId?: string;
  isMainBranch: boolean;
  institutionId: string;
}

export interface UpdateBranchPayload {
  name: string;
  type: string;
  board: string;
  contactNumber: string;
  email: string;
  address: string;
  city: string;
  state: string;
  pinCode: string;
  contactPersonName: string;
  contactPersonEmail: string;
  configurationType: BranchConfigurationType;
  sourceBranchId?: string;
  isMainBranch: boolean;
}

export interface BranchListParams {
  institutionId: string;
  page?: number;
  pageSize?: number;
  search?: string;
}

export interface BranchListResponse {
  items: Branch[];
  meta: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}

export type BranchSubmitPayload =
  | { mode: "create"; payload: CreateBranchPayload }
  | { mode: "edit"; id: string; payload: UpdateBranchPayload };
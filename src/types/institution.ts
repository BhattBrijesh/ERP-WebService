/* ---------- Create / Update ---------- */
export interface CreateInstitutionForm {
  logo: File | null;
  name: string;
  code: string;
  contactNumber: string;
  website: string;
  email: string;
  contactName: string;
  workEmail: string;
  phone: string;
  role: string;
  isActive: boolean;
  board?: string;
  type?: string;
}

export interface CreateInstitutionPayload {
  name: string;
  code: string;
  website: string;
  email: string;
  contactNumber: string;
  contactPersonName: string;
  contactPersonEmail: string;
  contactPersonNumber: string;
  countryCode: string;
  role: string;
  logoUrl: string | null;
}

export type UpdateInstitutionPayload = Partial<CreateInstitutionPayload> & {
  status?: string;
};
export interface CreatedInstitution {
  id: string;
  name: string;
  code: string;
}

/* ---------- Core models ---------- */
// string, because the mapper does toTitleCase(dto.status)
export type InstitutionStatus = string;

export interface InstitutionBranch {
  id: string;
  name: string;
  code: string;
  type: string;
  isMainBranch: boolean;
  address?: string;
  city?: string;
  state?: string;
  status?: string;
  pinCode?: string;
  contactNumber?: string;
  email?: string;
  contactPersonName?: string;
  contactPersonEmail?: string;
  board?: string;
}

/** Raw shape returned by the API */
export interface InstitutionDto {
  id: string;
  name: string;
  code: string;
  email: string;
  website?: string;
  contactNumber?: string;
  contactPersonName?: string;
  contactPersonEmail?: string;
  contactPersonNumber?: string;
  role?: string;
  address?: string;
  city?: string;
  state?: string;
  pinCode?: string;
  logoUrl?: string | null;
  isActive: boolean;
  status?: string;
  createdAt?: string;
  updatedAt?: string;
  branches?: InstitutionBranch[];
}

/** UI model produced by institutionMappers.ts */
export interface Institution {
  id: string;
  name: string;
  code: string;
  email?: string;
  website?: string;
  logo?: string | null;
  logoUrl?: string | null;
  type?: string;
  board?: string;
  students?: number | null;
  updatedOn?: string;
  status: InstitutionStatus;
  city?: string;
  state?: string;
  branches?: InstitutionBranch[];
}

export interface InstitutionListParams {
  page?: number;
  pageSize?: number;
  search?: string;
  status?: InstitutionStatus;
  limit?: number;
}

/* ---------- Overview / stats ---------- */
export type StatKey = "total" | "active" | "inactive" | "pending";

export interface InstitutionStat {
  key: StatKey;
  label: string;
  value: number;
}

export interface InstitutionOverviewPayload {
  institution: InstitutionDto;
  branches: InstitutionBranch[];
  overview: {
    totalBranches: number;
    activeBranches: number;
    inactiveBranches: number;
    totalStudents?: string | number | null
  };
}

export type InstitutionOverviewData = InstitutionOverviewPayload;
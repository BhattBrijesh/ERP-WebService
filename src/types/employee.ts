export interface CreateEmployeePayload {
  branchId: string;
  employeeCode: string;
  biometricCode: string;
  fullName: string;
  type: string; // e.g. "TEACHER"
  designation: string;
  department: string;
  email: string;
  contactNumber: string;
  gender: string; // "MALE" | "FEMALE" | "OTHER"
  dateOfBirth: string; // "YYYY-MM-DD"
  dateOfJoining: string; // "YYYY-MM-DD"
  photoUrl?: string;
  addressLine1: string;
  city: string;
  state: string;
  pinCode: string;
  aadhaarNumber: string;
  panNumber: string;
  uanNumber?: string;
  epfNumber?: string;
  bankAccountHolderName: string;
  bankName: string;
  bankAccountNumber: string;
  bankIfscCode: string;
  bankBranchName: string;
  role: string; // auth-service role code, e.g. "ADMIN"
  countryCode: string; // e.g. "+91"
  relatedId?: string;
  isActive: boolean;
}

export interface CreatedEmployee {
  id: string;
  institutionId: string;
  branchId: string;
  employeeCode: string;
  biometricCode: string;
  fullName: string;
  designation: string;
  department: string;
  email: string;
  contactNumber: string;
  gender: string;
  dateOfBirth: string;
  dateOfJoining: string;
  status: string;
  createdAt: string;
  createdBy: string;
  branch?: {
    id: string;
    name: string;
    code: string;
    type: string;
  };
}

export interface AddEmployeeForm {
  name: string;
  code: string;
  biometricCode: string;
  designation: string;
  role: string;
  phone: string;
  email: string;
  type: string;
  department: string;
  gender: string;
  dateOfBirth: string;
  dateOfJoining: string;
  addressLine1: string;
  city: string;
  state: string;
  pinCode: string;
  aadhaarNumber: string;
  pan: string;
  uan: string;
  epfNumber: string;
  bankName: string;
  accountNumber: string;
  ifscCode: string;
  accountHolderName: string;
  bankBranchName: string;

  terminationDate: string;
  terminationReason: string;

  aadhaarCard: File | null;
  panCard: File | null;
  degree: File | null;
  isActive: boolean;
}

export interface EmployeeListParams {
  page?: number;
  pageSize?: number;
  branchId?: string;
  search?: string;
  role?: string;
  status?: string;
}

export interface EmployeeBranch {
  id: string;
  institutionId: string;
  name: string;
  code: string;
  type: string;
  isMainBranch: boolean;
  board: string | null;
  contactNumber: string;
  email: string;
  address: string;
  city: string;
  state: string;
  pinCode: string;
  contactPersonName: string;
  contactPersonEmail: string;
  configurationType: string;
  sourceBranchId: string | null;
  status: string;
  createdAt: string;
  createdBy: string;
  updatedAt: string;
  updatedBy: string;
}

export interface Employee {
  id: string;
  institutionId: string;
  branchId: string;
  employeeCode: string;
  biometricCode: string;
  fullName: string;
  type: string;
  role?: string; // modal reads employee.role
  designation: string;
  department: string;
  email: string;
  contactNumber: string;
  gender: string;
  dateOfBirth: string;
  dateOfJoining: string;
  photoUrl: string | null;
  status: string;
  addressLine1: string;
  city: string;
  state: string;
  pinCode: string;
  aadhaarNumber: string;
  terminationDate: string;
  terminationReason: string;
  panNumber: string;
  uanNumber: string;
  epfNumber: string;
  bankAccountHolderName: string;
  bankName: string;
  bankAccountNumber: string;
  bankIfscCode: string;
  bankBranchName: string;
  createdAt: string;
  createdBy: string;
  updatedAt: string;
  updatedBy: string;
  branch: EmployeeBranch;
}

export interface EmployeeListMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface EmployeeListResponse {
  items: Employee[];
  meta: EmployeeListMeta;
}

export interface UpdateEmployeePayload {
  employeeCode?: string;
  biometricCode?: string;
  fullName?: string;
  type?: string;
  designation?: string;
  department?: string;
  email?: string;
  contactNumber?: string;
  gender?: string;
  dateOfBirth?: string;
  dateOfJoining?: string;
  photoUrl?: string;
  addressLine1?: string;
  city?: string;
  state?: string;
  pinCode?: string;
  aadhaarNumber?: string;
  panNumber?: string;
  uanNumber?: string;
  epfNumber?: string;
  bankAccountHolderName?: string;
  bankName?: string;
  bankAccountNumber?: string;
  bankIfscCode?: string;
  bankBranchName?: string;
  status?: string;
  terminationDate?: string;
  terminationReason?: string;
  isActive?: boolean;
}

// Formik shape used by EditEmployeeModal
export interface EditEmployeeForm {
  name: string;
  code: string;
  biometricCode: string;
  designation: string;
  role: string;
  phone: string;
  email: string;
  type: string;
  department: string;
  gender: string;
  dateOfBirth: string;
  dateOfJoining: string;
  addressLine1: string;
  city: string;
  state: string;
  pinCode: string;
  aadhaarNumber: string;
  pan: string;
  uan: string;
  epfNumber: string;
  bankName: string;
  accountNumber: string;
  ifscCode: string;
  accountHolderName: string;
  bankBranchName: string;
  terminationDate: string;
  terminationReason: string;
  aadhaarCard: File | null;
  panCard: File | null;
  degree: File | null;
  isActive: boolean;
}

export interface UpdateEmployeeStatusPayload {
  status: "ACTIVE" | "INACTIVE";
}

export interface UpdatedEmployeeStatus {
  id: string;
  status: string;
}

/* ---------- Institute-wide employee list (for dropdowns) ---------- */

export interface InstituteEmployee {
  id: string;
  name: string;
  email: string;
  phone?: string;
  contactNumber?: string;
  type?: string;
  role?: string;
  status?: string;
  branchId?: string;
  branchName?: string;
}

export interface InstituteEmployeeListParams {
  page?: number;
  limit?: number;
  type?: string;
  branchId?: string;
  search?: string;
}

export interface InstituteEmployeeListResponse {
  items: InstituteEmployee[];
  meta: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}
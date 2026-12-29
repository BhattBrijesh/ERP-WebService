export interface Student {
  id: string;
  name: string;
  admissionNo: string;
  rollNo: string;
  classGrade: string;
  academicSession: string;
  parentName: string;
  dob: string;
  gender: string;
  addressLine1: string;
  city: string;
  state: string;
  pincode: string;
  email: string;
  relationship: string;
  contactNumber: string;
  status: string;
  classId?: string;
  sectionName?: string;
  sectionId?: string;
  academicYearId?: string;
}

export interface StudentListParams {
  page: number;
  limit: number;
  search?: string;
  status?: string;
  branchId?: string;
  branchName?: string;
  classId?: string;
  academicYearId?: string;
  sectionId?: string;
}

export interface StudentListResponse {
  items: Student[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface AddStudentForm {
  studentName: string;
  admissionNo: string;
  rollNo: string;
  dob: string;
  gender: string;
  classId: string;
  sectionId: string;
  sectionName?: string;
  academicYearId: string;
  addressLine1: string;
  city: string;
  state: string;
  pinCode: string;
  parentName: string;
  contactNumber: string;
  email: string;
  relationship: string;
  photo: File | null;
}

export interface CreateStudentPayload {
  institutionId: string;
  fullName: string;
  admissionNo: string;
  rollNumber?: string;
  admissionDate: string;
  dateOfBirth: string;
  gender: string;
  photoUrl: string | null;
  status: string;
  classId: string;
  branchId: string;
  addressLine1: string;
  city: string;
  state: string;
  pinCode: string;
  parentName: string;
  parentContact: string;
  parentEmail: string;
  relationship: string;
}

export interface UpdateStudentPayload {
  institutionId: string;
  fullName?: string;
  admissionNo?: string;
  rollNumber?: string;
  admissionDate?: string;
  dateOfBirth?: string;
  gender?: string;
  photoUrl?: string | null;
  classId?: string;
  // sectionId?: string;
  branchId?: string;
  addressLine1?: string;
  city?: string;
  state?: string;
  pinCode?: string;
  parentName?: string;
  parentContact?: string;
  parentEmail?: string;
  relationship?: string;
}

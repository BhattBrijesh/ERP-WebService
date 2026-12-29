export type CodeMode = 'AUTO' | 'MANUAL';
export interface ClassItem {
  id: string;
  code: string;
  name: string;
  displayName: string;
  sectionId?: string;
  sectionName: string;
  programId?: string;
  programName?: string;
  streamId?: string;
  streamName?: string;
  semesterId?: string;
  semesterName?: string;
  academicSessionId?: string;
  sessionName: string;
  employeeId?: string;
  inchargeName: string;
  inchargePhone?: string;
  isActive?: boolean;
  updatedAt?: string;
  rollNumberAdded: CodeMode;
  rollNumberSequence: string;
  status: string;
}

export interface ClassListParams {
  page: number;
  pageSize: number;
  branchId?: string;
  programId?: string;
  name?: string;
  academicSessionId?: string;
  employeeId?: string;
}

export interface ClassListResponse {
  items: ClassItem[];
  meta: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}

export interface AddClassForm {
  name: string;
  displayName: string;
  sectionId: string;
  academicSessionId: string;
  rollNumberAdded: CodeMode;
  rollNumberSequence: string;
  employeeId: string;
  status?: 'ACTIVE' | 'INACTIVE';
}

export interface AddClassSubmitPayload extends AddClassForm {
  nameLabel: string;
  sectionLabel: string;
}

export interface CreateClassOrProgramPayload {
  name: string;
  displayName: string;
  institutionId: string;
  branchId: string;
  academicSessionId: string;
  programId?: string;
  programName?: string;
  employeeId: string;
  streamId?: string;
  streamName?: string;
  semesterId?: string;
  semesterName?: string;
  sectionId?: string;
  sectionName?: string;
  status?: string;
  rollNumberAdded?: CodeMode;
  rollNumberSequence?: string;
}

export interface UpdateClassOrProgramPayload {
  name?: string;
  displayName?: string;
  academicSessionId?: string;
  programId?: string;
  programName?: string;
  employeeId?: string;
  streamId?: string;
  streamName?: string;
  semesterId?: string;
  semesterName?: string;
  sectionId?: string;
  sectionName?: string;
  status?: string;
  rollNumberAdded?: CodeMode;
  rollNumberSequence?: string;
}

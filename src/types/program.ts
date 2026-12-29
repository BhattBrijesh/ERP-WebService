export interface AddProgramForm {
  programName: string;
  displayName: string;
  streamId: string;
  semesterId: string;
  semesterName: string;
  academicSessionId: string;
  rollNumberAdded: "AUTO" | "MANUAL";
  employeeId: string;
  status: string;
  sectionId: string;
  section?: string;
  rollNumberSequence:string;
  programNameLabel:string;
}

export interface AddProgramSubmitPayload extends AddProgramForm {
  programNameLabel: string;
  sectionLabel?: string;
}
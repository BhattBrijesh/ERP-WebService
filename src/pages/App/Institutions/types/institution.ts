import type { InstitutionStatus } from "@/types/institution";

export interface CreateInstitutionPayload {
    name: string;
    code: string;
    website: string;
    email: string;
    contactNumber: string;
    type: string;
    board: string;
    contactPersonName: string;
    contactPersonEmail: string;
    logoUrl: string | null;
}

export interface CreatedInstitution {
    id: string;
    name: string;
    code: string;
    website: string;
    logoUrl: string | null;
    status: string;
    email: string;
    contactNumber: string;
    contactPersonName: string;
    contactPersonEmail: string;
    createdAt: string;
    updatedAt: string;
}
export interface Institution {
    id: string;
    name: string;
    logo: string | null;
    code: string;
    type: string;
    board: string;
    website: string;
    students: number | null;
    updatedOn: string;
    status: InstitutionStatus;
}
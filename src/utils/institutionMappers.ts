import type {
    CreateInstitutionForm,
    Institution,
    InstitutionDto,
    InstitutionOverviewData,
    InstitutionStat,
    InstitutionStatus,
} from "@/types/institution";
import { ADMIN_ROLE_VALUE } from "@/Constant/Institution";
import { formatDateTime, toTenDigits, toTitleCase } from "./format";

export const toInstitutionRow = (dto: InstitutionDto): Institution => ({
    id: dto.id,
    name: dto.name,
    logo: dto.logoUrl,
    code: dto.code,
    website: dto.website ?? "-",
    students: null,
    updatedOn: formatDateTime(dto.updatedAt),
    status: toTitleCase(dto.status) as InstitutionStatus,
});

export const mapOverviewToStats = (
    data: InstitutionOverviewData,
): InstitutionStat[] => {
    const { totalBranches, activeBranches, inactiveBranches } = data.overview;

    return [
        { key: "total", label: "Total Branches", value: totalBranches },
        { key: "active", label: "Active", value: activeBranches },
        {
            key: "pending",
            label: "Pending",
            value: Math.max(0, totalBranches - activeBranches - inactiveBranches),
        },
        { key: "inactive", label: "Inactive", value: inactiveBranches },
    ];
};

export const toInstitutionFormValues = (
    dto: InstitutionDto,
): CreateInstitutionForm => ({
    logo: null,
    name: dto.name ?? "",
    code: dto.code ?? "",
    contactNumber: toTenDigits(dto.contactNumber),
    website: dto.website ?? "",
    email: dto.email ?? "",
    contactName: dto.contactPersonName ?? "",
    workEmail: dto.contactPersonEmail ?? "",
    phone: toTenDigits(dto.contactPersonNumber),
    role: dto.role ?? ADMIN_ROLE_VALUE,
    isActive: (dto.status ?? "").toUpperCase() === "ACTIVE",
});
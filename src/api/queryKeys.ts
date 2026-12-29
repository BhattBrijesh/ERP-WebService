import type { InstitutionListParams } from "@/types/institution";
import type { EmployeeListParams, InstituteEmployeeListParams } from "@/types/employee";
import type { BankDetailListParams } from "@/types/bankDetail";
import type { FeeStructureListParams } from "@/types/feeStructure";

export const queryKeys = {
  master: {
    boards: ["master", "boards"] as const,
    institutionTypes: ["master", "institutionTypes"] as const,
    roles: ["master", "roles"] as const,
    designation: ["master", "designation"] as const,
    banks: ["master", "banks"] as const,
    bankAccountTypes: ["master", "bankAccountTypes"] as const,
    feeCategories: ["master", "feeCategories"] as const,
    gracePeriods: ["master", "gracePeriods"] as const,
    paymentPlans: ["master", "paymentPlans"] as const,
  },
  institutions: {
    all: ["institutions"] as const,
    list: (params: InstitutionListParams) =>
      ["institutions", "list", params] as const,
    overview: (id: string) => ["institutions", "overview", id] as const,
    detail: (id: string) => ["institutions", "detail", id] as const,
  },
  employee: {
    all: ["employees"] as const,
    list: (params: EmployeeListParams) =>
      ["employees", "list", params] as const,
    detail: (id: string) => ["employees", "detail", id] as const,
    instituteAll: (params?: InstituteEmployeeListParams) =>
      ["employees", "instituteAll", params] as const,
  },
  bankDetail: {
    all: ["bankDetails"] as const,
    list: (params: BankDetailListParams) =>
      ["bankDetails", "list", params] as const,
    detail: (id: string) => ["bankDetails", "detail", id] as const,
  },
  feeStructure: {
    all: ["feeStructures"] as const,
    list: (params: FeeStructureListParams) =>
      ["feeStructures", "list", params] as const,
    detail: (id: string) => ["feeStructures", "detail", id] as const,
  },
};
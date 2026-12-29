export interface FeeCategoryRef {
  feeCategoryId: number;
  feeCategoryName: string;
}

export interface CreateBankDetailPayload {
  bankNameId: string;
  bankName: string;
  accountNumber: string;
  ifscCode: string;
  accountTypeId: string;
  accountType: string;
  accountHolderName: string;
  institutionId: string;
  branchId: string;
  isPrimary?: boolean;
  isActive?: boolean;
  feeCategories: { feeCategoryId: string; feeCategoryName: string }[];
}

export interface UpdateBankDetailPayload {
  bankNameId?: string;
  accountNumber?: string;
  bankName?: string;
  ifscCode?: string;
  accountTypeId?: string;
  accountType?: string;
  accountHolderName?: string;
  isPrimary?: boolean;
  isActive?: boolean;
  feeCategories?: { feeCategoryId: string; feeCategoryName: string }[];
}

export interface BankDetail {
  id: number;
  institutionId: string;
  branchId: string;
  bankNameId: number;
  bankName: string;
  accountNumber: string;
  ifscCode: string;
  accountTypeId: number;
  accountType: string;
  accountHolderName: string;
  isPrimary: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  feeCategories: {
    id: number;
    bankAccountId: number;
    feeCategoryId: number;
    feeCategoryName: string;
  }[];
}

export interface BankDetailForm {
  bankNameId: string;
  bankName: string;
  accountNumber: string;
  ifscCode: string;
  accountTypeId: string;
  accountType: string;
  accountHolderName: string;
  isPrimary: boolean;
  isActive: boolean;
  feeCategoryIds: string[];
}

export interface BankDetailListParams {
  page?: number;
  bankId?: number | string;
  pageSize?: number;
  institutionId?: string;
  branchId?: string;
  bankName?: string;
  accountType?: string;
  isPrimary?: boolean;
  isActive?: boolean;
}

export interface BankDetailListResponse {
  items: BankDetail[];
  meta: { page: number; limit: number; total: number; totalPages: number };
}

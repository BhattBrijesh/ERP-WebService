import type { BankDetailForm } from "@/types/bankDetail";

export const EMPTY_BANK_DETAIL_FORM: BankDetailForm = {
    bankNameId: "",
    bankName: "",
    accountNumber: "",
    ifscCode: "",
    accountTypeId: "",
    accountType: "",
    accountHolderName: "",
    isPrimary: false,
    isActive: true,
    feeCategoryIds: [],
};
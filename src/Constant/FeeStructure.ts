import type { FeeStructureForm } from "@/types/feeStructure";

export const STATUS_OPTIONS = [
    { label: "Active", value: "true" },
    { label: "Inactive", value: "false" },
];

export const PUBLISH_STATUS_OPTIONS = [
    { label: "Published", value: "true" },
    { label: "Publish Pending", value: "false" },
];

export const EMPTY_ITEM_ROW = {
    feeCategoryId: "",
    feeCategoryName: "",
    frequency: "" as const,
    occurrences: "",
    feeAmount: "",
    isAllowPartialPayment: true,
};

export const EMPTY_FEE_STRUCTURE_FORM: FeeStructureForm = {
    classId: "",
    gracePeriod: "",
    isPublish: false,
    isActive: true,
    items: [{ ...EMPTY_ITEM_ROW }],
};

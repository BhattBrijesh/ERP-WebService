import * as Yup from "yup";

const itemSchema = Yup.object({
    feeCategoryId: Yup.string().required("Fee category is required"),
    feeCategoryName: Yup.string().required(),
    frequency: Yup.string().required("Frequency is required"),
    occurrences: Yup.number()
        .typeError("Occurrences must be a number")
        .integer("Occurrences must be a whole number")
        .positive("Occurrences must be positive")
        .required("Occurrences is required"),
    feeAmount: Yup.number()
        .typeError("Fee amount must be a number")
        .positive("Fee amount must be positive")
        .required("Fee amount is required"),
    isAllowPartialPayment: Yup.boolean(),
});

const itemsValidation = Yup.array()
    .of(itemSchema)
    .min(1, "At least one fee category item is required")
    .test(
        "unique-fee-category",
        "Each fee category can appear only once",
        (items) => {
            if (!items) return true;
            const ids = items.map((i) => i?.feeCategoryId).filter(Boolean);
            return ids.length === new Set(ids).size;
        }
    );


export const addSchoolFeeStructureSchema = Yup.object({
    classId: Yup.string().required("Class / Grade is required"),
    gracePeriod: Yup.string().nullable(),
    isPublish: Yup.boolean(),
    isActive: Yup.boolean(),
    items: itemsValidation,
});


export const addCollegeFeeStructureSchema = Yup.object({
    classId: Yup.string().required("Program is required"),
    gracePeriod: Yup.string().nullable(),
    isPublish: Yup.boolean(),
    isActive: Yup.boolean(),
    items: itemsValidation,
});

/* Edit reuses the same schemas */
export const editSchoolFeeStructureSchema = addSchoolFeeStructureSchema;
export const editCollegeFeeStructureSchema = addCollegeFeeStructureSchema;
import * as Yup from 'yup';

const DIGITS = /^\d+$/;
const ALNUM = /^[A-Za-z0-9]+$/;

const text = (label: string, max: number) =>
  Yup.string()
    .trim()
    .required(`${label} is required`)
    .max(max, `${label} cannot be more than ${max} characters`);

const digitsRange = (label: string, min: number, max: number) =>
  Yup.string()
    .trim()
    .required(`${label} is required`)
    .matches(DIGITS, {
      message: `${label} can contain digits only`,
      excludeEmptyString: true,
    })
    .test(
      'range-length',
      `${label} must be between ${min} and ${max} digits`,
      (v) => !v || (v.length >= min && v.length <= max),
    );

const exactAlnum = (label: string, length: number, example: string) =>
  Yup.string()
    .trim()
    .required(`${label} is required`)
    .matches(ALNUM, {
      message: `${label} can contain letters and numbers only`,
      excludeEmptyString: true,
    })
    .test(
      'exact-length',
      `${label} must be exactly ${length} characters (e.g. ${example})`,
      (v) => !v || v.length === length,
    );

const accountHolderName = Yup.string()
  .trim()
  .required('Account holder name is required')
  .max(50, 'Account holder name cannot exceed 50 characters')
  .matches(
    /^[A-Za-z]+(?:[ .'-][A-Za-z]+)*$/,
    'Please enter a valid account holder name',
  );

export const addBankDetailSchema = Yup.object({
  bankNameId: Yup.string().required('Bank name is required'),
  bankName: Yup.string().required(),
  accountNumber: digitsRange('Account number', 9, 18),
  ifscCode: exactAlnum('IFSC code', 11, 'HDFC0001234'),
  accountTypeId: Yup.string().required('Account type is required'),
  accountType: Yup.string().required(),
  accountHolderName: accountHolderName,
  isPrimary: Yup.boolean(),
  isActive: Yup.boolean(),
  feeCategoryIds: Yup.array()
    .of(Yup.string())
    .min(1, 'At least one fee category is required'),
});

export const editBankDetailSchema = Yup.object({
  bankNameId: Yup.string(),
  bankName: Yup.string(),
  accountNumber: digitsRange('Account number', 6, 30),
  ifscCode: exactAlnum('IFSC code', 11, 'HDFC0001234'),
  accountTypeId: Yup.string(),
  accountType: Yup.string(),
  accountHolderName: text('Account holder name', 150),
  isPrimary: Yup.boolean(),
  isActive: Yup.boolean(),
  feeCategoryIds: Yup.array().of(Yup.string()),
});

import * as Yup from "yup";
import dayjs from "dayjs";
import customParseFormat from "dayjs/plugin/customParseFormat";

const DIGITS = /^\d+$/;
const ALNUM = /^[A-Za-z0-9]+$/;

// const today = () => dayjs().format('YYYY-MM-DD');

/** Required text with a max length (backend maxLength). */
const text = (label: string, max: number) =>
  Yup.string()
    .trim()
    .required(`${label} is required`)
    .max(max, `${label} cannot be more than ${max} characters`);

/** Required digits-only field with exact length. */
const exactDigits = (label: string, length: number) =>
  Yup.string()
    .trim()
    .required(`${label} is required`)
    .matches(DIGITS, {
      message: `${label} can contain digits only (no letters or special characters)`,
      excludeEmptyString: true,
    })
    .test(
      "exact-length",
      `${label} must be exactly ${length} digits`,
      (v) => !v || v.length === length,
    );

/** Optional digits-only field with min/max length. */
const digitsRange = (label: string, min: number, max: number) =>
  Yup.string()
    .trim()
    .required()
    .matches(DIGITS, {
      message: `${label} can contain digits only (no letters or special characters)`,
      excludeEmptyString: true,
    })
    .test(
      "range-length",
      `${label} must be between ${min} and ${max} digits`,
      (v) => !v || (v.length >= min && v.length <= max),
    );

/** Required alphanumeric field (letters + digits) with exact length. */
const exactAlnum = (label: string, length: number, example: string) =>
  Yup.string()
    .trim()
    .required(`${label} is required`)
    .matches(ALNUM, {
      message: `${label} can contain letters and numbers only (no special characters)`,
      excludeEmptyString: true,
    })
    .test(
      "exact-length",
      `${label} must be exactly ${length} characters (e.g. ${example})`,
      (v) => !v || v.length === length,
    );

/** Optional alphanumeric field with exact length. */
const optionalExactAlnum = (label: string, length: number, example: string) =>
  Yup.string()
    .trim()
    .required()
    .matches(ALNUM, {
      message: `${label} can contain letters and numbers only (no special characters)`,
      excludeEmptyString: true,
    })
    .test(
      "exact-length",
      `${label} must be exactly ${length} characters (e.g. ${example})`,
      (v) => !v || v.length === length,
    );

/** Optional alphanumeric field with max length. */
const optionalAlnumMax = (label: string, max: number) =>
  Yup.string()
    .trim()
    .optional()
    .matches(ALNUM, {
      message: `${label} can contain letters and numbers only (no special characters)`,
      excludeEmptyString: true,
    })
    .max(max, `${label} cannot be more than ${max} characters`);

const email = Yup.string()
  .trim()
  .required("Email is required")
  .email("Enter a valid email address (e.g. name@school.com)")
  .max(150, "Email cannot be more than 150 characters");

const today = () => dayjs().startOf("day");

const dateOfBirth = Yup.string()
  .required()
  .test("dob-valid", "Please enter a valid date of birth", (v) => {
    if (!v) return true;

    return dayjs(v, "YYYY-MM-DD", true).isValid();
  })
  .test("dob-not-future", "Date of birth cannot be in the future", (v) => {
    if (!v) return true;

    return dayjs(v).isBefore(today()) || dayjs(v).isSame(today(), "day");
  });

dayjs.extend(customParseFormat);

const dateOfJoining = Yup.string()
  .required()
  .test(
    "doj-valid",
    "Please enter a valid date of joining",
    (v) => !v || dayjs(v, "YYYY-MM-DD", true).isValid(),
  )
  .test(
    "doj-after-dob",
    "Date of joining cannot be before the date of birth",
    (v, ctx) => {
      const dob = ctx.parent?.dateOfBirth as string | undefined;

      if (!v || !dob) return true;

      const joiningDate = dayjs(v, "YYYY-MM-DD", true);
      const birthDate = dayjs(dob, "YYYY-MM-DD", true);

      if (!joiningDate.isValid() || !birthDate.isValid()) return true;

      return !joiningDate.isBefore(birthDate, "day");
    },
  )
  .test(
    "employee-minimum-age",
    "Employee must be at least 18 years old on the date of joining",
    (v, ctx) => {
      const dob = ctx.parent?.dateOfBirth as string | undefined;

      if (!v || !dob) return true;

      const joiningDate = dayjs(v, "YYYY-MM-DD", true);
      const birthDate = dayjs(dob, "YYYY-MM-DD", true);

      if (!joiningDate.isValid() || !birthDate.isValid()) return true;

      return joiningDate.diff(birthDate, "year") >= 18;
    },
  );

const panValidation = Yup.string()
  .transform((value) => value?.trim().toUpperCase())
  .matches(
    /^[A-Z]{3}[PCHFATBLJG][A-Z][0-9]{4}[A-Z]$/,
    "Please enter a valid PAN number (e.g., ABCDE1234F)",
  )
  .required();

const pinCode = Yup.string()
  .matches(/^[1-9][0-9]{5}$/, "Please enter a valid 6-digit PIN code")
  .required();

const accountHolderName = Yup.string()
  .trim()
  .required("Account holder name is required")
  .max(50, "Account holder name cannot exceed 50 characters")
  .matches(
    /^[A-Za-z]+(?:[ .'-][A-Za-z]+)*$/,
    "Please enter a valid account holder name",
  );

/* ------------------------------------------------------------------ */

export const addEmployeeSchema = Yup.object({
  name: Yup.string()
    .trim()
    .matches(/^[A-Za-z]+(?: [A-Za-z]+)*$/, "Name can only contain alphabets")
    .required("Employee name is required"),
  gender: Yup.string().required("Gender is required"),
  dateOfBirth,
  dateOfJoining,
  code: text("Employee code", 30),
  biometricCode: text("Biometric code", 30),
  department: text("Department", 50),
  designation: text("Designation", 50),
  role: Yup.string().required("Role is required"),
  phone: exactDigits("Phone number", 10),
  email,

  aadhaarNumber: exactDigits("Aadhaar number", 12),
  pan: panValidation,
  uan: exactDigits("UAN", 12),
  epfNumber: optionalAlnumMax("EPF number", 20).required(
    "ERF Number is required",
  ),

  addressLine1: text("Address", 100),
  city: text("City", 50),
  state: text("State", 50),
  pinCode: pinCode,

  bankName: text("Bank name", 50),
  accountNumber: digitsRange("Account number", 9, 20),
  ifscCode: optionalExactAlnum("IFSC code", 11, "SBIN0001234"),
  accountHolderName: accountHolderName,
  bankBranchName: text("Bank branch name", 50),
});

export const editEmployeeSchema = Yup.object({
  name: Yup.string()
    .trim()
    .matches(/^[A-Za-z]+(?: [A-Za-z]+)*$/, "Name can only contain alphabets")
    .required("Employee name is required"),
  code: text("Employee code", 30),
  biometricCode: text("Biometric code", 30),
  designation: text("Designation", 50),
  // Role is not part of the update payload.
  role: Yup.string(),
  department: text("Department", 50),

  phone: exactDigits("Phone number", 10),
  email,

  aadhaarNumber: exactDigits("Aadhaar number", 12),
  pan: panValidation,
  uan: exactDigits("UAN", 12),
  epfNumber: optionalAlnumMax("EPF number", 20),

  addressLine1: text("Address", 100),
  city: text("City", 50),
  state: text("State", 50),
  pinCode: pinCode,

  bankName: text("Bank name", 50),
  accountNumber: digitsRange("Account number", 9, 20),
  ifscCode: optionalExactAlnum("IFSC code", 11, "SBIN0001234"),
  accountHolderName: accountHolderName,
  bankBranchName: text("Bank branch name", 50),

  terminationDate: Yup.string()
    .optional()
    .test(
      "date-required-with-reason",
      "Termination date is required when a reason is entered",
      (v, ctx) => !!v || !ctx.parent?.terminationReason?.trim(),
    )
    .test(
      "after-joining",
      "Termination date cannot be before the date of joining",
      (v, ctx) => {
        const doj = ctx.parent?.dateOfJoining as string | undefined;
        return !v || !doj || v >= doj;
      },
    ),
  terminationReason: Yup.string()
    .trim()
    .optional()
    .max(500, "Termination reason cannot be more than 500 characters")
    .test(
      "reason-required-with-date",
      "Termination reason is required when a termination date is set",
      (v, ctx) => !!v?.trim() || !ctx.parent?.terminationDate,
    ),
});

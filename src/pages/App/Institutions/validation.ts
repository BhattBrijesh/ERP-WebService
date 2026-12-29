import * as Yup from "yup";

const MAX = 50;
const maxMsg = (label: string) => `${label} must be ${MAX} characters or less`;

export const createInstitutionSchema = Yup.object({
  name: Yup.string()
    .trim()
    .max(MAX, maxMsg("Institution name"))
    .required("Institution name is required"),
  code: Yup.string()
    .trim()
    .max(MAX, maxMsg("Institution code"))
    .required("Institution code is required"),
  contactNumber: Yup.string()
    .matches(/^\d{10}$/, "Enter a valid 10 digit phone number")
    .required("Contact number is required"),

  website: Yup.string()
    .trim()
    .max(MAX, maxMsg("Website name"))
    .matches(
      /^(https?:\/\/)?([\w-]+\.)+[\w-]{2,}(\/.*)?$/i,
      "Enter a valid website",
    )
    .required("Website is required"),
  email: Yup.string()
    .trim()
    .max(MAX, maxMsg("Email address"))
    .email("Enter a valid email")
    .required("Email address is required"),
  contactName: Yup.string()
    .trim()
    .required("Contact person name is required")
    .max(MAX, maxMsg("Contact person name"))

    .matches(
      /^[A-Za-z]+(?: [A-Za-z]+)*$/,
      "Contact person name can only contain alphabets",
    )
    .required("Contact person name is required"),

  workEmail: Yup.string()
    .trim()
    .email("Enter a valid email")
    .required("Work email is required")
    .max(MAX, maxMsg("Work emai")),
  phone: Yup.string()
    .matches(/^\d{10}$/, "Enter a 10 digit phone number")
    .required("Phone number is required"),
  role: Yup.string().required("User role is required"),
});

export const editInstitutionSchema = createInstitutionSchema.shape({
  name: Yup.string()
    .trim()
    .max(MAX, maxMsg("Institution name"))
    .required("Institution name is required"),
  code: Yup.string()
    .trim()
    .max(MAX, maxMsg("Institution code"))
    .required("Institution code is required"),
  website: Yup.string()
    .trim()
    .matches(
      /^(https?:\/\/)?([\w-]+\.)+[\w-]{2,}(\/.*)?$/i,
      "Enter a valid website",
    )
    .required("Website is required"),
  role: Yup.string(),

  contactNumber: Yup.string()
    .matches(/^\d{10}$/, "Enter a valid 10 digit phone number")
    .required("Contact number is required"),
  phone: Yup.string()
    .notRequired()
    .transform((v) => (v === "" ? undefined : v))
    .matches(/^\d{10}$/, "Enter a 10 digit phone number")
    .nullable(),
});

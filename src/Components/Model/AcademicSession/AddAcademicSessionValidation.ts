import * as Yup from "yup";

export const addAcademicSessionValidationSchema = Yup.object().shape({
  name: Yup.string().required("Academic session name is required"),
  startDate: Yup.date().required("Start date is required").nullable(),
  endDate: Yup.date()
    .required("End date is required")
    .min(Yup.ref("startDate"), "End date must be after start date")
    .nullable(),
  description: Yup.string().max(500, "Description cannot exceed 500 characters"),
  isActive: Yup.boolean(),
});
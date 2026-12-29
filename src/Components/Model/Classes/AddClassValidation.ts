
import * as Yup from "yup";

export const addClassValidationSchema = Yup.object().shape({
  name: Yup.string().required("Class name is required"),
  displayName: Yup.string().required("Display name is required"),
  sectionId: Yup.string().required("Section is required"),
  academicSessionId: Yup.string().required("Academic session is required"),
  rollNumberAdded: Yup.string()
    .oneOf(["AUTO", "MANUAL"])
    .required("Roll number mode is required"),
  rollNumberSequence: Yup.string().when("rollNumberAdded", {
    is: "AUTO",
    then: (schema) =>
      schema
        .required("Roll number sequence is required")
        .matches(/^\d+$/, "Roll number sequence must be a valid integer"),
    otherwise: (schema) => schema.notRequired().nullable(),
  }),
  employeeId: Yup.string().required("Class incharge is required"),
  isActive: Yup.boolean(),
});
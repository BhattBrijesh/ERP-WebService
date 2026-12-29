import * as Yup from "yup";

export const addProgramValidationSchema = Yup.object().shape({
  programName: Yup.string().required("Class/Program name is required"),
  displayName: Yup.string().required("Display name is required"),
  streamId: Yup.string().required("Stream is required"),
  semesterId: Yup.string().required("Semester is required"),
  semesterName: Yup.string().optional(),
  sectionId: Yup.string().required("Section is required"),
  section: Yup.string().optional(),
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
  employeeId: Yup.string().required("Program incharge is required"),
  status: Yup.string().oneOf(["ACTIVE", "INACTIVE"]),
});
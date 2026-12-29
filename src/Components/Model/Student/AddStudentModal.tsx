import { useRef, useState, useMemo, useEffect } from "react";
import {
  Box,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Button,
  Grid,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import CloudUploadOutlinedIcon from "@mui/icons-material/CloudUploadOutlined";
import { useFormik, type FormikHelpers } from "formik";
import type { AddStudentForm, Student } from "@/types/student";

import FormInput from "@/Components/ui/FormInput";
import FormSelect from "@/Components/ui/FormSelect";
import { addStudentValidationSchema } from "./AddStudentValidation";
import { useClassList } from "@/hooks/useClass";
import FormDatePicker from "@/Components/ui/FormDatePicker";
import dayjs from "dayjs";
import { useStates } from "@/hooks/useMaster";

// Input mask: keep digits only, limit length
const digitsOnly = (max: number) => (v: string) =>
  v.replace(/\D/g, "").slice(0, max);

const COLORS = {
  border: "#E2E8F0",
  borderHover: "#CBD5E1",
  focus: "#F59E0B",
  error: "#EF4444",
  text: "#1E293B",
  placeholder: "#94A3B8",
  disabledBg: "#F8FAFC",
};

const inputSx = {
  "& .MuiOutlinedInput-root": {
    height: 42,
    borderRadius: "8px",
    backgroundColor: "#fff",
    fontSize: 14,
    color: COLORS.text,
    "& fieldset": { borderColor: COLORS.border },
    "&:hover fieldset": { borderColor: COLORS.borderHover },
    "&.Mui-focused fieldset": { borderColor: COLORS.focus, borderWidth: 1 },
    "&.Mui-error fieldset": { borderColor: COLORS.error },
    "&.Mui-disabled": { backgroundColor: COLORS.disabledBg },
  },
  "& .MuiOutlinedInput-input::placeholder": {
    color: COLORS.placeholder,
    opacity: 1,
  },
};

const selectSx = {
  height: 42,
  borderRadius: "8px",
  backgroundColor: "#fff",
  fontSize: 14,
  color: COLORS.text,
  "& .MuiOutlinedInput-notchedOutline": { borderColor: COLORS.border },
  "&:hover .MuiOutlinedInput-notchedOutline": {
    borderColor: COLORS.borderHover,
  },
  "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
    borderColor: COLORS.focus,
    borderWidth: 1,
  },
  "&.Mui-error .MuiOutlinedInput-notchedOutline": {
    borderColor: COLORS.error,
  },
};

const GENDER_OPTIONS = [
  { label: "Male", value: "MALE" },
  { label: "Female", value: "FEMALE" },
  { label: "Other", value: "OTHER" },
];

const RELATIONSHIP_OPTIONS = [
  { label: "Mother", value: "Mother" },
  { label: "Father", value: "Father" },
  { label: "Guardian", value: "Guardian" },
];

interface Props {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: AddStudentForm) => void | Promise<void>;
  isSubmitting?: boolean;
  errorMessage?: string | null;
  branchId?: string;
  editingStudent?: Student | null;
}

const DEFAULTS: AddStudentForm = {
  studentName: "",
  admissionNo: "",
  rollNo: "",
  dob: "",
  gender: "",
  classId: "",
  sectionId: "",
  academicYearId: "",
  addressLine1: "",
  city: "",
  state: "",
  pinCode: "",
  parentName: "",
  contactNumber: "",
  email: "",
  relationship: "",
  photo: null,
};

const buildInitialValues = (
  editingStudent?: Student | null,
): AddStudentForm => {
  if (!editingStudent) return DEFAULTS;
  return {
    classId: editingStudent.classId ?? "",
    sectionId: editingStudent.sectionId ?? "",
    sectionName: editingStudent.sectionName ?? "",
    studentName: editingStudent.name ?? "",
    admissionNo: editingStudent.admissionNo ?? "",
    rollNo: editingStudent.rollNo ?? "",
    dob: editingStudent.dob ? editingStudent.dob.slice(0, 10) : "",
    gender: (editingStudent.gender ?? "").toUpperCase(),
    addressLine1: editingStudent.addressLine1 ?? "",
    city: editingStudent.city ?? "",
    state: editingStudent.state ?? "",
    pinCode: editingStudent.pincode ?? "",
    parentName: editingStudent.parentName ?? "",
    contactNumber: editingStudent.contactNumber ?? "",
    email: editingStudent.email ?? "",
    relationship: editingStudent.relationship
      ? editingStudent.relationship.charAt(0).toUpperCase() +
        editingStudent.relationship.slice(1).toLowerCase()
      : "",
    photo: null,
    academicYearId: editingStudent.academicYearId ?? "",
  };
};

function AddStudentModal({
  open,
  onClose,
  onSubmit,
  isSubmitting,
  errorMessage,
  branchId,
  editingStudent,
}: Props) {
  const isEdit = !!editingStudent;

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [isRollNoAuto, setIsRollNoAuto] = useState(false);

  const { data: classListData, isLoading: loadingClasses } = useClassList({
    page: 1,
    pageSize: 100,
    branchId,
  });

  const classItems = classListData?.items ?? [];

  const activeClassItems = useMemo(
    () =>
      classItems.filter((c) => c.status === "ACTIVE" || c.isActive === true),
    [classItems],
  );

  const initialValues = useMemo<AddStudentForm>(() => {
    const base = { ...buildInitialValues(editingStudent) };
    if (editingStudent && !base.sectionId) {
      const match = activeClassItems.find(
        (c) =>
          c.id === editingStudent.classId &&
          c.sectionName === editingStudent.sectionName,
      );
      if (match?.sectionId) base.sectionId = match.sectionId;
    }
    return base;
  }, [editingStudent, activeClassItems]);

  const classOptions = useMemo(() => {
    const seen = new Set<string>();
    const opts: { label: string; value: string }[] = [];
    activeClassItems.forEach((c) => {
      if (c.id && !seen.has(c.id)) {
        seen.add(c.id);
        opts.push({ label: c.displayName || c.name, value: c.id });
      }
    });

    if (
      editingStudent?.classId &&
      !opts.some((o) => o.value === editingStudent.classId)
    ) {
      opts.unshift({
        label: editingStudent.classGrade ?? editingStudent.classId,
        value: editingStudent.classId,
      });
    }

    return opts;
  }, [activeClassItems, editingStudent]);

  const sectionOptions = useMemo(() => {
    const seen = new Set<string>();
    const opts: { label: string; value: string }[] = [];
    activeClassItems.forEach((c) => {
      if (c.sectionId && !seen.has(c.sectionId)) {
        seen.add(c.sectionId);
        opts.push({ label: c.sectionName, value: c.sectionId });
      }
    });

    if (
      editingStudent?.sectionId &&
      !opts.some((o) => o.value === editingStudent.sectionId)
    ) {
      const studentClass = activeClassItems.find(
        (item) => item.id === editingStudent?.classId,
      );

      opts.unshift({
        label:
          editingStudent.sectionName ??
          studentClass?.sectionName ??
          "Unknown section",
        value: editingStudent.sectionId,
      });
    }
    return opts;
  }, [activeClassItems, editingStudent]);

  const handleFormikSubmit = async (
    values: AddStudentForm,
    { resetForm }: FormikHelpers<AddStudentForm>,
  ) => {
    await onSubmit(values);
    resetForm();
    setPhotoPreview(null);
  };

  const formik = useFormik<AddStudentForm>({
    initialValues,
    enableReinitialize: true,
    validationSchema: addStudentValidationSchema(isRollNoAuto),
    onSubmit: handleFormikSubmit,
  });

  // ===== States (dropdown) =====
  const { data: stateList = [], isLoading: loadingStates } = useStates("IN");

  const stateOptions = useMemo(
    () => stateList.map((s) => ({ label: s.name, value: s.name })),
    [stateList],
  );

  useEffect(() => {
    const { classId, sectionId } = formik.values;

    if (!classId || !sectionId) {
      setIsRollNoAuto(false);
      return;
    }

    const selected = activeClassItems.find(
      (c) => c.id === classId && c.sectionId === sectionId,
    );

    setIsRollNoAuto(selected?.rollNumberAdded === "AUTO");
  }, [activeClassItems, formik.values.classId, formik.values.sectionId]);

  const handleClose = () => {
    formik.resetForm();
    setPhotoPreview(null);
    onClose();
  };

  const handlePhotoClick = () => fileInputRef.current?.click();

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    formik.setFieldValue("photo", file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  return (
    <Dialog
      open={open}
      maxWidth="md"
      fullWidth
      sx={{
        "& .MuiDialog-paper": {
          height: "92vh",
          maxHeight: "92vh",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
        },
      }}
    >
      <DialogTitle
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
          fontSize: 18,
          fontWeight: 700,
          color: COLORS.text,
          py: 2,
          borderBottom: `1px solid ${COLORS.border}`,
          flexShrink: 0,
        }}
      >
        {isEdit ? "Edit Student" : "Add Student"}
        <IconButton
          onClick={handleClose}
          sx={{ position: "absolute", right: 12, color: "#64748B" }}
          size="small"
        >
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>

      <Box
        component="form"
        id="add-student-form"
        onSubmit={formik.handleSubmit}
        sx={{
          display: "flex",
          flexDirection: "column",
          height: "100%",
          minHeight: 0,
          overflow: "hidden",
        }}
      >
        <DialogContent
          sx={{
            p: { xs: 2, md: 3 },
            flex: 1,
            minHeight: 0,
            overflowY: "auto",
            overflowX: "hidden",

            scrollbarWidth: "none",
            msOverflowStyle: "none",

            "&::-webkit-scrollbar": {
              display: "none",
            },
          }}
        >
          <Typography
            sx={{ fontSize: 14, fontWeight: 700, color: "#1E293B", mb: 2 }}
          >
            Student Information
          </Typography>

          <Grid container spacing={{ xs: 2, md: 2.5 }}>
            <Grid size={{ xs: 12, md: 4 }}>
              <FormInput
                label="Student Name"
                required
                name="studentName"
                placeholder="Enter full name"
                value={formik.values.studentName}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={
                  formik.touched.studentName &&
                  Boolean(formik.errors.studentName)
                }
                helperText={
                  formik.touched.studentName && formik.errors.studentName
                }
                sx={inputSx}
              />
            </Grid>

            <Grid size={{ xs: 12, md: 4 }}>
              <FormSelect
                label="Gender"
                required
                name="gender"
                placeholder="Select gender"
                options={GENDER_OPTIONS}
                value={formik.values.gender}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.gender && Boolean(formik.errors.gender)}
                helperText={formik.touched.gender && formik.errors.gender}
                sx={selectSx}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <FormInput
                label="Admission No."
                required
                name="admissionNo"
                placeholder="Enter admission number"
                value={formik.values.admissionNo}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={
                  formik.touched.admissionNo &&
                  Boolean(formik.errors.admissionNo)
                }
                helperText={
                  formik.touched.admissionNo && formik.errors.admissionNo
                }
                sx={inputSx}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <FormSelect
                label="Class/Grade"
                required
                name="classId"
                placeholder="Select class/grade"
                noOptionsText="No class available"
                options={classOptions}
                isLoading={loadingClasses}
                value={formik.values.classId}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.classId && Boolean(formik.errors.classId)}
                helperText={formik.touched.classId && formik.errors.classId}
                sx={selectSx}
              />
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <FormSelect
                label="Section/Division"
                required
                name="sectionId"
                placeholder="Select section/division"
                noOptionsText="No section available"
                options={sectionOptions}
                isLoading={loadingClasses}
                value={formik.values.sectionId}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={
                  formik.touched.sectionId && Boolean(formik.errors.sectionId)
                }
                helperText={formik.touched.sectionId && formik.errors.sectionId}
                sx={selectSx}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <FormInput
                label="Roll No."
                required
                name="rollNo"
                value={formik.values.rollNo}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.rollNo && Boolean(formik.errors.rollNo)}
                helperText={formik.touched.rollNo && formik.errors.rollNo}
                sx={inputSx}
                disabled={isRollNoAuto}
                placeholder={
                  isRollNoAuto
                    ? "Auto-generated from class"
                    : "Enter roll number"
                }
              />
            </Grid>

            <Grid size={{ xs: 12, md: 4 }}>
              <FormDatePicker
                label="Date of Birth"
                required
                name="dob"
                value={formik.values.dob ? dayjs(formik.values.dob) : null}
                onChange={(date) =>
                  formik.setFieldValue(
                    "dob",
                    date?.isValid() ? date.format("YYYY-MM-DD") : "",
                  )
                }
                onBlur={() => formik.setFieldTouched("dob", true)}
                error={formik.touched.dob && Boolean(formik.errors.dob)}
                helperText={formik.touched.dob ? formik.errors.dob : undefined}
              />
            </Grid>

            <Grid size={{ xs: 12, md: 4 }} />
          </Grid>

          <Typography
            sx={{
              fontSize: 14,
              fontWeight: 700,
              color: "#1E293B",
              mt: 4,
              mb: 2,
            }}
          >
            Address Information
          </Typography>

          <Grid container spacing={{ xs: 2, md: 2.5 }}>
            <Grid size={{ xs: 12 }}>
              <FormInput
                label="Address Line 1"
                required
                name="addressLine1"
                placeholder="Enter address line 1"
                value={formik.values.addressLine1}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={
                  formik.touched.addressLine1 &&
                  Boolean(formik.errors.addressLine1)
                }
                helperText={
                  formik.touched.addressLine1 && formik.errors.addressLine1
                }
                sx={inputSx}
              />
            </Grid>

            {/* City first — stays a text input */}
            <Grid size={{ xs: 12, md: 4 }}>
              <FormInput
                label="City"
                required
                name="city"
                placeholder="Enter city"
                value={formik.values.city}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.city && Boolean(formik.errors.city)}
                helperText={formik.touched.city && formik.errors.city}
                sx={inputSx}
              />
            </Grid>

            {/* State — now a dropdown */}
            <Grid size={{ xs: 12, md: 4 }}>
              <FormSelect
                label="State"
                required
                name="state"
                placeholder={loadingStates ? "Loading..." : "Select State"}
                noOptionsText="No state available"
                options={stateOptions}
                isLoading={loadingStates}
                value={formik.values.state}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.state && Boolean(formik.errors.state)}
                helperText={formik.touched.state && formik.errors.state}
                sx={selectSx}
              />
            </Grid>

            <Grid size={{ xs: 12, md: 4 }}>
              <FormInput
                label="PIN Code"
                required
                name="pinCode"
                placeholder="Enter PIN code"
                value={formik.values.pinCode}
                onChange={(e) =>
                  formik.setFieldValue("pinCode", digitsOnly(6)(e.target.value))
                }
                onBlur={formik.handleBlur}
                error={formik.touched.pinCode && Boolean(formik.errors.pinCode)}
                helperText={formik.touched.pinCode && formik.errors.pinCode}
                sx={inputSx}
              />
            </Grid>
          </Grid>

          <Typography
            sx={{
              fontSize: 14,
              fontWeight: 700,
              color: "#1E293B",
              mt: 4,
              mb: 2,
            }}
          >
            Parents/Guardians Information
          </Typography>

          <Grid container spacing={{ xs: 2, md: 2.5 }}>
            <Grid size={{ xs: 12, md: 8 }}>
              <Grid container spacing={{ xs: 2, md: 2.5 }}>
                <Grid size={{ xs: 12, md: 6 }}>
                  <FormInput
                    label="Parent/Guardian Name"
                    required
                    name="parentName"
                    placeholder="Enter parent/guardian name"
                    value={formik.values.parentName}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    error={
                      formik.touched.parentName &&
                      Boolean(formik.errors.parentName)
                    }
                    helperText={
                      formik.touched.parentName && formik.errors.parentName
                    }
                    sx={inputSx}
                  />
                </Grid>

                <Grid size={{ xs: 12, md: 6 }}>
                  <FormInput
                    label="Contact Number"
                    required
                    name="contactNumber"
                    placeholder="Enter mobile number"
                    value={formik.values.contactNumber}
                    onChange={(e) =>
                      formik.setFieldValue(
                        "contactNumber",
                        digitsOnly(10)(e.target.value),
                      )
                    }
                    onBlur={formik.handleBlur}
                    error={
                      formik.touched.contactNumber &&
                      Boolean(formik.errors.contactNumber)
                    }
                    helperText={
                      formik.touched.contactNumber &&
                      formik.errors.contactNumber
                    }
                    sx={inputSx}
                  />
                </Grid>

                <Grid size={{ xs: 12, md: 6 }}>
                  <FormInput
                    label="Email Address"
                    name="email"
                    placeholder="Enter email address"
                    value={formik.values.email}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    error={formik.touched.email && Boolean(formik.errors.email)}
                    helperText={formik.touched.email && formik.errors.email}
                    sx={inputSx}
                  />
                </Grid>

                <Grid size={{ xs: 12, md: 6 }}>
                  <FormSelect
                    label="Relationship"
                    required
                    name="relationship"
                    placeholder="Select relationship"
                    options={RELATIONSHIP_OPTIONS}
                    value={formik.values.relationship}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    error={
                      formik.touched.relationship &&
                      Boolean(formik.errors.relationship)
                    }
                    helperText={
                      formik.touched.relationship && formik.errors.relationship
                    }
                    sx={selectSx}
                  />
                </Grid>
              </Grid>
            </Grid>

            <Grid size={{ xs: 12, md: 4 }}>
              <Typography
                sx={{
                  fontSize: 13,
                  fontWeight: 500,
                  color: "#1E293B",
                  mb: 0.75,
                }}
              >
                Upload Photo
              </Typography>
              <Typography sx={{ fontSize: 12, color: "#64748B", mb: 1 }}>
                Upload Photo (Optional)
              </Typography>

              <Box
                onClick={handlePhotoClick}
                sx={{
                  border: "1.5px dashed #CBD5E1",
                  borderRadius: "12px",
                  height: 170,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 1,
                  cursor: "pointer",
                  backgroundColor: "#F8FAFC",
                  overflow: "hidden",
                  position: "relative",
                  "&:hover": { borderColor: "#FFA500" },
                }}
              >
                {photoPreview ? (
                  <Box
                    component="img"
                    src={photoPreview}
                    alt="preview"
                    sx={{ width: "100%", height: "100%", objectFit: "cover" }}
                  />
                ) : (
                  <>
                    <CloudUploadOutlinedIcon
                      sx={{ fontSize: 36, color: "#FFA500" }}
                    />
                    <Typography
                      sx={{ fontSize: 13, fontWeight: 600, color: "#1A4277" }}
                    >
                      Upload Photo
                    </Typography>
                  </>
                )}
              </Box>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                hidden
                onChange={handlePhotoChange}
              />
            </Grid>
          </Grid>
        </DialogContent>

        <DialogActions
          sx={{
            p: 2,
            gap: 2,
            justifyContent: "center",
            borderTop: `1px solid ${COLORS.border}`,
            flexShrink: 0,
            bgcolor: "#fff",
          }}
        >
          <Button
            onClick={handleClose}
            variant="contained"
            disableElevation
            sx={{
              minWidth: 120,
              width: 140,
              height: 42,
              textTransform: "none",
              backgroundColor: "#DDECFF",
              color: "#4A4459",
              fontWeight: 500,
              borderRadius: "8px",
              px: 3,
              boxShadow: "none",
              "&:hover": {
                backgroundColor: "#C9DEFF",
                boxShadow: "none",
              },
            }}
          >
            Cancel
          </Button>

          <Button
            type="submit"
            form="add-student-form"
            disabled={isSubmitting || !formik.dirty}
            variant="contained"
            disableElevation
            sx={{
              minWidth: 120,
              width: 180,
              height: 42,
              textTransform: "none",
              backgroundColor: "#FFA10A",
              color: "#FFFFFF",
              fontWeight: 500,
              borderRadius: "8px",
              px: 3,
              boxShadow: "none",
              "&:hover": {
                backgroundColor: "#E69100",
                boxShadow: "none",
              },
              "&.Mui-disabled": {
                backgroundColor: "#FCD9A0",
                color: "#FFFFFF",
              },
            }}
          >
            {isSubmitting
              ? "Saving..."
              : isEdit
                ? "Update Student"
                : "Save Student"}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}

export default AddStudentModal;

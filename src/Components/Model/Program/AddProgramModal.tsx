import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  IconButton,
  Radio,
  RadioGroup,
  Switch,
  Typography,
} from '@mui/material';
import Grid from '@mui/material/Grid';
import CloseIcon from '@mui/icons-material/Close';
import { useFormik, type FormikHelpers } from 'formik';
import type { AddProgramForm, AddProgramSubmitPayload } from '@/types/program';
import type { ClassItem } from '@/types/class';

import FormInput from '@/Components/ui/FormInput';
import FormSelect from '@/Components/ui/FormSelect';
import { addProgramValidationSchema } from './AddProgramValidation';
import { useAcademicSessionList } from '@/hooks/useAcademicSession';
import { useProgramTypes } from '@/hooks/useProgramTypes';
import { useTeachers } from '@/hooks/useEmployee';
import { useSections } from '@/hooks/useSection';
import { useSemesters } from '@/hooks/useSemester';
import { useStreams } from '@/hooks/useMasterData';

const COLORS = {
  border: '#E2E8F0',
  borderHover: '#CBD5E1',
  focus: '#F59E0B',
  error: '#EF4444',
  text: '#1E293B',
  placeholder: '#94A3B8',
};

const inputSx = {
  '& .MuiOutlinedInput-root': {
    height: 42,
    borderRadius: '8px',
    backgroundColor: '#fff',
    fontSize: 14,
    '& fieldset': { borderColor: COLORS.border },
    '&:hover fieldset': { borderColor: COLORS.borderHover },
    '&.Mui-focused fieldset': { borderColor: COLORS.focus, borderWidth: 1 },
    '&.Mui-error fieldset': { borderColor: COLORS.error },
  },
  '& .MuiOutlinedInput-input::placeholder': {
    color: COLORS.placeholder,
    opacity: 1,
  },
  '& .MuiFormHelperText-root': { marginLeft: 0, fontSize: 12 },
};

const selectSx = {
  height: 42,
  borderRadius: '8px',
  backgroundColor: '#fff',
  fontSize: 14,
  '& .MuiOutlinedInput-notchedOutline': { borderColor: COLORS.border },
  '&:hover .MuiOutlinedInput-notchedOutline': {
    borderColor: COLORS.borderHover,
  },
  '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
    borderColor: COLORS.focus,
    borderWidth: 1,
  },
  '&.Mui-error .MuiOutlinedInput-notchedOutline': { borderColor: COLORS.error },
};

interface Props {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: AddProgramSubmitPayload) => void | Promise<void>;
  isSubmitting?: boolean;
  errorMessage?: string | null;
  branchId?: string;
  branchType?: string;
  editingProgram?: ClassItem | null;
}

const DEFAULTS: AddProgramForm = {
  programName: '',
  displayName: '',
  streamId: '',
  semesterId: '',
  semesterName: '',
  sectionId: '',
  section: '',
  academicSessionId: '',
  rollNumberAdded: 'AUTO',
  employeeId: '',
  rollNumberSequence: '',
  status: 'ACTIVE',
  programNameLabel: '',
};

const buildInitialValues = (
  editingProgram?: ClassItem | null,
): AddProgramForm => {
  if (!editingProgram) return DEFAULTS;
  return {
    programName: editingProgram.programId ?? '',
    displayName: editingProgram.displayName ?? '',
    streamId: editingProgram.streamId ?? '',
    semesterId: editingProgram.semesterId ?? '',
    semesterName: editingProgram.semesterName ?? '',
    sectionId: editingProgram.sectionId ?? '',
    section: editingProgram.sectionName ?? '',
    academicSessionId: editingProgram.academicSessionId ?? '',
    rollNumberAdded: 'AUTO',
    employeeId: editingProgram.employeeId ?? '',
    status: editingProgram.status === 'ACTIVE' ? 'ACTIVE' : 'INACTIVE',
    rollNumberSequence: editingProgram.rollNumberSequence,
    programNameLabel: '',
  };
};

function AddProgramModal({
  open,
  onClose,
  onSubmit,
  isSubmitting,
  errorMessage,
  branchId,
  branchType,
  editingProgram,
}: Props) {
  const isEdit = !!editingProgram;

  const { data: programOptions = [], isLoading: loadingPrograms } =
    useProgramTypes(branchType);

  const { data: sectionOptions = [], isLoading: loadingSections } =
    useSections(branchType);

  const { data: semesterOptions = [], isLoading: loadingSemesters } =
    useSemesters(branchType);

  const { data: sessionData, isLoading: loadingSessions } =
    useAcademicSessionList({
      page: 1,
      pageSize: 100,
      branchId,
    });

  const { data: teacherData, isLoading: loadingTeachers } = useTeachers({
    branchId,
  });

  const teacherOptions =
    teacherData?.items
      .filter((t) => t.status === 'ACTIVE')
      .map((t) => ({
        label: t.name,
        value: t.id,
      })) ?? [];

  const sessionOptions =
    sessionData?.items
      .filter((s) => s.status === 'ACTIVE')
      .map((s) => ({ label: s.name, value: s.id })) ?? [];

  const handleFormikSubmit = async (
    values: AddProgramForm,
    { resetForm }: FormikHelpers<AddProgramForm>,
  ) => {
    const selected = programOptions.find((o) => o.value === values.programName);
    const selectedSection = sectionOptions.find(
      (s) => s.value === values.sectionId,
    );
    const selectedSemester = semesterOptions.find(
      (s) => s.value === values.semesterId,
    );

    const payload: AddProgramSubmitPayload = {
      ...values,
      semesterName:
        selectedSemester?.label ??
        editingProgram?.semesterName ??
        values.semesterName,
      section: selectedSection?.label ?? editingProgram?.sectionName ?? '',
      programNameLabel:
        selected?.label ?? editingProgram?.programName ?? values.programName,
      sectionLabel:
        selectedSection?.label ??
        editingProgram?.sectionName ??
        values.sectionId,
    };
    await onSubmit(payload);
    resetForm();
  };

  const formik = useFormik<AddProgramForm>({
    initialValues: buildInitialValues(editingProgram),
    enableReinitialize: true,
    validationSchema: addProgramValidationSchema,
    onSubmit: handleFormikSubmit,
  });
  // check streams after selecting the program
  const { data: streamOptions = [], isLoading: loadingStreams } = useStreams(
    formik.values.programNameLabel || undefined,
  );

  const handleClose = () => {
    formik.resetForm();
    onClose();
  };

  return (
    <Dialog
      open={open}
      maxWidth="sm"
      fullWidth
      sx={{ '& .MuiDialog-paper': { borderRadius: '16px', maxHeight: '90vh' } }}
    >
      <Box
        component="form"
        id="add-program-form"
        onSubmit={formik.handleSubmit}
        sx={{
          display: 'flex',
          flexDirection: 'column',
          minHeight: 0,
          flex: 1,
          overflow: 'hidden',
        }}
      >
        <DialogTitle
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
            fontSize: 18,
            fontWeight: 700,
            color: COLORS.text,
            py: 2,
          }}
        >
          {isEdit ? 'Edit Program' : 'Add Program'}
          <IconButton
            onClick={handleClose}
            size="small"
            sx={{ position: 'absolute', right: 12, color: '#64748B' }}
          >
            <CloseIcon fontSize="small" />
          </IconButton>
        </DialogTitle>

        <DialogContent sx={{ p: { xs: 2, md: 3 } }}>
          {errorMessage && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {errorMessage}
            </Alert>
          )}

          <Grid container spacing={2.5}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <FormSelect
                label="Class/Program Name"
                required
                name="programName"
                placeholder="Select program name"
                noOptionsText="No program available"
                options={programOptions}
                isLoading={loadingPrograms}
                value={formik.values.programName}
                onChange={(e) => {
                  formik.handleChange(e);

                  const selected = programOptions.find(
                    (o) => o.value === e.target.value,
                  );

                  // store the label
                  formik.setFieldValue(
                    'programNameLabel',
                    selected?.label ?? '',
                  );

                  // reset dependent fields when program changes
                  formik.setFieldValue('streamId', '');
                }}
                onBlur={formik.handleBlur}
                error={
                  formik.touched.programName &&
                  Boolean(formik.errors.programName)
                }
                helperText={
                  formik.touched.programName && formik.errors.programName
                }
                sx={selectSx}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <FormInput
                label="Display Name"
                required
                name="displayName"
                placeholder="Enter display name"
                value={formik.values.displayName}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={
                  formik.touched.displayName &&
                  Boolean(formik.errors.displayName)
                }
                helperText={
                  formik.touched.displayName && formik.errors.displayName
                }
                sx={inputSx}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <FormSelect
                label="Stream"
                required
                name="streamId"
                placeholder={
                  formik.values.programName
                    ? 'Select stream name'
                    : 'Select program first'
                }
                noOptionsText="No stream available"
                options={streamOptions}
                isLoading={loadingStreams}
                value={formik.values.streamId}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={
                  formik.touched.streamId && Boolean(formik.errors.streamId)
                }
                helperText={formik.touched.streamId && formik.errors.streamId}
                sx={selectSx}
                disabled={!formik.values.programName}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <FormSelect
                label="Semester"
                required
                name="semesterId"
                placeholder="Select semester"
                noOptionsText="No semester available"
                options={semesterOptions}
                isLoading={loadingSemesters}
                value={formik.values.semesterId}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={
                  formik.touched.semesterId && Boolean(formik.errors.semesterId)
                }
                helperText={
                  formik.touched.semesterId && formik.errors.semesterId
                }
                sx={selectSx}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <FormSelect
                label="Section"
                required
                name="sectionId"
                placeholder="Select section"
                noOptionsText="No section available"
                options={sectionOptions}
                isLoading={loadingSections}
                value={formik.values.sectionId}
                onChange={(e) => {
                  formik.handleChange(e);
                  const selected = sectionOptions.find(
                    (s) => s.value === e.target.value,
                  );
                  formik.setFieldValue('section', selected?.label ?? '');
                }}
                onBlur={formik.handleBlur}
                error={
                  formik.touched.sectionId && Boolean(formik.errors.sectionId)
                }
                helperText={formik.touched.sectionId && formik.errors.sectionId}
                sx={selectSx}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <FormSelect
                label="Academic Session"
                required
                name="academicSessionId"
                placeholder="Select session"
                noOptionsText="No session available"
                options={sessionOptions}
                isLoading={loadingSessions}
                value={formik.values.academicSessionId}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={
                  formik.touched.academicSessionId &&
                  Boolean(formik.errors.academicSessionId)
                }
                helperText={
                  formik.touched.academicSessionId &&
                  formik.errors.academicSessionId
                }
                sx={selectSx}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography
                component="label"
                sx={{
                  display: 'block',
                  mb: 0.75,
                  fontSize: 13,
                  fontWeight: 500,
                  color: COLORS.text,
                }}
              >
                Roll Number
                <span style={{ color: COLORS.error, marginLeft: 2 }}>*</span>
              </Typography>
              <RadioGroup
                row
                name="rollNumberAdded"
                value={formik.values.rollNumberAdded}
                onChange={formik.handleChange}
              >
                <FormControlLabel
                  value="AUTO"
                  control={
                    <Radio
                      size="small"
                      sx={{ '&.Mui-checked': { color: '#1A4277' } }}
                    />
                  }
                  disabled={isEdit}
                  label={
                    <Typography sx={{ fontSize: 13 }}>
                      Auto-Generated
                    </Typography>
                  }
                />
                <FormControlLabel
                  value="MANUAL"
                  control={
                    <Radio
                      size="small"
                      sx={{ '&.Mui-checked': { color: '#1A4277' } }}
                    />
                  }
                  disabled={isEdit}
                  label={<Typography sx={{ fontSize: 13 }}>Manual</Typography>}
                />
              </RadioGroup>
            </Grid>

            {formik.values.rollNumberAdded === 'AUTO' && (
              <Grid size={{ xs: 12, sm: 6 }}>
                <FormInput
                  label="Roll Number Start From"
                  required
                  name="rollNumberSequence"
                  placeholder="Enter display name"
                  value={formik.values.rollNumberSequence}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  error={
                    formik.touched.rollNumberSequence &&
                    Boolean(formik.errors.rollNumberSequence)
                  }
                  helperText={
                    formik.touched.rollNumberSequence &&
                    formik.errors.rollNumberSequence
                  }
                  sx={inputSx}
                  disabled={isEdit}
                />
              </Grid>
            )}

            <Grid size={{ xs: 12 }}>
              <FormSelect
                label="Program Incharge"
                required
                name="employeeId"
                placeholder="Select program incharge"
                noOptionsText="No teacher available"
                options={teacherOptions}
                isLoading={loadingTeachers}
                value={formik.values.employeeId}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={
                  formik.touched.employeeId && Boolean(formik.errors.employeeId)
                }
                helperText={
                  formik.touched.employeeId && formik.errors.employeeId
                }
                sx={selectSx}
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <Box>
                  <Typography
                    sx={{ fontSize: 13, fontWeight: 600, color: COLORS.text }}
                  >
                    Set as Active Class/Program
                  </Typography>
                  <Typography sx={{ fontSize: 11, color: '#64748B' }}>
                    Enable or Disable this class
                  </Typography>
                </Box>
                <Switch
                  name="status"
                  checked={formik.values.status === 'ACTIVE'}
                  onChange={(e) =>
                    formik.setFieldValue(
                      'status',
                      e.target.checked ? 'ACTIVE' : 'INACTIVE',
                    )
                  }
                  sx={{
                    '& .MuiSwitch-switchBase.Mui-checked': {
                      color: '#fff',
                    },
                    '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                      backgroundColor: '#1A4277',
                      opacity: 1,
                    },
                  }}
                />
              </Box>
            </Grid>
          </Grid>
        </DialogContent>

        <DialogActions sx={{ p: 2, gap: 2, justifyContent: 'center' }}>
          <Button
            onClick={handleClose}
            variant="outlined"
            sx={{
              minWidth: 110,
              height: 42,
              textTransform: 'none',
              borderRadius: '8px',
              color: '#1A4277',
              borderColor: '#1A4277',
              fontWeight: 500,
            }}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={
              isSubmitting || !formik.isValid || (!isEdit && !formik.dirty)
            }
            variant="contained"
            disableElevation
            sx={{
              minWidth: 140,
              height: 42,
              textTransform: 'none',
              borderRadius: '8px',
              backgroundColor: '#FFA10A',
              fontWeight: 500,
              '&:hover': { backgroundColor: '#E69100' },
              '&.Mui-disabled': { backgroundColor: '#FCD9A0', color: '#fff' },
            }}
          >
            {isSubmitting
              ? 'Saving...'
              : isEdit
                ? 'Update Program'
                : 'Save Program'}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}

export default AddProgramModal;

import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Switch,
  Typography,
  Alert,
} from '@mui/material';
import Grid from '@mui/material/Grid';
import CloseIcon from '@mui/icons-material/Close';
import { useFormik } from 'formik';
import type {
  AcademicSession,
  AddAcademicSessionForm,
} from '@/types/acedemicSession';
import FormDatePicker from '@/Components/ui/FormDatePicker';
import FormInput from '@/Components/ui/FormInput';
import { addAcademicSessionValidationSchema } from './AddAcademicSessionValidation';
import dayjs from 'dayjs';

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

interface Props {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: AddAcademicSessionForm) => void | Promise<void>;
  isSubmitting?: boolean;
  errorMessage?: string | null;
  editingSession?: AcademicSession | null;
}

const DEFAULTS: AddAcademicSessionForm = {
  name: '',
  startDate: '',
  endDate: '',
  description: '',
  isActive: true,
};

const toDateInput = (value?: string) => {
  if (!value) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
};

const buildInitialValues = (
  editingSession?: AcademicSession | null,
): AddAcademicSessionForm => {
  if (!editingSession) return DEFAULTS;
  return {
    name: editingSession.name ?? '',
    startDate: toDateInput(editingSession.startDate),
    endDate: toDateInput(editingSession.endDate),
    description: editingSession.description ?? '',
    isActive: editingSession.isActive ?? editingSession.status === 'ACTIVE',
  };
};

function AddAcademicSessionModal({
  open,
  onClose,
  onSubmit,
  isSubmitting,
  errorMessage,
  editingSession,
}: Props) {
  const isEdit = !!editingSession;

  const formik = useFormik<AddAcademicSessionForm>({
    initialValues: buildInitialValues(editingSession),
    enableReinitialize: true,
    validationSchema: addAcademicSessionValidationSchema,
    onSubmit: async (values, { resetForm }) => {
      await onSubmit(values);
      resetForm();
    },
  });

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
        id="add-session-form"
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
          {isEdit ? 'Edit Academic Session' : 'Add Academic Session'}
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
            <Grid size={{ xs: 12 }}>
              <FormInput
                label="Session Name"
                required
                name="name"
                placeholder="e.g. 2026-27"
                value={formik.values.name}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.name && Boolean(formik.errors.name)}
                helperText={formik.touched.name && formik.errors.name}
                sx={inputSx}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <FormDatePicker
                label="Start Date"
                name="startDate"
                required
                value={
                  formik.values.startDate
                    ? dayjs(formik.values.startDate)
                    : null
                }
                onChange={(date) =>
                  formik.setFieldValue(
                    'startDate',
                    date?.isValid() ? date.format('YYYY-MM-DD') : '',
                  )
                }
                onBlur={() => formik.setFieldTouched('endDate', true)}
                error={
                  formik.touched.startDate && Boolean(formik.errors.startDate)
                }
                helperText={
                  formik.touched.startDate ? formik.errors.startDate : undefined
                }
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <FormDatePicker
                label="End Date"
                name="endDate"
                required
                value={
                  formik.values.endDate ? dayjs(formik.values.endDate) : null
                }
                onChange={(date) =>
                  formik.setFieldValue(
                    'endDate',
                    date?.isValid() ? date.format('YYYY-MM-DD') : '',
                  )
                }
                onBlur={() => formik.setFieldTouched('endDate', true)}
                error={formik.touched.endDate && Boolean(formik.errors.endDate)}
                helperText={
                  formik.touched.endDate ? formik.errors.endDate : undefined
                }
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <FormInput
                label="Description"
                name="description"
                placeholder="Academic session for the year 2026-27..."
                multiline
                rows={4}
                slotProps={{ htmlInput: { maxLength: 500 } }}
                value={formik.values.description}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={
                  formik.touched.description &&
                  Boolean(formik.errors.description)
                }
                helperText={
                  formik.touched.description && formik.errors.description
                }
                sx={{
                  ...inputSx,
                  '& .MuiOutlinedInput-root': {
                    ...inputSx['& .MuiOutlinedInput-root'],
                    height: 'auto',
                  },
                }}
              />
              <Typography
                sx={{
                  fontSize: 12,
                  color: '#94A3B8',
                  textAlign: 'right',
                  mt: 0.5,
                }}
              >
                {formik.values.description?.length || 0} / 500
              </Typography>
            </Grid>

            <Grid size={{ xs: 12 }}>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  mt: 1,
                }}
              >
                <Box>
                  <Typography
                    sx={{ fontSize: 13, fontWeight: 600, color: COLORS.text }}
                  >
                    Set as Active Session
                  </Typography>
                  <Typography sx={{ fontSize: 11, color: '#64748B' }}>
                    Set this as the current primary operating academic session
                  </Typography>
                </Box>
                <Switch
                  name="isActive"
                  checked={formik.values.isActive}
                  onChange={formik.handleChange}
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
            disabled={isSubmitting || !formik.isValid || !formik.dirty}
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
                ? 'Update Session'
                : 'Save Session'}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}

export default AddAcademicSessionModal;

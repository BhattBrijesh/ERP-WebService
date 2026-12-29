import {
  useEffect,
  useMemo,
  useRef,
  type ChangeEvent,
  type ReactNode,
} from 'react';
import { useFormik } from 'formik';
import {
  Alert,
  Box,
  Button,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Switch,
  Typography,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';

import FormInput from '@/Components/ui/FormInput';
import FormSelect, { type SelectOption } from '@/Components/ui/FormSelect';
import FileUploadRow from '@/Components/ui/FileUploadRow';
import { COLORS, StyledDialog } from '@/Components/ui/StyledFields';
import { getFieldProps } from '@/utils/formik';
import { EMPTY_EMPLOYEE_FORM, GENDER_OPTIONS } from '@/Constant/Employee';
import { useBanks, useDesignations, useRoles } from '@/hooks/useMasterData';
import type { AddEmployeeForm, Employee } from '@/types/employee';
import { addEmployeeSchema, editEmployeeSchema } from './validation';
import FormDatePicker from '@/Components/ui/FormDatePicker';
import dayjs from 'dayjs';
import { useStates } from '@/hooks/useMaster';

type DocField = 'aadhaarCard' | 'panCard' | 'degree';
type TextFieldName = Exclude<keyof AddEmployeeForm, DocField | 'isActive'>;

const DOCUMENTS: { name: DocField; label: string }[] = [
  { name: 'aadhaarCard', label: '1. Aadhaar Card' },
  { name: 'panCard', label: '2. PAN Card' },
  { name: 'degree', label: '3. Degree Certificate' },
];

const gridSx = {
  display: 'grid',
  gap: 2.5,
  gridTemplateColumns: 'repeat(12, 1fr)',
};

// Letters and spaces only (no digits or special characters)
const lettersOnly = (max: number) => (v: string) =>
  v
    .replace(/[^a-zA-Z\s]/g, '')
    .replace(/\s{2,}/g, ' ')
    .slice(0, max);

// Input masks — restrict what can be typed
const digitsOnly = (max: number) => (v: string) =>
  v.replace(/\D/g, '').slice(0, max);

// Letters and digits only (no special characters). Preserves case.
const alnumOnly = (max: number) => (v: string) =>
  v.replace(/[^a-zA-Z0-9]/g, '').slice(0, max);

const Col = ({ md = 4, children }: { md?: number; children: ReactNode }) => (
  <Box sx={{ gridColumn: { xs: 'span 12', md: `span ${md}` }, minWidth: 0 }}>
    {children}
  </Box>
);

const SectionTitle = ({ children }: { children: ReactNode }) => (
  <Typography sx={{ fontSize: 14, fontWeight: 700, color: COLORS.text, mb: 2 }}>
    {children}
  </Typography>
);

const toDateInput = (iso?: string) => {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toISOString().slice(0, 10);
};

const resolveOptionValue = (
  raw: string | undefined,
  options: SelectOption[],
): string | undefined => {
  if (!raw) return undefined;
  const needle = raw.trim().toLowerCase();
  return options.find(
    (o) =>
      o.label.trim().toLowerCase() === needle ||
      o.value.trim().toLowerCase() === needle,
  )?.value;
};

const buildInitialValues = (
  employee: Employee | null,
  designationOptions: SelectOption[],
  roleOptions: SelectOption[],
): AddEmployeeForm => {
  if (!employee) return EMPTY_EMPLOYEE_FORM;

  return {
    name: employee.fullName ?? '',
    code: employee.employeeCode ?? '',
    biometricCode: employee.biometricCode ?? '',

    designation:
      resolveOptionValue(employee.designation, designationOptions) ??
      employee.designation ??
      '',

    role: resolveOptionValue(employee.role || employee.type, roleOptions) ?? '',
    phone: employee.contactNumber ?? '',
    email: employee.email ?? '',
    type: employee.type ?? '',
    department: employee.department ?? '',
    gender: employee.gender ?? '',
    dateOfBirth: toDateInput(employee.dateOfBirth),
    dateOfJoining: toDateInput(employee.dateOfJoining),
    addressLine1: employee.addressLine1 ?? '',
    city: employee.city ?? '',
    state: employee.state ?? '',
    pinCode: employee.pinCode ?? '',
    aadhaarNumber: employee.aadhaarNumber ?? '',
    pan: employee.panNumber ?? '',
    uan: employee.uanNumber ?? '',
    epfNumber: employee.epfNumber ?? '',
    terminationDate: toDateInput(employee.terminationDate || '') || '',
    terminationReason: employee.terminationReason || '',
    bankName: employee.bankName ?? '',
    accountNumber: employee.bankAccountNumber ?? '',
    ifscCode: employee.bankIfscCode ?? '',
    accountHolderName: employee.bankAccountHolderName ?? '',
    bankBranchName: employee.bankBranchName ?? '',
    aadhaarCard: null,
    panCard: null,
    degree: null,
    isActive: employee.status === 'ACTIVE',
  };
};

interface EmployeeModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (
    data: AddEmployeeForm,
    original: Employee | null,
  ) => void | Promise<void>;
  employee?: Employee | null;
  isSubmitting?: boolean;
  errorMessage?: string | null;
}

function EmployeeModal({
  open,
  onClose,
  onSubmit,
  employee = null,
  isSubmitting = false,
  errorMessage,
}: EmployeeModalProps) {
  const isEdit = !!employee;

  const { data: roleOptions = [], isLoading: loadingRoles } = useRoles();
  const { data: designationOptions = [], isLoading: loadingDesig } =
    useDesignations();
  const { data: bankOptions = [], isLoading: loadingBanks } = useBanks();
  const { data: states = [], isLoading: loadingStates } = useStates('IN');

  const initialValues = useMemo(
    () => buildInitialValues(employee, designationOptions, roleOptions),
    [employee, designationOptions, roleOptions],
  );

  const formik = useFormik<AddEmployeeForm>({
    initialValues,
    validationSchema: isEdit ? editEmployeeSchema : addEmployeeSchema,
    enableReinitialize: true,
    onSubmit: (values) => onSubmit(values, employee),
  });

  const { values, resetForm, setFieldValue } = formik;

  const bankSelectOptions = useMemo<SelectOption[]>(
    () =>
      values.bankName && !bankOptions.some((o) => o.value === values.bankName)
        ? [{ label: values.bankName, value: values.bankName }, ...bankOptions]
        : bankOptions,
    [bankOptions, values.bankName],
  );

  const stateSelectOptions = useMemo<SelectOption[]>(() => {
    const options = states.map((s) => ({ label: s.name, value: s.name }));
    return values.state && !options.some((o) => o.value === values.state)
      ? [{ label: values.state, value: values.state }, ...options]
      : options;
  }, [states, values.state]);

  const busy = isSubmitting || formik.isSubmitting;

  const field = (name: TextFieldName) => getFieldProps(formik, name);

  const maskedField = (
    name: TextFieldName,
    transform: (v: string) => string,
  ) => ({
    ...field(name),
    onChange: (e: ChangeEvent<HTMLInputElement>) =>
      setFieldValue(name, transform(e.target.value)),
  });

  const terminationStarted =
    Boolean(values.terminationDate) ||
    Boolean(values.terminationReason?.trim());
  const showTerminationErrors =
    Boolean(formik.touched.terminationDate) ||
    Boolean(formik.touched.terminationReason) ||
    formik.submitCount > 0;

  const contentRef = useRef<HTMLDivElement>(null);
  const handledSubmit = useRef(0);

  useEffect(() => {
    if (!open) resetForm();
  }, [open]);

  useEffect(() => {
    if (formik.isSubmitting || formik.submitCount === handledSubmit.current)
      return;
    handledSubmit.current = formik.submitCount;
    if (Object.keys(formik.errors).length === 0) return;
    contentRef.current
      ?.querySelector<HTMLElement>('[aria-invalid="true"]')
      ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [formik.isSubmitting, formik.submitCount, formik.errors]);

  useEffect(() => {
    if (errorMessage)
      contentRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  }, [errorMessage, formik.submitCount]);

  // Employee code is immutable; everything else is editable on edit.
  const LOCKED_IN_EDIT: TextFieldName[] = ['code', 'role'];
  const isEditable = (name: TextFieldName) =>
    !isEdit || !LOCKED_IN_EDIT.includes(name);

  const masterDataLoading =
    open &&
    isEdit &&
    (loadingDesig || loadingRoles || loadingBanks || loadingStates);

  return (
    <StyledDialog
      open={open}
      // onClose={busy ? undefined : onClose}
      maxWidth="md"
      fullWidth
      sx={{
        '& .MuiDialog-paper': {
          height: '92vh',
          maxHeight: '92vh',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        },
      }}
    >
      <Box
        component="form"
        noValidate
        onSubmit={formik.handleSubmit}
        sx={{
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
          minHeight: 0,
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
            borderBottom: `1px solid ${COLORS.border}`,
            flexShrink: 0,
          }}
        >
          {isEdit ? 'Edit Employee' : 'Add Employee'}
          <IconButton
            onClick={onClose}
            disabled={busy}
            size="small"
            sx={{ position: 'absolute', right: 12, color: '#64748B' }}
          >
            <CloseIcon fontSize="small" />
          </IconButton>
        </DialogTitle>

        <DialogContent
          ref={contentRef}
          sx={{
            p: { xs: 2, md: 3 },
            flex: 1,
            minHeight: 0,
            overflowY: 'auto',
            overflowX: 'hidden',

            // Hide scrollbar but keep scrolling enabled
            scrollbarWidth: 'none',
            msOverflowStyle: 'none',

            '&::-webkit-scrollbar': {
              display: 'none',
            },
          }}
        >
          {masterDataLoading && (
            <Alert severity="info" sx={{ mb: 2 }}>
              Loading dropdowns…
            </Alert>
          )}

          {/* ========== Employee Details ========== */}
          <Box sx={{ mt: 1 }}>
            <SectionTitle>Employee Details</SectionTitle>
          </Box>
          <Box sx={gridSx}>
            <Col>
              <FormInput
                label="Employee Name"
                required
                placeholder="Enter employee name"
                disabled={!isEditable('name')}
                {...maskedField('name', lettersOnly(50))}
              />
            </Col>
            <Col>
              <FormSelect
                label="Gender"
                required
                options={GENDER_OPTIONS}
                placeholder="Select Gender"
                disabled={!isEditable('gender')}
                {...field('gender')}
              />
            </Col>
            <Col>
              <FormDatePicker
                label="Date of Birth"
                value={values.dateOfBirth ? dayjs(values.dateOfBirth) : null}
                onChange={(date) =>
                  setFieldValue(
                    'dateOfBirth',
                    date?.isValid() ? date.format('YYYY-MM-DD') : '',
                  )
                }
                disabled={!isEditable('dateOfBirth')}
                error={
                  formik.touched.dateOfBirth &&
                  Boolean(formik.errors.dateOfBirth)
                }
                helperText={
                  formik.touched.dateOfBirth
                    ? formik.errors.dateOfBirth
                    : undefined
                }
              />
            </Col>
            <Col>
              <FormDatePicker
                label="Date of Joining"
                value={
                  values.dateOfJoining ? dayjs(values.dateOfJoining) : null
                }
                onChange={(date) =>
                  setFieldValue(
                    'dateOfJoining',
                    date?.isValid() ? date.format('YYYY-MM-DD') : '',
                  )
                }
                disabled={!isEditable('dateOfJoining')}
                error={
                  formik.touched.dateOfJoining &&
                  Boolean(formik.errors.dateOfJoining)
                }
                helperText={
                  formik.touched.dateOfJoining
                    ? formik.errors.dateOfJoining
                    : undefined
                }
              />
            </Col>
            <Col>
              <FormInput
                label="Employee Code"
                required
                placeholder="Enter employee code"
                disabled={!isEditable('code')}
                {...field('code')}
              />
            </Col>
            <Col>
              <FormInput
                label="Biometric Code"
                required
                placeholder="Enter Biometric Code"
                disabled={!isEditable('biometricCode')}
                {...field('biometricCode')}
              />
            </Col>
            <Col>
              <FormInput
                label="Department"
                required
                placeholder="Enter Department"
                disabled={!isEditable('department')}
                {...field('department')}
              />
            </Col>
            <Col>
              <FormSelect
                label="Designation"
                required
                options={designationOptions}
                placeholder={loadingDesig ? 'Loading...' : 'Select Designation'}
                disabled={loadingDesig}
                {...field('designation')}
              />
            </Col>
            <Col>
              <FormSelect
                label="Role"
                required={!isEdit}
                options={roleOptions}
                placeholder={loadingRoles ? 'Loading...' : 'Select Role'}
                disabled={!isEditable('role') || loadingRoles}
                {...field('role')}
                onChange={(e) => {
                  const value = e.target.value;
                  setFieldValue('role', value);
                  setFieldValue('type', value);
                }}
              />
            </Col>
            <Col>
              <FormInput
                label="Phone"
                required
                placeholder="Enter 10 digit phone number"
                disabled={!isEditable('phone')}
                {...maskedField('phone', digitsOnly(10))}
              />
            </Col>
            <Col md={6}>
              <FormInput
                label="Email Address"
                required
                type="email"
                placeholder="Enter Email Address"
                disabled={!isEditable('email')}
                {...field('email')}
              />
            </Col>
          </Box>

          {/* ========== Employment Details ========== */}
          <Box sx={{ mt: 4 }}>
            <SectionTitle>Employment Details</SectionTitle>
          </Box>
          <Box sx={gridSx}>
            <Col md={3}>
              <FormInput
                label="Aadhaar Number"
                required
                placeholder="12 digit Aadhaar number"
                disabled={!isEditable('aadhaarNumber')}
                {...maskedField('aadhaarNumber', digitsOnly(12))}
              />
            </Col>
            <Col md={3}>
              <FormInput
                label="PAN"
                required
                placeholder="e.g. ABCDE1234F"
                disabled={!isEditable('pan')}
                {...maskedField('pan', alnumOnly(10))}
                onChange={(e) => {
                  setFieldValue('pan', e.target.value.toUpperCase());
                }}
              />
            </Col>
            <Col md={3}>
              <FormInput
                label="UAN"
                required
                placeholder="12 digit UAN"
                disabled={!isEditable('uan')}
                {...maskedField('uan', digitsOnly(12))}
              />
            </Col>
            <Col md={3}>
              <FormInput
                label="EPF Number"
                required
                placeholder="Enter EPF Number"
                disabled={!isEditable('epfNumber')}
                {...maskedField('epfNumber', alnumOnly(20))}
              />
            </Col>
          </Box>

          {/* ========== Address Details ========== */}
          <Box sx={{ mt: 4 }}>
            <SectionTitle>Address Details</SectionTitle>
          </Box>
          <Box sx={gridSx}>
            <Col md={12}>
              <FormInput
                label="Address Line 1"
                required
                placeholder="Enter Address"
                disabled={!isEditable('addressLine1')}
                {...field('addressLine1')}
              />
            </Col>
            <Col>
              <FormInput
                label="City"
                required
                placeholder="Enter City"
                disabled={!isEditable('city')}
                {...field('city')}
              />
            </Col>
            <Col>
              <FormSelect
                label="State"
                required
                options={stateSelectOptions}
                placeholder={loadingStates ? 'Loading...' : 'Select State'}
                disabled={!isEditable('state') || loadingStates}
                {...field('state')}
              />
            </Col>
            <Col>
              <FormInput
                label="Pin Code"
                required
                placeholder="6 digit pin code"
                disabled={!isEditable('pinCode')}
                {...maskedField('pinCode', digitsOnly(6))}
              />
            </Col>
          </Box>

          {/* ========== Bank Details ========== */}
          <Box sx={{ mt: 4 }}>
            <SectionTitle>Bank details</SectionTitle>
          </Box>
          <Box sx={gridSx}>
            <Col>
              <FormSelect
                label="Bank Name"
                required
                options={bankSelectOptions}
                placeholder={loadingBanks ? 'Loading...' : 'Select Bank Name'}
                disabled={!isEditable('bankName') || loadingBanks}
                {...field('bankName')}
              />
            </Col>
            <Col>
              <FormInput
                label="Account Number"
                required
                placeholder="9 to 20 digit account number"
                disabled={!isEditable('accountNumber')}
                {...maskedField('accountNumber', digitsOnly(20))}
              />
            </Col>
            <Col>
              <FormInput
                label="IFSC Code"
                required
                placeholder="e.g. SBIN0001234"
                disabled={!isEditable('ifscCode')}
                {...maskedField('ifscCode', alnumOnly(11))}
              />
            </Col>
            <Col>
              <FormInput
                label="Account Holder Name"
                required
                placeholder="Enter Account Holder Name"
                disabled={!isEditable('accountHolderName')}
                {...maskedField('accountHolderName', lettersOnly(50))}
              />
            </Col>
            <Col>
              <FormInput
                label="Bank Branch Name"
                required
                placeholder="Enter Bank Branch Name"
                disabled={!isEditable('bankBranchName')}
                {...field('bankBranchName')}
              />
            </Col>
          </Box>

          {/* ========== Upload Documents ========== */}
          <Box sx={{ mt: 4 }}>
            <SectionTitle>Upload Documents</SectionTitle>
            <Box
              sx={{
                border: `1px solid ${COLORS.border}`,
                borderRadius: '10px',
                px: 2,
                py: 0.5,
                bgcolor: '#FAFAFA',
                ...(isEdit && { pointerEvents: 'none', opacity: 0.85 }),
              }}
            >
              {DOCUMENTS.map((doc) => (
                <FileUploadRow
                  key={doc.name}
                  label={doc.label}
                  file={values[doc.name]}
                  onChange={
                    isEdit
                      ? () => undefined
                      : (file) => setFieldValue(doc.name, file)
                  }
                />
              ))}
            </Box>
          </Box>

          {isEdit && (
            <>
              <Box sx={{ mt: 4 }}>
                <SectionTitle>Termination</SectionTitle>
              </Box>

              <Box sx={gridSx}>
                <Col md={3}>
                  <FormDatePicker
                    label="Termination Date"
                    required={terminationStarted}
                    value={
                      values.terminationDate
                        ? dayjs(values.terminationDate)
                        : null
                    }
                    onChange={(date) => {
                      setFieldValue(
                        'terminationDate',
                        date?.isValid() ? date.format('YYYY-MM-DD') : '',
                      );
                      formik.setFieldTouched('terminationReason', true, false);
                    }}
                    error={
                      Boolean(formik.errors.terminationDate) &&
                      showTerminationErrors
                    }
                    helperText={
                      showTerminationErrors
                        ? formik.errors.terminationDate
                        : undefined
                    }
                  />
                </Col>

                <Col md={3}>
                  <FormInput
                    label="Reason"
                    placeholder="Enter reason"
                    required={terminationStarted}
                    {...field('terminationReason')}
                    onChange={(e: ChangeEvent<HTMLInputElement>) => {
                      setFieldValue('terminationReason', e.target.value);
                      formik.setFieldTouched('terminationDate', true, false);
                    }}
                  />
                </Col>
              </Box>
            </>
          )}

          {/* ========== Active toggle ========== */}
          <Box
            sx={{
              mt: 4,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 2,
            }}
          >
            <Box>
              <Typography
                sx={{ fontSize: 13, fontWeight: 600, color: COLORS.text }}
              >
                Set as Active Employee
              </Typography>
              <Typography sx={{ fontSize: 11, color: '#64748B' }}>
                Enable or Disable this employee
              </Typography>
            </Box>
            <Switch
              checked={values.isActive}
              onChange={(e) => setFieldValue('isActive', e.target.checked)}
              sx={{
                '& .MuiSwitch-switchBase.Mui-checked': { color: '#fff' },
                '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                  bgcolor: '#1A4277',
                  opacity: 1,
                },
              }}
            />
          </Box>
        </DialogContent>

        <DialogActions
          sx={{
            p: 2,
            gap: 2,
            justifyContent: 'center',
            borderTop: `1px solid ${COLORS.border}`,
            flexShrink: 0,
            bgcolor: '#fff',
          }}
        >
          <Button
            type="button"
            variant="outlined"
            onClick={onClose}
            disabled={busy}
            sx={{
              minWidth: 130,
              height: 42,
              textTransform: 'none',
              borderRadius: '8px',
              color: '#1A4277',
              borderColor: '#1A4277',
              fontWeight: 600,
              '&:hover': { borderColor: '#1A4277', bgcolor: '#F8FAFC' },
            }}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            disableElevation
            disabled={busy}
            sx={{
              minWidth: 120,
              height: 42,
              width: 160,
              textTransform: 'none',
              borderRadius: '8px',
              bgcolor: '#FEA501',
              color: '#fff',
              fontWeight: 500,
              '&:hover': { bgcolor: '#e69500' },
              '&.Mui-disabled': {
                bgcolor: '#FEA501',
                color: '#fff',
                opacity: 0.6,
              },
            }}
          >
            {busy ? 'Saving...' : isEdit ? 'Update Employee' : 'Save Employee'}
          </Button>
        </DialogActions>
      </Box>
    </StyledDialog>
  );
}

export default EmployeeModal;

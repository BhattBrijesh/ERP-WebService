import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  FormHelperText,
  IconButton,
  MenuItem,
  Radio,
  Select,
  Skeleton,
  Stack,
  Typography,
  Checkbox,
} from '@mui/material';
import type { SelectChangeEvent } from '@mui/material';
import Grid from '@mui/material/Grid';
import CloseIcon from '@mui/icons-material/Close';
import { useFormik } from 'formik';

import FormInput from '@/Components/ui/FormInput';
import { addBranchValidationSchema } from './AddBranchModelValidation';
import {
  useBoards,
  useBranchTypes,
  useCities,
  useStates,
} from '@/hooks/useMaster';
import type {
  AddBranchForm,
  Branch,
  BranchConfigurationType,
  BranchOption,
  BranchSubmitPayload,
  CreateBranchPayload,
  UpdateBranchPayload,
} from '@/types/branch';
import { COUNTRY_NAME } from '@/Constant/Index';

type BranchOptionWithBoard = BranchOption & {
  board?: string;
  type?: string;
};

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
    height: 44,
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

const sectionTitleSx = {
  fontSize: 15,
  fontWeight: 700,
  color: COLORS.text,
  mb: 1.5,
};

const labelSx = {
  display: 'block',
  mb: 0.75,
  fontSize: 13,
  fontWeight: 500,
  color: COLORS.text,
};

const CONFIGURATION_OPTIONS: {
  value: BranchConfigurationType;
  title: string;
  description: string;
}[] = [
  {
    value: 'START_FROM_SCRATCH',
    title: 'Start from Scratch',
    description: 'Create all Configurations manually',
  },
  {
    value: 'COPY_EXISTING_BRANCH',
    title: 'Copy Existing Branch',
    description: 'Use another branch as a template',
  },
];

const DEFAULTS: AddBranchForm = {
  name: '',
  code: '',
  type: '',
  board: '',
  contactNumber: '',
  countryCode: '+91',
  email: '',
  address: '',
  city: '',
  state: '',
  pinCode: '',
  contactPersonName: '',
  contactPersonEmail: '',
  configurationType: 'START_FROM_SCRATCH',
  sourceBranchId: '',
  isMainBranch: false,
};

const buildInitialValues = (
  branch: Branch | null | undefined,
): AddBranchForm => {
  if (!branch) return DEFAULTS;
  return {
    name: branch.name ?? '',
    code: branch.code ?? '',
    type: branch.type ?? '',
    board: branch.board ?? '',
    contactNumber: branch.contactNumber ?? '',
    countryCode: branch.countryCode ?? '+91',
    email: branch.email ?? '',
    address: branch.address ?? '',
    city: branch.city ?? '',
    state: branch.state ?? '',
    pinCode: branch.pinCode ?? '',
    contactPersonName: branch.contactPersonName ?? '',
    contactPersonEmail: branch.contactPersonEmail ?? '',
    configurationType: branch.configurationType ?? 'START_FROM_SCRATCH',
    sourceBranchId: branch.sourceBranchId ?? '',
    isMainBranch: branch.isMainBranch ?? false,
  };
};

interface Props {
  open: boolean;
  onClose: () => void;
  institutionId: string;
  branches: BranchOptionWithBoard[];
  editingBranch?: Branch | null;
  isLoadingBranch?: boolean;
  onSubmit: (data: BranchSubmitPayload) => void | Promise<void>;
  isSubmitting?: boolean;
  errorMessage?: string | null;
}

function AddBranchModal({
  open,
  onClose,
  institutionId,
  branches,
  editingBranch,
  isLoadingBranch = false,
  onSubmit,
  isSubmitting,
  errorMessage,
}: Props) {
  const isEdit = !!editingBranch || isLoadingBranch;

  // ── Copy option is only possible when at least one OTHER branch exists ──
  const hasCopyableBranches = useMemo(
    () => branches.some((b) => b.id !== editingBranch?.id),
    [branches, editingBranch?.id],
  );

  const visibleConfigurationOptions = useMemo(
    () =>
      hasCopyableBranches
        ? CONFIGURATION_OPTIONS
        : CONFIGURATION_OPTIONS.filter(
            (o) => o.value !== 'COPY_EXISTING_BRANCH',
          ),
    [hasCopyableBranches],
  );

  const { data: boards = [] } = useBoards();
  const { data: branchTypes = [] } = useBranchTypes();
  const { data: states = [] } = useStates(COUNTRY_NAME);

  const [selectedStateCode, setSelectedStateCode] = useState<string | null>(
    null,
  );
  const { data: cities = [] } = useCities(selectedStateCode);

  const formik = useFormik<AddBranchForm>({
    initialValues: buildInitialValues(editingBranch),
    enableReinitialize: true,
    validationSchema: addBranchValidationSchema,
    onSubmit: async (values) => {
      if (isEdit && editingBranch) {
        const payload: UpdateBranchPayload = {
          name: values.name.trim(),
          type: values.type,
          board: values.board,
          contactNumber: values.contactNumber.trim(),
          email: values.email.trim(),
          address: values.address.trim(),
          city: values.city.trim(),
          state: values.state,
          pinCode: values.pinCode.trim(),
          contactPersonName: values.contactPersonName.trim(),
          contactPersonEmail: values.contactPersonEmail.trim(),
          configurationType: values.configurationType,
          isMainBranch: values.isMainBranch,
        };
        if (values.configurationType === 'COPY_EXISTING_BRANCH') {
          payload.sourceBranchId = values.sourceBranchId;
        }
        await onSubmit({ mode: 'edit', id: editingBranch.id, payload });
      } else {
        const payload: CreateBranchPayload = {
          name: values.name.trim(),
          code: values.code.trim(),
          type: values.type,
          board: values.board,
          contactNumber: values.contactNumber.trim(),
          countryCode: values.countryCode,
          email: values.email.trim(),
          address: values.address.trim(),
          city: values.city.trim(),
          state: values.state,
          pinCode: values.pinCode.trim(),
          contactPersonName: values.contactPersonName.trim(),
          contactPersonEmail: values.contactPersonEmail.trim(),
          configurationType: values.configurationType,
          isMainBranch: values.isMainBranch,
          institutionId,
        };
        if (values.configurationType === 'COPY_EXISTING_BRANCH') {
          payload.sourceBranchId = values.sourceBranchId;
        }
        await onSubmit({ mode: 'create', payload });
      }
    },
  });

  const { resetForm, setFieldValue } = formik;

  useEffect(() => {
    if (!open) {
      resetForm();
      setSelectedStateCode(null);
      return;
    }
    if (editingBranch?.state && states.length > 0) {
      const found = states.find((s) => s.name === editingBranch.state);
      setSelectedStateCode(found?.code ?? null);
    }
  }, [open, editingBranch, states, resetForm]);

  // If copying isn't possible, force "Start from Scratch"
  useEffect(() => {
    if (
      !hasCopyableBranches &&
      formik.values.configurationType === 'COPY_EXISTING_BRANCH'
    ) {
      setFieldValue('configurationType', 'START_FROM_SCRATCH');
      setFieldValue('sourceBranchId', '');
    }
  }, [hasCopyableBranches, formik.values.configurationType, setFieldValue]);

  const handleClose = () => {
    resetForm();
    setSelectedStateCode(null);
    onClose();
  };

  const handleStateChange = (e: SelectChangeEvent<string>) => {
    const stateName = e.target.value;
    formik.setFieldValue('state', stateName);
    const found = states.find((s) => s.name === stateName);
    setSelectedStateCode(found?.code ?? null);
    formik.setFieldValue('city', '');
  };

  const stateOptions = useMemo(
    () => states.map((s) => ({ label: s.name, value: s.name })),
    [states],
  );

  const cityOptions = useMemo(
    () => cities.map((c) => ({ label: c.name, value: c.name })),
    [cities],
  );

  const copySourceBranches = useMemo(() => {
    const selectedType = formik.values.type;
    const selectedBoard = formik.values.board;
    const pool = branches.filter((b) => b.id !== editingBranch?.id);

    if (!selectedType && !selectedBoard) return pool;

    const hasMeta = pool.some((b) => b.type || b.board);
    if (!hasMeta) return pool;

    return pool.filter((b) => {
      const typeOk = selectedType ? b.type === selectedType : true;
      const boardOk = selectedBoard ? b.board === selectedBoard : true;
      return typeOk && boardOk;
    });
  }, [branches, editingBranch?.id, formik.values.type, formik.values.board]);

  const isSchool = formik.values.type?.toUpperCase() === 'SCHOOL';

  return (
    <Dialog
      open={open}
      maxWidth="lg"
      fullWidth
      sx={{
        '& .MuiDialog-container': {
          pl: { md: '260px' },
        },
        '& .MuiDialog-paper': {
          borderRadius: '16px',
          maxHeight: '90vh',
          width: '100%',
          maxWidth: 1020,
          margin: 'auto',
        },
      }}
    >
      <Box
        component="form"
        id="add-branch-form"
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
          {isEdit ? 'Edit Branch' : 'Add Branch'}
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
            <Alert severity="error" sx={{ mb: 2, fontSize: 13 }}>
              {errorMessage}
            </Alert>
          )}

          {isLoadingBranch ? (
            <Stack spacing={2}>
              <Skeleton variant="rounded" height={24} width={160} />
              <Grid container spacing={2.25}>
                {Array.from({ length: 6 }).map((_, i) => (
                  <Grid key={i} size={{ xs: 12, sm: 6, md: 4 }}>
                    <Skeleton variant="rounded" height={64} />
                  </Grid>
                ))}
              </Grid>
              <Skeleton
                variant="rounded"
                height={24}
                width={160}
                sx={{ mt: 2 }}
              />
              <Grid container spacing={2.25}>
                {Array.from({ length: 4 }).map((_, i) => (
                  <Grid key={i} size={{ xs: 12, sm: 6, md: 4 }}>
                    <Skeleton variant="rounded" height={64} />
                  </Grid>
                ))}
              </Grid>
              <Skeleton
                variant="rounded"
                height={24}
                width={160}
                sx={{ mt: 2 }}
              />
              <Grid container spacing={2.25}>
                {Array.from({ length: 2 }).map((_, i) => (
                  <Grid key={i} size={{ xs: 12, sm: 6 }}>
                    <Skeleton variant="rounded" height={64} />
                  </Grid>
                ))}
              </Grid>
            </Stack>
          ) : (
            <>
              <Typography sx={sectionTitleSx}>Branch Information</Typography>
              <Grid container spacing={2.25}>
                <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                  <FormInput
                    label="Branch Name"
                    required
                    name="name"
                    placeholder="Enter branch name"
                    value={formik.values.name}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    error={formik.touched.name && Boolean(formik.errors.name)}
                    helperText={formik.touched.name && formik.errors.name}
                    sx={inputSx}
                  />
                </Grid>

                <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                  <FormInput
                    label="Branch Code"
                    required={!isEdit}
                    disabled={isEdit}
                    name="code"
                    placeholder="Enter branch code"
                    value={formik.values.code}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    error={formik.touched.code && Boolean(formik.errors.code)}
                    helperText={formik.touched.code && formik.errors.code}
                    sx={{
                      ...inputSx,
                      ...(isEdit && {
                        '& .MuiOutlinedInput-root': {
                          ...inputSx['& .MuiOutlinedInput-root'],
                          backgroundColor: '#F8FAFC',
                        },
                      }),
                    }}
                  />
                </Grid>

                <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                  <FormInput
                    label="Contact Number"
                    required
                    name="contactNumber"
                    placeholder="Enter mobile number"
                    slotProps={{
                      htmlInput: { maxLength: 10, inputMode: 'numeric' },
                    }}
                    value={formik.values.contactNumber}
                    onChange={formik.handleChange}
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

                <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                  <FormInput
                    label="Email Address"
                    required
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

                <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                  <Typography component="label" sx={labelSx}>
                    Branch Type
                    <Box component="span" sx={{ color: COLORS.error, ml: 0.4 }}>
                      *
                    </Box>
                  </Typography>
                  <Select
                    fullWidth
                    displayEmpty
                    size="small"
                    name="type"
                    value={formik.values.type}
                    onChange={(e) => {
                      formik.handleChange(e);
                      formik.setFieldValue('sourceBranchId', '');
                    }}
                    onBlur={formik.handleBlur}
                    sx={inputSx}
                    error={formik.touched.type && Boolean(formik.errors.type)}
                    renderValue={(v) =>
                      v
                        ? (branchTypes.find((o) => o.code === v)?.name ?? v)
                        : 'Select Branch type'
                    }
                  >
                    {branchTypes.length === 0 && (
                      <MenuItem value="" disabled>
                        Loading...
                      </MenuItem>
                    )}
                    {branchTypes.map((o) => (
                      <MenuItem key={o.id} value={o.code} sx={{ fontSize: 14 }}>
                        {o.name}
                      </MenuItem>
                    ))}
                  </Select>
                  {formik.touched.type && formik.errors.type && (
                    <FormHelperText
                      sx={{ color: COLORS.error, ml: 0, mt: 0.5, fontSize: 12 }}
                    >
                      {formik.errors.type}
                    </FormHelperText>
                  )}
                </Grid>

                {isSchool && (
                  <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                    <Typography component="label" sx={labelSx}>
                      Board/Affiliation
                      <Box
                        component="span"
                        sx={{ color: COLORS.error, ml: 0.4 }}
                      >
                        *
                      </Box>
                    </Typography>
                    <Select
                      fullWidth
                      displayEmpty
                      size="small"
                      name="board"
                      value={formik.values.board}
                      onChange={(e) => {
                        formik.handleChange(e);
                        formik.setFieldValue('sourceBranchId', '');
                      }}
                      onBlur={formik.handleBlur}
                      sx={inputSx}
                      error={
                        formik.touched.board && Boolean(formik.errors.board)
                      }
                      renderValue={(v) =>
                        v
                          ? (boards.find((o) => o.code === v)?.name ?? v)
                          : 'Select Board/Affiliation'
                      }
                    >
                      {boards.length === 0 && (
                        <MenuItem value="" disabled>
                          Loading...
                        </MenuItem>
                      )}
                      {boards.map((o) => (
                        <MenuItem
                          key={o.id}
                          value={o.code}
                          sx={{ fontSize: 14 }}
                        >
                          {o.name}
                        </MenuItem>
                      ))}
                    </Select>
                    {formik.touched.board && formik.errors.board && (
                      <FormHelperText
                        sx={{
                          color: COLORS.error,
                          ml: 0,
                          mt: 0.5,
                          fontSize: 12,
                        }}
                      >
                        {formik.errors.board}
                      </FormHelperText>
                    )}
                  </Grid>
                )}
              </Grid>

              <Typography sx={{ ...sectionTitleSx, mt: 2.75 }}>
                Branch Address
              </Typography>
              <Grid container spacing={2.25}>
                <Grid size={{ xs: 12 }}>
                  <FormInput
                    label="Address"
                    required
                    name="address"
                    placeholder="Enter address"
                    value={formik.values.address}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    error={
                      formik.touched.address && Boolean(formik.errors.address)
                    }
                    helperText={formik.touched.address && formik.errors.address}
                    sx={inputSx}
                  />
                </Grid>

                <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                  <Typography component="label" sx={labelSx}>
                    State
                    <Box component="span" sx={{ color: COLORS.error, ml: 0.4 }}>
                      *
                    </Box>
                  </Typography>
                  <Select
                    fullWidth
                    displayEmpty
                    size="small"
                    name="state"
                    value={formik.values.state}
                    onChange={handleStateChange}
                    onBlur={formik.handleBlur}
                    sx={inputSx}
                    error={formik.touched.state && Boolean(formik.errors.state)}
                    renderValue={(v) => v || 'Select State'}
                  >
                    {stateOptions.length === 0 && (
                      <MenuItem value="" disabled>
                        Loading...
                      </MenuItem>
                    )}
                    {stateOptions.map((o) => (
                      <MenuItem
                        key={o.value}
                        value={o.value}
                        sx={{ fontSize: 14 }}
                      >
                        {o.label}
                      </MenuItem>
                    ))}
                  </Select>
                  {formik.touched.state && formik.errors.state && (
                    <FormHelperText
                      sx={{ color: COLORS.error, ml: 0, mt: 0.5, fontSize: 12 }}
                    >
                      {formik.errors.state}
                    </FormHelperText>
                  )}
                </Grid>

                <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                  <Typography component="label" sx={labelSx}>
                    City
                    <Box component="span" sx={{ color: COLORS.error, ml: 0.4 }}>
                      *
                    </Box>
                  </Typography>
                  <Select
                    fullWidth
                    displayEmpty
                    size="small"
                    name="city"
                    value={formik.values.city}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    disabled={!selectedStateCode}
                    sx={inputSx}
                    error={formik.touched.city && Boolean(formik.errors.city)}
                    renderValue={(v) =>
                      v
                        ? v
                        : selectedStateCode
                          ? 'Select City'
                          : 'Select State first'
                    }
                  >
                    {cityOptions.length === 0 && (
                      <MenuItem value="" disabled>
                        {selectedStateCode ? 'No cities' : 'Select State first'}
                      </MenuItem>
                    )}
                    {cityOptions.map((o) => (
                      <MenuItem
                        key={o.value}
                        value={o.value}
                        sx={{ fontSize: 14 }}
                      >
                        {o.label}
                      </MenuItem>
                    ))}
                  </Select>
                  {formik.touched.city && formik.errors.city && (
                    <FormHelperText
                      sx={{ color: COLORS.error, ml: 0, mt: 0.5, fontSize: 12 }}
                    >
                      {formik.errors.city}
                    </FormHelperText>
                  )}
                </Grid>

                <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                  <FormInput
                    label="PIN Code"
                    required
                    name="pinCode"
                    placeholder="Enter PIN code"
                    slotProps={{
                      htmlInput: { maxLength: 6, inputMode: 'numeric' },
                    }}
                    value={formik.values.pinCode}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    error={
                      formik.touched.pinCode && Boolean(formik.errors.pinCode)
                    }
                    helperText={formik.touched.pinCode && formik.errors.pinCode}
                    sx={inputSx}
                  />
                </Grid>
              </Grid>

              <Typography sx={{ ...sectionTitleSx, mt: 2.75 }}>
                Login Information
              </Typography>
              <Grid container spacing={2.25}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <FormInput
                    label="Contact Person Name"
                    required
                    name="contactPersonName"
                    placeholder="Enter full name"
                    value={formik.values.contactPersonName}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    error={
                      formik.touched.contactPersonName &&
                      Boolean(formik.errors.contactPersonName)
                    }
                    helperText={
                      formik.touched.contactPersonName &&
                      formik.errors.contactPersonName
                    }
                    sx={inputSx}
                  />
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <FormInput
                    label="Email Address"
                    required
                    name="contactPersonEmail"
                    placeholder="Enter email address"
                    value={formik.values.contactPersonEmail}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    error={
                      formik.touched.contactPersonEmail &&
                      Boolean(formik.errors.contactPersonEmail)
                    }
                    helperText={
                      formik.touched.contactPersonEmail &&
                      formik.errors.contactPersonEmail
                    }
                    sx={inputSx}
                  />
                </Grid>
              </Grid>

              <Typography sx={{ ...sectionTitleSx, mt: 2.75 }}>
                Branch Configuration
              </Typography>
              <Typography sx={{ fontSize: 13, color: '#475569', mb: 1.5 }}>
                How would you like to configure this branch?
              </Typography>

              <Grid container spacing={2.25} sx={{ alignItems: 'flex-start' }}>
                <Grid size={{ xs: 12, md: 8 }}>
                  <Box
                    sx={{
                      display: 'grid',
                      gridTemplateColumns: {
                        xs: '1fr',
                        sm:
                          visibleConfigurationOptions.length > 1
                            ? '1fr 1fr'
                            : '1fr',
                      },
                      gap: 2,
                      // keep a single card from stretching too wide
                      ...(visibleConfigurationOptions.length === 1 && {
                        maxWidth: 360,
                      }),
                    }}
                  >
                    {visibleConfigurationOptions.map((opt) => {
                      const selected =
                        formik.values.configurationType === opt.value;
                      return (
                        <Box
                          key={opt.value}
                          onClick={() => {
                            formik.setFieldValue(
                              'configurationType',
                              opt.value,
                            );
                            if (opt.value === 'START_FROM_SCRATCH') {
                              formik.setFieldValue('sourceBranchId', '');
                            }
                          }}
                          sx={{
                            display: 'flex',
                            alignItems: 'flex-start',
                            gap: 1,
                            p: 2,
                            minHeight: 82,
                            border: '1px solid',
                            borderColor: selected ? '#1A4277' : COLORS.border,
                            borderRadius: '10px',
                            cursor: 'pointer',
                            backgroundColor: selected ? '#EFF6FF' : '#FFFFFF',
                            transition: 'all .15s ease',
                            '&:hover': { borderColor: COLORS.borderHover },
                          }}
                        >
                          <Radio
                            checked={selected}
                            size="small"
                            sx={{ p: 0.25, mt: 0.25 }}
                          />
                          <Box>
                            <Typography
                              sx={{
                                fontSize: 14,
                                fontWeight: 600,
                                color: COLORS.text,
                              }}
                            >
                              {opt.title}
                            </Typography>
                            <Typography
                              sx={{
                                fontSize: 12.5,
                                color: '#64748B',
                                mt: 0.25,
                              }}
                            >
                              {opt.description}
                            </Typography>
                          </Box>
                        </Box>
                      );
                    })}
                  </Box>
                </Grid>

                {hasCopyableBranches &&
                  formik.values.configurationType ===
                    'COPY_EXISTING_BRANCH' && (
                    <Grid size={{ xs: 12, md: 4 }}>
                      <Typography component="label" sx={labelSx}>
                        Copy From
                        <Box
                          component="span"
                          sx={{ color: COLORS.error, ml: 0.4 }}
                        >
                          *
                        </Box>
                      </Typography>
                      <Select
                        fullWidth
                        displayEmpty
                        size="small"
                        name="sourceBranchId"
                        value={formik.values.sourceBranchId}
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                        sx={inputSx}
                        error={
                          formik.touched.sourceBranchId &&
                          Boolean(formik.errors.sourceBranchId)
                        }
                        renderValue={(v) => {
                          if (!v) return 'Select branch';
                          const b = branches.find((x) => x.id === v);
                          return b
                            ? `${b.name}${b.isMainBranch ? ' (Main)' : ''}`
                            : v;
                        }}
                      >
                        {copySourceBranches.length === 0 && (
                          <MenuItem value="" disabled>
                            {formik.values.type || formik.values.board
                              ? 'No branches match the selected type / board'
                              : 'No branches available'}
                          </MenuItem>
                        )}
                        {copySourceBranches.map((b) => (
                          <MenuItem
                            key={b.id}
                            value={b.id}
                            sx={{ fontSize: 14 }}
                          >
                            {b.name}
                            {b.isMainBranch ? ' (Main)' : ''}
                          </MenuItem>
                        ))}
                      </Select>
                      <FormHelperText
                        sx={{ ml: 0, mt: 0.5, fontSize: 12, color: '#64748B' }}
                      >
                        (Will copy the academic sessions, classes &amp; bank
                        details)
                      </FormHelperText>
                      {formik.touched.sourceBranchId &&
                        formik.errors.sourceBranchId && (
                          <FormHelperText
                            sx={{
                              color: COLORS.error,
                              ml: 0,
                              mt: 0.25,
                              fontSize: 12,
                            }}
                          >
                            {formik.errors.sourceBranchId}
                          </FormHelperText>
                        )}
                    </Grid>
                  )}
              </Grid>

              <Box sx={{ mt: 2 }}>
                <FormControlLabel
                  control={
                    <Checkbox
                      size="small"
                      name="isMainBranch"
                      checked={formik.values.isMainBranch}
                      onChange={formik.handleChange}
                    />
                  }
                  label={
                    <Typography sx={{ fontSize: 13, color: COLORS.text }}>
                      Mark this as the main branch
                    </Typography>
                  }
                />
              </Box>
            </>
          )}
        </DialogContent>

        <DialogActions sx={{ p: 2.25, gap: 2, justifyContent: 'center' }}>
          <Button
            onClick={handleClose}
            variant="outlined"
            sx={{
              minWidth: 120,
              height: 42,
              textTransform: 'none',
              borderRadius: '8px',
              color: '#1A4277',
              borderColor: '#1A4277',
              fontWeight: 500,
              fontSize: 14,
            }}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={isLoadingBranch || isSubmitting || !formik.dirty}
            variant="contained"
            disableElevation
            sx={{
              minWidth: 150,
              height: 42,
              textTransform: 'none',
              borderRadius: '8px',
              backgroundColor: '#FFA10A',
              fontWeight: 500,
              fontSize: 14,
              '&:hover': { backgroundColor: '#E69100' },
              '&.Mui-disabled': { backgroundColor: '#FCD9A0', color: '#fff' },
            }}
          >
            {isLoadingBranch
              ? 'Loading...'
              : isSubmitting
                ? isEdit
                  ? 'Updating...'
                  : 'Creating...'
                : isEdit
                  ? 'Update Branch'
                  : 'Create Branch'}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}

export default AddBranchModal;

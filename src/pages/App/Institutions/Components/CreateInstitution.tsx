import { useEffect, useMemo, useState } from 'react';
import { useFormik } from 'formik';
import { generatePath, useNavigate, useParams } from 'react-router-dom';
import {
  Alert,
  Avatar,
  Box,
  Button,
  CircularProgress,
  IconButton,
  Paper,
  Switch,
  Typography,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import { toast } from 'react-toastify';

import FormInput from '@/Components/ui/FormInput';
import FormSelect from '@/Components/ui/FormSelect';
import LogoUpload from '@/Components/ui/LogoUpload';
import ReviewDialog, { type ReviewSection } from '@/Components/ui/ReviewDialog';
import SuccessDialog from '@/Components/ui/SuccessDialog';
import { COLORS } from '@/Components/ui/StyledFields';
import successGif from '@/assets/Success.gif';

import {
  COUNTRY_CODE,
  EMPTY_INSTITUTION_FORM,
  ADMIN_ROLE_LABEL,
  ADMIN_ROLE_VALUE,
  ADMIN_ROLE_OPTIONS,
} from '@/Constant/Institution';
import {
  useCreateInstitution,
  useInstitution,
  useUpdateInstitution,
  useUpdateInstitutionStatus,
} from '@/hooks/useInstitutions';
import { getInstitutions } from '@/api/institutionApi';
import { getFieldProps } from '@/utils/formik';
import { getErrorMessage } from '@/utils/getErrorMessage';
import { toInstitutionFormValues } from '@/utils/institutionMappers';
import type {
  CreateInstitutionForm,
  CreateInstitutionPayload,
} from '@/types/institution';

import { createInstitutionSchema, editInstitutionSchema } from '../validation';
import { ROUTES } from '@/routes/paths';

const gridSx = {
  display: 'grid',
  gap: 2,
  gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' },
};
const cardSx = { bgcolor: '#fff', borderRadius: 3, p: 3, boxShadow: 'none' };
const sectionTitleSx = {
  fontSize: 17,
  fontWeight: 700,
  color: COLORS.text,
  mb: 2,
};
const backBtnSx = {
  width: 36,
  height: 36,
  p: 0,
  borderRadius: '8px',
  border: `1px solid ${COLORS.border}`,
  bgcolor: '#fff',
  '&:hover': { bgcolor: '#f8fafc' },
};

function CreateInstitution() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);

  const { data: institution, isLoading: institutionLoading } =
    useInstitution(id);

  const createMutation = useCreateInstitution();
  const updateMutation = useUpdateInstitution();
  const statusMutation = useUpdateInstitutionStatus();
  const saving =
    createMutation.isPending ||
    updateMutation.isPending ||
    statusMutation.isPending;

  const [reviewOpen, setReviewOpen] = useState(false);
  const [successOpen, setSuccessOpen] = useState(false);
  const [apiError, setApiError] = useState('');
  // id of the newly-created (or edited) institution — used for navigation
  const [resolvedId, setResolvedId] = useState<string | null>(null);

  const initialValues = useMemo(
    () =>
      institution
        ? toInstitutionFormValues(institution)
        : EMPTY_INSTITUTION_FORM,
    [institution],
  );

  const formik = useFormik<CreateInstitutionForm>({
    initialValues: {
      ...initialValues,
      role: initialValues.role || ADMIN_ROLE_VALUE,
    },
    enableReinitialize: true,
    validationSchema: isEdit ? editInstitutionSchema : createInstitutionSchema,
    onSubmit: (_values, { setSubmitting }) => {
      setSubmitting(false);
      setReviewOpen(true);
    },
  });

  const { values } = formik;
  const field = (name: keyof CreateInstitutionForm) =>
    getFieldProps(formik, name);

  const infoChanged =
    isEdit &&
    (Object.keys(initialValues) as (keyof CreateInstitutionForm)[]).some(
      (key) => key !== 'isActive' && values[key] !== initialValues[key],
    );
  const statusChanged = isEdit && values.isActive !== initialValues.isActive;
  const nextStatus = values.isActive ? 'ACTIVE' : 'INACTIVE';

  const logoUrl = useMemo(
    () => (values.logo ? URL.createObjectURL(values.logo) : null),
    [values.logo],
  );
  useEffect(() => {
    return () => {
      if (logoUrl) URL.revokeObjectURL(logoUrl);
    };
  }, [logoUrl]);

  if (isEdit && institutionLoading) {
    return (
      <Box sx={{ p: 6, display: 'grid', placeItems: 'center' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (isEdit && !institution) {
    return (
      <Typography sx={{ p: 4, color: COLORS.headText }}>
        Institution not found
      </Typography>
    );
  }

  const reviewLogo = logoUrl ?? institution?.logoUrl ?? null;

  const reviewSections: ReviewSection[] = [
    {
      title: 'Institution Details',
      rows: [
        {
          label: 'Logo',
          value: reviewLogo ? (
            <Avatar
              src={reviewLogo}
              variant="rounded"
              sx={{ width: 44, height: 44 }}
            />
          ) : (
            '-'
          ),
        },
        { label: 'Institution Name', value: values.name },
        { label: 'Institution Code', value: values.code },
        { label: 'Contact Number', value: values.contactNumber },
        { label: 'Website', value: values.website },
        { label: 'Email Address', value: values.email },
      ],
    },
    {
      title: 'Administration Account',
      rows: [
        { label: 'Contact Person Full Name', value: values.contactName },
        { label: 'Email Address', value: values.workEmail },
        { label: 'Phone', value: values.phone },
        { label: 'User Role', value: ADMIN_ROLE_LABEL },
      ],
    },
  ];

  const buildPayload = (): CreateInstitutionPayload => ({
    name: values.name.trim(),
    code: values.code.trim(),
    website: /^https?:\/\//i.test(values.website)
      ? values.website
      : `https://${values.website}`,
    email: values.email.trim(),
    contactNumber: values.contactNumber,
    contactPersonName: values.contactName.trim(),
    contactPersonEmail: values.workEmail.trim(),
    contactPersonNumber: values.phone,
    countryCode: COUNTRY_CODE,
    role: values.role,
    logoUrl: institution?.logoUrl ?? null,
  });

  const handleConfirm = async () => {
    try {
      setApiError('');

      // ---------- CREATE ----------
      if (!isEdit) {
        const created = await createMutation.mutateAsync(buildPayload());

        // Try common id shapes returned by APIs
        let newId: string | undefined =
          created?.id ??
          (created as { _id?: string })?._id ??
          (created as { data?: { id?: string } })?.data?.id;

        if (!newId) {
          const res = await getInstitutions({
            search: values.code.trim(),
            limit: 10,
          });
          const match =
            res?.items?.find((r) => r.code === values.code.trim()) ??
            res?.items?.[0];
          newId = match?.id;
        }

        setResolvedId(newId ?? null);

        if (!newId) {
          toast.error('Institution created, but its id could not be resolved.');
        }

        setReviewOpen(false);
        setSuccessOpen(true);
        return;
      }

      // ---------- UPDATE ----------
      if (infoChanged) {
        await updateMutation.mutateAsync({
          id: id as string,
          payload: {
            ...buildPayload(),
            status: statusChanged
              ? nextStatus
              : (institution?.status ?? nextStatus),
          },
        });
      } else {
        await statusMutation.mutateAsync({
          id: id as string,
          status: nextStatus.toLowerCase(),
        });
      }

      setResolvedId(id as string);
      setReviewOpen(false);
      setSuccessOpen(true);
    } catch (err) {
      setApiError(getErrorMessage(err));
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <Box
      component="form"
      noValidate
      onSubmit={(e) => {
        if (isEdit && statusChanged && !infoChanged) {
          e.preventDefault();
          setReviewOpen(true);
          return;
        }
        formik.handleSubmit(e);
      }}
      sx={{ p: '20px', display: 'flex', flexDirection: 'column', gap: 3 }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        <IconButton onClick={() => navigate(-1)} sx={backBtnSx}>
          <ArrowBackIcon fontSize="small" sx={{ color: COLORS.text }} />
        </IconButton>
        <Typography sx={{ fontSize: 24, fontWeight: 700, color: COLORS.text }}>
          {isEdit ? 'Edit Institution' : 'Create Institution'}
        </Typography>

        {isEdit && (
          <Box
            sx={{ ml: 'auto', display: 'flex', alignItems: 'center', gap: 1.5 }}
          >
            <Box sx={{ textAlign: 'right' }}>
              <Typography
                sx={{ fontSize: 14, fontWeight: 600, color: COLORS.text }}
              >
                Set as Active Institute
              </Typography>
              <Typography sx={{ fontSize: 12, color: COLORS.headText }}>
                Enable or disable this Institute
              </Typography>
            </Box>
            <Switch
              checked={values.isActive}
              onChange={(e) =>
                formik.setFieldValue('isActive', e.target.checked)
              }
              sx={{
                '& .MuiSwitch-switchBase.Mui-checked': { color: '#fff' },
                '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                  bgcolor: '#1A4277',
                  opacity: 1,
                },
              }}
            />
          </Box>
        )}
      </Box>

      <Paper sx={cardSx}>
        <Box
          sx={{
            display: 'flex',
            gap: 4,
            flexDirection: { xs: 'column', md: 'row' },
          }}
        >
          <LogoUpload
            currentUrl={institution?.logoUrl}
            onChange={(file) => formik.setFieldValue('logo', file)}
          />

          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography sx={sectionTitleSx}>Institution Details</Typography>

            <Box sx={gridSx}>
              <FormInput
                label="Institution Name"
                required
                placeholder="Enter institution name"
                {...field('name')}
              />
              <FormInput
                label="Institution Code"
                required
                placeholder="Enter code"
                {...field('code')}
              />
              <FormInput
                label="Contact Number"
                required
                placeholder="Enter Contact Number"
                {...field('contactNumber')}
                inputProps={{
                  maxLength: 10,
                  inputMode: 'numeric',
                  onChange: (e) => {
                    const value = e.target.value
                      .replace(/[^0-9]/g, '')
                      .slice(0, 10);
                    field('contactNumber').onChange(value);
                  },
                }}
              />
              <FormInput
                label="Website"
                required
                placeholder="www.schoolwebsite.com"
                {...field('website')}
              />
              <FormInput
                label="Email Address"
                required
                type="email"
                placeholder="example@school.com"
                {...field('email')}
              />
            </Box>
          </Box>
        </Box>
      </Paper>

      <Paper sx={cardSx}>
        <Typography sx={sectionTitleSx}>
          {isEdit ? 'Administration Account' : 'Administrator Account'}
        </Typography>

        <Box sx={gridSx}>
          <FormInput
            label="Contact Person Full Name"
            required
            placeholder="Enter Full Name"
            {...field('contactName')}
          />
          <FormInput
            label="Work Email Address"
            required
            type="email"
            placeholder="example@school.com"
            {...field('workEmail')}
          />
          <Box sx={{ display: { xs: 'none', md: 'block' } }} />

          <FormInput
            label="Phone Number"
            required={!isEdit}
            placeholder="Enter Phone Number"
            {...field('phone')}
          />

          <FormSelect
            label="User Role"
            required
            options={ADMIN_ROLE_OPTIONS}
            disabled
            {...field('role')}
          />
        </Box>

        {!isEdit && (
          <Alert
            icon={
              <Box
                sx={{
                  width: 40,
                  height: 40,
                  borderRadius: '50%',
                  bgcolor: '#fff',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                <InfoOutlinedIcon sx={{ color: '#ea580c', fontSize: 22 }} />
              </Box>
            }
            sx={{
              mt: 3,
              bgcolor: '#ffedd5',
              border: '1px solid #fed7aa',
              color: COLORS.text,
              borderRadius: 2,
              alignItems: 'center',
              '& .MuiAlert-icon': { p: 0, mr: 2, opacity: 1 },
              '& .MuiAlert-message': { p: 0 },
            }}
          >
            A temporary password will be generated automatically. A welcome
            email with login instructions will be sent to the registered email
            address.
            <br />
            The user will be prompted to change their password after first
            login.
          </Alert>
        )}
      </Paper>

      <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
        <Button
          type="button"
          variant="outlined"
          onClick={() => navigate(-1)}
          sx={{
            px: 4,
            bgcolor: '#fff',
            borderColor: '#1A4277',
            color: '#1A4277',
            fontWeight: 600,
            textTransform: 'none',
          }}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          variant="contained"
          disableElevation
          disabled={isEdit && !infoChanged && !statusChanged}
          sx={{
            px: 4,
            bgcolor: '#FEA501',
            color: '#fff',
            fontWeight: 500,
            textTransform: 'none',
            '&:hover': { bgcolor: '#e69500' },
            '&.Mui-disabled': {
              bgcolor: '#FEA501',
              color: '#fff',
              opacity: 0.5,
            },
          }}
        >
          Continue
        </Button>
      </Box>

      <ReviewDialog
        open={reviewOpen}
        title="Review Institution Info"
        sections={reviewSections}
        confirmText={isEdit ? 'Confirm & Update' : 'Confirm & Create'}
        loadingText={isEdit ? 'Updating...' : 'Creating...'}
        loading={saving}
        error={apiError}
        onEdit={() => {
          setApiError('');
          setReviewOpen(false);
        }}
        onConfirm={handleConfirm}
      />

      <SuccessDialog
        open={successOpen}
        image={successGif}
        title={
          isEdit
            ? 'Institution Updated Successfully'
            : 'Institution Created Successfully'
        }
        message={
          isEdit ? (
            <>
              Details of {values.name} has been updated and Admin user has been
              notified.
            </>
          ) : (
            <>
              {values.name} has been created.
              <br />
              Login credentials will be sent to the admin user via their
              registered email address.
            </>
          )
        }
        buttonText={isEdit ? 'Go to Institutions' : 'Go to Institution'}
        secondaryText={isEdit ? 'Close' : undefined}
        // EDIT mode → user clicked "Close" → go to institutions list
        onSecondary={() => {
          setSuccessOpen(false);
          navigate(ROUTES.INSTITUTIONS);
        }}
        // PRIMARY button action
        onAction={() => {
          setSuccessOpen(false);

          // EDIT → go to institutions list
          if (isEdit) {
            navigate(ROUTES.INSTITUTIONS);
            return;
          }

          // CREATE → go to the new institution's details page
          const targetId = resolvedId ?? id;
          navigate(
            targetId
              ? generatePath(ROUTES.INSTITUTION_DETAILS, { id: targetId })
              : ROUTES.INSTITUTIONS,
          );
        }}
      />
    </Box>
  );
}

export default CreateInstitution;

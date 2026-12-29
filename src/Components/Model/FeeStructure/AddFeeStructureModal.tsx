import { useEffect, useMemo, useRef, type ChangeEvent } from 'react';
import { useFormik, FieldArray, FormikProvider, getIn } from 'formik';
import {
  Alert,
  Box,
  Button,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Switch,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined';

import FormSelect, { type SelectOption } from '@/Components/ui/FormSelect';
import InlineSelect from '@/Components/ui/InlineSelect';
import { COLORS, StyledDialog } from '@/Components/ui/StyledFields';
import {
  EMPTY_FEE_STRUCTURE_FORM,
  EMPTY_ITEM_ROW,
} from '@/Constant/FeeStructure';
import {
  useFeeCategories,
  useGracePeriods,
  usePaymentPlans,
} from '@/hooks/useMasterData';
import { useClassList } from '@/hooks/useClass';
import type { FeeStructure, FeeStructureForm } from '@/types/feeStructure';
import {
  addSchoolFeeStructureSchema,
  addCollegeFeeStructureSchema,
  editSchoolFeeStructureSchema,
  editCollegeFeeStructureSchema,
} from './validation';

const BRAND_ORANGE = '#FEA501';
const BRAND_NAVY = '#1A4277';

const topRowSx = {
  display: 'grid',
  gap: 3,
  gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
};

// const GRID_COLS = '1.4fr 1.2fr 1fr 1.4fr 90px 40px';

const GRID_COLS =
  'minmax(150px, 1.4fr) minmax(140px, 1.2fr) minmax(110px, 1fr) minmax(150px, 1.4fr) 90px 40px';

const TABLE_MIN_WIDTH = 800;

const resolveGraceValue = (
  raw: string | null | undefined,
  options: SelectOption[],
): string => {
  if (!raw) return '';
  const needle = String(raw).trim().toLowerCase();
  const found = options.find(
    (o) =>
      o.label.trim().toLowerCase() === needle ||
      ((o.meta?.name as string | undefined) ?? '').trim().toLowerCase() ===
        needle ||
      String(o.meta?.days ?? '') === String(raw),
  );
  return found?.value ?? '';
};

const buildInitialValues = (
  fs: FeeStructure | null,
  classOptions: SelectOption[],
  gracePeriodOptions: SelectOption[],
): FeeStructureForm => {
  if (!fs) return EMPTY_FEE_STRUCTURE_FORM;

  const classOpt = classOptions.find((o) => o.value === fs.classId);

  return {
    classId: classOpt?.value ?? fs.classId,
    gracePeriod: resolveGraceValue(fs.gracePeriod, gracePeriodOptions),
    isPublish: fs.isPublish,
    isActive: fs.isActive,
    items:
      fs.items?.length > 0
        ? fs.items.map((i) => ({
            id: i.id, // <-- CRITICAL FOR UPDATE
            feeCategoryId: i.feeCategoryId,
            feeCategoryName: i.feeCategoryName,
            frequency: i.frequency,
            occurrences: String(i.occurrences),
            feeAmount: String(i.feeAmount),
            isAllowPartialPayment: i.isAllowPartialPayment,
          }))
        : [{ ...EMPTY_ITEM_ROW }],
  };
};

interface GracePeriodFieldProps {
  value: string;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  options: SelectOption[];
  loading: boolean;
  error?: boolean;
  helperText?: string;
  onBlur?: string;
}

const GracePeriodField = ({
  value,
  onChange,
  options,
  loading,
  error,
  helperText,
}: GracePeriodFieldProps) => (
  <FormSelect
    label="Grace Period"
    required
    options={options}
    placeholder={loading ? 'Loading...' : 'Select Grace Period'}
    disabled={loading}
    value={value}
    onChange={onChange}
    error={error}
    helperText={helperText}
  />
);

interface Props {
  open: boolean;
  onClose: () => void;
  onSubmit: (
    values: FeeStructureForm,
    original: FeeStructure | null,
    mode: 'save' | 'publish',
  ) => void | Promise<void>;
  feeStructure?: FeeStructure | null;
  branchId?: string;
  branchType?: string;
  institutionName?: string;
  isSubmitting?: boolean;
  errorMessage?: string | null;
}
function AddFeeStructureModal({
  open,
  onClose,
  onSubmit,
  feeStructure = null,
  branchId,
  branchType,
  isSubmitting = false,
  errorMessage,
}: Props) {
  const isEdit = !!feeStructure;
  const isCollege = (branchType ?? '').toUpperCase() === 'COLLEGE';

  const { data: classListData, isLoading: loadingClasses } = useClassList({
    page: 1,
    pageSize: 100,
    branchId,
  });

  const classItems = classListData?.items ?? [];

  const activeClassItems = useMemo(
    () =>
      classItems.filter((c) => c.status === 'ACTIVE' || c.isActive === true),
    [classItems],
  );

  const classOptions = useMemo<SelectOption[]>(() => {
    const seen = new Set<string>();
    const opts: SelectOption[] = [];
    activeClassItems.forEach((c) => {
      if (c.id && !seen.has(c.id)) {
        seen.add(c.id);
        opts.push({
          label: c.displayName || c.name,
          value: c.id,
          meta: {
            name: c.name,
            displayName: c.displayName,
            programName: c.programName ?? c.name,
          },
        });
      }
    });

    if (
      feeStructure?.classId &&
      !opts.some((o) => o.value === feeStructure.classId)
    ) {
      opts.unshift({
        label:
          feeStructure.class?.displayName ||
          feeStructure.class?.name ||
          feeStructure.classId,
        value: feeStructure.classId,
        meta: { name: feeStructure.class?.name },
      });
    }

    return opts;
  }, [activeClassItems, feeStructure]);

  const { data: feeCategoryOptions = [], isLoading: loadingFees } =
    useFeeCategories();

  const { data: gracePeriodOptions = [], isLoading: loadingGrace } =
    useGracePeriods();

  const { data: frequencyOptions = [], isLoading: loadingFreq } =
    usePaymentPlans();

  const initialValues = useMemo(
    () => buildInitialValues(feeStructure, classOptions, gracePeriodOptions),
    [feeStructure, classOptions, gracePeriodOptions],
  );

  const formik = useFormik<FeeStructureForm>({
    initialValues,
    validationSchema: isCollege
      ? isEdit
        ? editCollegeFeeStructureSchema
        : addCollegeFeeStructureSchema
      : isEdit
        ? editSchoolFeeStructureSchema
        : addSchoolFeeStructureSchema,
    enableReinitialize: true,
    onSubmit: () => {},
  });

  const { values, resetForm, setFieldValue } = formik;
  const busy = isSubmitting || formik.isSubmitting;
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) resetForm();
  }, [open, resetForm]);

  useEffect(() => {
    if (errorMessage)
      contentRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  }, [errorMessage, formik.submitCount]);

  const getOccurrencesForFrequency = (frequencyValue: string): string => {
    const opt = frequencyOptions.find((o) => o.value === frequencyValue);
    const duration = opt?.meta?.duration as number | undefined;
    return duration != null ? String(duration) : '';
  };

  const touchAllItems = () => {
    const touchedItems = values.items.map(() => ({
      feeCategoryId: true,
      feeCategoryName: true,
      frequency: true,
      occurrences: true,
      feeAmount: true,
      isAllowPartialPayment: true,
    }));
    formik.setTouched({ ...formik.touched, items: touchedItems }, true);
  };

  const submitSave = async () => {
    const errors = await formik.validateForm();
    formik.setTouched(
      Object.fromEntries(Object.keys(values).map((k) => [k, true])) as never,
      true,
    );
    touchAllItems();
    if (Object.keys(errors).length > 0) return;
    await onSubmit(values, feeStructure, 'save');
  };

  const submitPublish = async () => {
    const errors = await formik.validateForm();
    formik.setTouched(
      Object.fromEntries(Object.keys(values).map((k) => [k, true])) as never,
      true,
    );
    touchAllItems();
    if (Object.keys(errors).length > 0) return;
    await onSubmit(values, feeStructure, 'publish');
  };

  const getAvailableCategories = (currentIndex: number) => {
    const chosenElsewhere = new Set(
      values.items
        .filter((_, i) => i !== currentIndex)
        .map((i) => i.feeCategoryId)
        .filter(Boolean),
    );
    return feeCategoryOptions.filter((o) => !chosenElsewhere.has(o.value));
  };

  const itemError = (index: number, field: string) =>
    getIn(formik.errors, `items[${index}].${field}`) as string | undefined;
  const itemTouched = (index: number, field: string) =>
    getIn(formik.touched, `items[${index}].${field}`) as boolean | undefined;

  const flatErrors: string[] = useMemo(() => {
    const out: string[] = [];
    const walk = (err: unknown, path: string) => {
      if (!err) return;
      if (typeof err === 'string') {
        out.push(`${path ? path + ': ' : ''}${err}`);
        return;
      }
      if (Array.isArray(err)) {
        err.forEach((v, i) => walk(v, `${path ? path + '.' : ''}${i + 1}`));
        return;
      }
      if (typeof err === 'object') {
        Object.entries(err as Record<string, unknown>).forEach(([k, v]) =>
          walk(v, path ? `${path}.${k}` : k),
        );
      }
    };
    walk(formik.errors, '');
    return out;
  }, [formik.errors]);

  return (
    <StyledDialog
      open={open}
      maxWidth="md"
      fullWidth
      sx={{
        '& .MuiDialog-paper': {
          maxHeight: '90vh',
          m: { xs: 1, sm: 4 },
          width: { xs: 'calc(100% - 16px)', sm: undefined },
        },
      }}
    >
      <FormikProvider value={formik}>
        <Box component="form" noValidate onSubmit={(e) => e.preventDefault()}>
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
            {isEdit ? 'Edit Fee Structure' : 'Add Fee Structure'}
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
            sx={{ px: { xs: 2, md: 3 }, py: 0.5 }}
          >
            {formik.submitCount > 0 && flatErrors.length > 0 && (
              <Alert severity="error" sx={{ mb: 2 }}>
                Please fix the following before saving:
                <Box component="ul" sx={{ m: 0, mt: 0.5, pl: 2.5 }}>
                  {flatErrors.map((msg, i) => (
                    <li key={i}>{msg}</li>
                  ))}
                </Box>
              </Alert>
            )}
            {errorMessage && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {errorMessage}
              </Alert>
            )}

            <Box sx={{ ...topRowSx, mt: 1 }}>
              <FormSelect
                label={!isCollege ? 'Class / Grade' : 'Program'}
                required
                options={classOptions}
                placeholder={
                  loadingClasses
                    ? 'Loading...'
                    : !isCollege
                      ? 'Select class/grade'
                      : 'Select Program'
                }
                disabled={loadingClasses}
                value={values.classId}
                onChange={(e) => setFieldValue('classId', e.target.value)}
                error={formik.touched.classId && Boolean(formik.errors.classId)}
                onBlur={formik.handleBlur}
                helperText={
                  formik.touched.classId ? formik.errors.classId : undefined
                }
              />
              <GracePeriodField
                value={values.gracePeriod}
                onChange={(e) => setFieldValue('gracePeriod', e.target.value)}
                options={gracePeriodOptions}
                loading={loadingGrace}
                error={
                  formik.touched.gracePeriod &&
                  Boolean(formik.errors.gracePeriod)
                }
                helperText={
                  formik.touched.gracePeriod
                    ? formik.errors.gracePeriod
                    : undefined
                }
              />
            </Box>

            <Box sx={{ mt: 2.5 }}>
              <FieldArray name="items">
                {({ remove }) => (
                  <Box
                    sx={{
                      border: `1px solid ${COLORS.border}`,
                      borderRadius: '10px',
                      width: '100%',
                      overflowX: 'auto',
                      overflowY: 'hidden',
                      WebkitOverflowScrolling: 'touch',
                    }}
                  >
                    <Box sx={{ minWidth: TABLE_MIN_WIDTH }}>
                      <Box
                        sx={{
                          display: 'grid', // { xs: 'none', md: 'grid' },  check it by yourself
                          gridTemplateColumns: GRID_COLS,
                          gap: 2,
                          alignItems: 'center',
                          bgcolor: '#F8FAFC',
                          px: 2,
                          py: 1.2,
                          fontSize: 11,
                          fontWeight: 700,
                          color: '#64748B',
                          letterSpacing: 0.4,
                          textTransform: 'uppercase',
                          lineHeight: 1.25,
                        }}
                      >
                        <span>Fee Category</span>
                        <span>Frequency</span>
                        <span>Occurrences</span>
                        <span>Fee Amount (₹)</span>
                        <span style={{ whiteSpace: 'pre-line' }}>
                          Allow Partial{'\n'}Payment
                        </span>
                        <span />
                      </Box>
                    </Box>

                    {values.items.map((item, index) => {
                      const fcErr =
                        itemTouched(index, 'feeCategoryId') &&
                        itemError(index, 'feeCategoryId');
                      const frErr =
                        itemTouched(index, 'frequency') &&
                        itemError(index, 'frequency');
                      const ocErr =
                        itemTouched(index, 'occurrences') &&
                        itemError(index, 'occurrences');
                      const amErr =
                        itemTouched(index, 'feeAmount') &&
                        itemError(index, 'feeAmount');

                      return (
                        <Box
                          key={index}
                          sx={{
                            display: 'grid',
                            gridTemplateColumns: GRID_COLS,
                            gap: 2,
                            alignItems: 'start',
                            px: 2,
                            py: 1.25,
                            borderTop: `1px solid ${COLORS.border}`,
                          }}
                        >
                          <InlineSelect
                            options={getAvailableCategories(index)}
                            placeholder="Select"
                            disabled={loadingFees}
                            value={item.feeCategoryId}
                            onChange={(e) => {
                              const id = e.target.value;
                              const opt = feeCategoryOptions.find(
                                (o) => o.value === id,
                              );
                              setFieldValue(`items.${index}.feeCategoryId`, id);
                              setFieldValue(
                                `items.${index}.feeCategoryName`,
                                opt?.label ?? '',
                              );
                            }}
                            error={Boolean(fcErr)}
                            helperText={fcErr || undefined}
                          />

                          <InlineSelect
                            options={frequencyOptions}
                            placeholder="Select"
                            disabled={loadingFreq}
                            value={item.frequency}
                            onChange={(e) => {
                              const freq = e.target.value;
                              setFieldValue(`items.${index}.frequency`, freq);
                              setFieldValue(
                                `items.${index}.occurrences`,
                                getOccurrencesForFrequency(freq),
                              );
                            }}
                            error={Boolean(frErr)}
                            helperText={frErr || undefined}
                          />

                          <TextField
                            size="small"
                            placeholder="Enter frequency first"
                            value={item.occurrences}
                            disabled
                            error={Boolean(ocErr)}
                            helperText={ocErr || undefined}
                            sx={{
                              bgcolor: '#F8FAFC',
                              '& .MuiOutlinedInput-root': {
                                borderRadius: '8px',
                                fontSize: 13,
                                height: 40,
                              },
                              '& .MuiOutlinedInput-notchedOutline': {
                                borderColor: 'rgba(226,232,240,1)',
                              },
                              '&.Mui-error .MuiOutlinedInput-notchedOutline': {
                                borderColor: '#EF4444',
                              },
                              '& .MuiOutlinedInput-root.Mui-disabled .MuiOutlinedInput-notchedOutline':
                                {
                                  borderColor: ocErr
                                    ? '#EF4444'
                                    : 'rgba(0, 0, 0, 0.26)',
                                },
                            }}
                          />

                          <TextField
                            size="small"
                            placeholder="Enter amount"
                            value={item.feeAmount}
                            onChange={(e: ChangeEvent<HTMLInputElement>) => {
                              const v = e.target.value.replace(/\D/g, '');
                              setFieldValue(`items.${index}.feeAmount`, v);
                            }}
                            error={Boolean(amErr)}
                            helperText={amErr || undefined}
                            sx={{
                              bgcolor: '#fff',
                              '& .MuiOutlinedInput-root': {
                                borderRadius: '8px',
                                fontSize: 13,
                                height: 40,
                              },
                              '& .MuiOutlinedInput-notchedOutline': {
                                borderColor: 'rgba(226,232,240,1)',
                              },
                            }}
                          />

                          <Box
                            sx={{
                              display: 'flex',
                              justifyContent: 'flex-start',
                              height: 40,
                              alignItems: 'center',
                            }}
                          >
                            <Switch
                              checked={item.isAllowPartialPayment}
                              onChange={(e) =>
                                setFieldValue(
                                  `items.${index}.isAllowPartialPayment`,
                                  e.target.checked,
                                )
                              }
                              sx={{
                                '& .MuiSwitch-switchBase.Mui-checked': {
                                  color: '#fff',
                                },
                                '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track':
                                  { bgcolor: BRAND_NAVY, opacity: 1 },
                              }}
                            />
                          </Box>

                          <Box
                            sx={{
                              display: 'flex',
                              justifyContent: 'flex-end',
                              height: 40,
                              alignItems: 'center',
                            }}
                          >
                            {values.items.length > 1 && (
                              <Tooltip title="Remove">
                                <IconButton
                                  size="small"
                                  onClick={() => remove(index)}
                                  sx={{
                                    color: '#DC2626',
                                    '&:hover': { bgcolor: '#FEE2E2' },
                                  }}
                                >
                                  <DeleteOutlineOutlinedIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                            )}
                          </Box>
                        </Box>
                      );
                    })}
                  </Box>
                )}
              </FieldArray>

              <Box sx={{ mt: 1 }}>
                <Typography
                  component="button"
                  type="button"
                  onClick={() =>
                    formik.setFieldValue('items', [
                      ...values.items,
                      { ...EMPTY_ITEM_ROW },
                    ])
                  }
                  sx={{
                    fontSize: 13,
                    fontWeight: 700,
                    color: BRAND_ORANGE,
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    p: 0,
                    '&:hover': { textDecoration: 'underline' },
                  }}
                >
                  + Add More
                </Typography>
              </Box>
            </Box>

            <Box
              sx={{
                mt: 3,
                mb: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 2,
              }}
            >
              <Box>
                <Typography
                  sx={{ fontSize: 13, fontWeight: 700, color: COLORS.text }}
                >
                  Active
                </Typography>
                <Typography sx={{ fontSize: 11, color: '#64748B' }}>
                  Enable or disable this fee structure's usage
                </Typography>
              </Box>
              <Switch
                checked={values.isActive}
                onChange={(e) => setFieldValue('isActive', e.target.checked)}
                sx={{
                  '& .MuiSwitch-switchBase.Mui-checked': { color: '#fff' },
                  '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                    bgcolor: BRAND_NAVY,
                    opacity: 1,
                  },
                }}
              />
            </Box>
          </DialogContent>

          <DialogActions
            sx={{ p: 2.5, gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}
          >
            <Button
              type="button"
              variant="outlined"
              onClick={onClose}
              disabled={busy}
              sx={{
                minWidth: 120,
                height: 42,
                textTransform: 'none',
                borderRadius: '8px',
                color: BRAND_NAVY,
                borderColor: BRAND_NAVY,
                fontWeight: 600,
                '&:hover': { borderColor: BRAND_NAVY, bgcolor: '#F8FAFC' },
              }}
            >
              Cancel
            </Button>

            <Button
              type="button"
              variant="contained"
              disableElevation
              disabled={busy}
              onClick={submitPublish}
              sx={{
                minWidth: 120,
                height: 42,
                textTransform: 'none',
                borderRadius: '8px',
                bgcolor: BRAND_NAVY,
                color: '#fff',
                fontWeight: 600,
                '&:hover': { bgcolor: '#153260' },
              }}
            >
              Publish
            </Button>

            <Button
              type="button"
              variant="contained"
              disableElevation
              disabled={busy}
              onClick={submitSave}
              sx={{
                minWidth: 180,
                height: 42,
                textTransform: 'none',
                borderRadius: '8px',
                bgcolor: BRAND_ORANGE,
                color: '#fff',
                fontWeight: 600,
                '&:hover': { bgcolor: '#e69500' },
              }}
            >
              {busy ? 'Saving...' : 'Save Fee Structure'}
            </Button>
          </DialogActions>
        </Box>
      </FormikProvider>
    </StyledDialog>
  );
}

export default AddFeeStructureModal;

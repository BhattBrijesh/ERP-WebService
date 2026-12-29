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
  Checkbox,
  Chip,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  IconButton,
  MenuItem,
  Select,
  Switch,
  Typography,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import CheckBoxIcon from '@mui/icons-material/CheckBox';
import CheckBoxOutlineBlankIcon from '@mui/icons-material/CheckBoxOutlineBlank';

import FormInput from '@/Components/ui/FormInput';
import FormSelect, { type SelectOption } from '@/Components/ui/FormSelect';
import { COLORS, StyledDialog } from '@/Components/ui/StyledFields';
import { getFieldProps } from '@/utils/formik';
import { EMPTY_BANK_DETAIL_FORM } from '@/Constant/BankDetail';
import {
  useBanks,
  useBankAccountTypes,
  useFeeCategories,
} from '@/hooks/useMasterData';
import type { BankDetail, BankDetailForm } from '@/types/bankDetail';
import { addBankDetailSchema, editBankDetailSchema } from './validation';

type TextFieldName = 'accountNumber' | 'ifscCode' | 'accountHolderName';

const BRAND_ORANGE = '#FEA501';
const BRAND_NAVY = '#1A4277';

const gridSx = {
  display: 'grid',
  gap: 2.5,
  gridTemplateColumns: 'repeat(12, 1fr)',
};

const digitsOnly = (max: number) => (v: string) =>
  v.replace(/\D/g, '').slice(0, max);

const alnumOnly = (max: number) => (v: string) =>
  v.replace(/[^a-zA-Z0-9]/g, '').slice(0, max);

const Col = ({ md = 6, children }: { md?: number; children: ReactNode }) => (
  <Box sx={{ gridColumn: { xs: 'span 12', md: `span ${md}` }, minWidth: 0 }}>
    {children}
  </Box>
);

const SectionTitle = ({ children }: { children: ReactNode }) => (
  <Typography sx={{ fontSize: 13, fontWeight: 700, color: COLORS.text, mb: 1 }}>
    {children}
  </Typography>
);

const buildInitialValues = (
  bank: BankDetail | null,
  bankOptions: SelectOption[],
  accountTypeOptions: SelectOption[],
): BankDetailForm => {
  if (!bank) return EMPTY_BANK_DETAIL_FORM;

  const bankOpt = bankOptions.find((o) => o.value === String(bank.bankNameId));
  const typeOpt = accountTypeOptions.find(
    (o) => o.value === String(bank.accountTypeId),
  );

  return {
    bankNameId: bankOpt?.value ?? String(bank.bankNameId ?? ''),
    bankName: bank.bankName ?? '',
    accountNumber: bank.accountNumber ?? '',
    ifscCode: bank.ifscCode ?? '',
    accountTypeId: typeOpt?.value ?? String(bank.accountTypeId ?? ''),
    accountType: bank.accountType ?? '',
    accountHolderName: bank.accountHolderName ?? '',
    isPrimary: !!bank.isPrimary,
    isActive: !!bank.isActive,
    feeCategoryIds:
      bank.feeCategories?.map((f) => String(f.feeCategoryId)) ?? [],
  };
};

interface Props {
  open: boolean;
  onClose: () => void;
  onSubmit: (
    values: BankDetailForm,
    original: BankDetail | null,
  ) => void | Promise<void>;
  bank?: BankDetail | null;
  institutionId?: string;
  branchId?: string;
  isSubmitting?: boolean;
  errorMessage?: string | null;
}

function AddBankDetailModal({
  open,
  onClose,
  onSubmit,
  bank = null,
  isSubmitting = false,
  errorMessage,
}: Props) {
  const isEdit = !!bank;

  const { data: bankOptions = [], isLoading: loadingBanks } = useBanks();
  const { data: accountTypeOptions = [], isLoading: loadingTypes } =
    useBankAccountTypes();
  const { data: feeCategoryOptions = [], isLoading: loadingFees } =
    useFeeCategories();

  const initialValues = useMemo(
    () => buildInitialValues(bank, bankOptions, accountTypeOptions),
    [bank, bankOptions, accountTypeOptions],
  );

  const formik = useFormik<BankDetailForm>({
    initialValues,
    validationSchema: isEdit ? editBankDetailSchema : addBankDetailSchema,
    enableReinitialize: true,
    onSubmit: (values) => onSubmit(values, bank),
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

  const field = (name: TextFieldName) => getFieldProps(formik, name);
  const maskedField = (
    name: TextFieldName,
    transform: (v: string) => string,
  ) => ({
    ...field(name),
    onChange: (e: ChangeEvent<HTMLInputElement>) =>
      setFieldValue(name, transform(e.target.value)),
  });

  const toggleFeeCategory = (id: string) => {
    const set = new Set(values.feeCategoryIds);
    set.has(id) ? set.delete(id) : set.add(id);
    setFieldValue('feeCategoryIds', Array.from(set));
  };

  const selectedChips = values.feeCategoryIds
    .map((id) => feeCategoryOptions.find((o) => o.value === id))
    .filter(Boolean) as SelectOption[];

  const masterLoading = loadingBanks || loadingTypes || loadingFees;

  return (
    <StyledDialog
      open={open}
      // onClose={busy ? undefined : onClose}
      maxWidth="sm"
      fullWidth
      sx={{ '& .MuiDialog-paper': { maxHeight: '92vh' } }}
    >
      <Box component="form" noValidate onSubmit={formik.handleSubmit}>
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
          {isEdit ? 'Edit Bank Account' : 'Add Bank Account'}
          <IconButton
            onClick={onClose}
            disabled={busy}
            size="small"
            sx={{ position: 'absolute', right: 12, color: '#64748B' }}
          >
            <CloseIcon fontSize="small" />
          </IconButton>
        </DialogTitle>

        <DialogContent ref={contentRef} sx={{ p: { xs: 2, md: 3 } }}>
          {formik.submitCount > 0 && !formik.isValid && (
            <Alert severity="error" sx={{ mb: 2 }}>
              Please fix the following before saving:
              <Box component="ul" sx={{ m: 0, mt: 0.5, pl: 2.5 }}>
                {Object.entries(formik.errors).map(([key, msg]) => (
                  <li key={key}>{String(msg)}</li>
                ))}
              </Box>
            </Alert>
          )}

          {errorMessage && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {errorMessage}
            </Alert>
          )}

          {masterLoading && (
            <Alert severity="info" sx={{ mb: 2 }}>
              Loading dropdowns…
            </Alert>
          )}

          <Box sx={gridSx}>
            {/* Bank Name */}
            <Col>
              <FormSelect
                label="Bank Name"
                required
                options={bankOptions}
                placeholder={loadingBanks ? 'Loading...' : 'Select bank'}
                disabled={loadingBanks}
                value={values.bankNameId}
                onChange={(e) => {
                  const id = e.target.value;
                  const opt = bankOptions.find((o) => o.value === id);
                  setFieldValue('bankNameId', id);
                  setFieldValue(
                    'bankName',
                    (opt?.meta?.name as string) ?? opt?.label ?? '',
                  );
                }}
                error={
                  formik.touched.bankNameId && Boolean(formik.errors.bankNameId)
                }
                helperText={
                  formik.touched.bankNameId
                    ? formik.errors.bankNameId
                    : undefined
                }
              />
            </Col>

            {/* Account Number */}
            <Col>
              <FormInput
                label="Account Number"
                required
                placeholder="Enter account number"
                {...maskedField('accountNumber', digitsOnly(20))}
              />
            </Col>

            {/* IFSC */}
            <Col>
              <FormInput
                required
                label="IFSC Code"
                placeholder="Enter IFSC code"
                {...maskedField('ifscCode', alnumOnly(11))}
                error={
                  formik.touched.ifscCode && Boolean(formik.errors.ifscCode)
                }
                helperText={
                  formik.touched.ifscCode ? formik.errors.ifscCode : undefined
                }
              />
            </Col>

            {/* Account Type */}
            <Col>
              <FormSelect
                label="Account Type"
                required
                options={accountTypeOptions}
                placeholder={
                  loadingTypes ? 'Loading...' : 'Select account type'
                }
                disabled={loadingTypes}
                value={values.accountTypeId}
                onChange={(e) => {
                  const id = e.target.value;
                  const opt = accountTypeOptions.find((o) => o.value === id);
                  setFieldValue('accountTypeId', id);
                  setFieldValue(
                    'accountType',
                    (opt?.meta?.name as string) ?? opt?.label ?? '',
                  );
                }}
                error={
                  formik.touched.accountTypeId &&
                  Boolean(formik.errors.accountTypeId)
                }
                helperText={
                  formik.touched.accountTypeId
                    ? formik.errors.accountTypeId
                    : undefined
                }
              />
            </Col>

            {/* Account Holder Name */}
            <Col md={12}>
              <FormInput
                label="Account Holder Name"
                required
                placeholder="Enter account holder name"
                {...field('accountHolderName')}
              />
            </Col>

            {/* Primary Account */}
            <Col md={12}>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={values.isPrimary}
                    onChange={(e) =>
                      setFieldValue('isPrimary', e.target.checked)
                    }
                    sx={{
                      color: '#CBD5E1',
                      '&.Mui-checked': { color: BRAND_ORANGE },
                    }}
                  />
                }
                label={
                  <Box>
                    <Typography
                      sx={{ fontSize: 13, fontWeight: 600, color: COLORS.text }}
                    >
                      Primary Account
                    </Typography>
                    <Typography sx={{ fontSize: 11, color: '#64748B' }}>
                      Only one bank account per branch can be primary
                    </Typography>
                  </Box>
                }
              />
            </Col>

            {/* Fee Categories */}
            <Col md={12}>
              <SectionTitle>Link Fee Categories</SectionTitle>
              <Select
                multiple
                displayEmpty
                value={values.feeCategoryIds}
                onChange={(e) =>
                  setFieldValue('feeCategoryIds', e.target.value)
                }
                renderValue={() => (
                  <span style={{ color: '#94A3B8', fontSize: 13 }}>
                    Select Fee Categories
                  </span>
                )}
                disabled={loadingFees}
                fullWidth
                sx={{
                  mt: 1,
                  fontSize: 13,
                  bgcolor: '#fff',
                  '& .MuiOutlinedInput-notchedOutline': {
                    borderColor: 'rgba(226,232,240,1)',
                  },
                  '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                    borderColor: BRAND_NAVY,
                  },
                }}
                MenuProps={{
                  slotProps: {
                    paper: {
                      sx: {
                        mt: 0.5,
                        maxHeight: 260,
                        borderRadius: '8px',
                        boxShadow: '0 8px 24px rgba(15,23,42,0.12)',
                      },
                    },
                    list: {
                      sx: {
                        py: 0,
                        '& .MuiMenuItem-root': {
                          minHeight: 32,
                          py: 0.25,
                          px: 1.5,
                          fontSize: 13,
                          lineHeight: 1.2,
                          '&.Mui-selected': {
                            backgroundColor: 'rgba(26,66,119,0.06)',
                          },
                          '&.Mui-selected:hover': {
                            backgroundColor: 'rgba(26,66,119,0.1)',
                          },
                        },
                      },
                    },
                  },
                }}
              >
                {feeCategoryOptions.map((opt) => (
                  <MenuItem
                    key={opt.value}
                    value={opt.value}
                    dense
                    disableGutters
                    sx={{ pl: 1.5 }}
                  >
                    <Checkbox
                      size="small"
                      checked={values.feeCategoryIds.includes(opt.value)}
                      icon={<CheckBoxOutlineBlankIcon fontSize="small" />}
                      checkedIcon={<CheckBoxIcon fontSize="small" />}
                      sx={{
                        color: '#CBD5E1',
                        '&.Mui-checked': { color: BRAND_NAVY },
                        p: 0.25,
                        mr: 1,
                        '& .MuiSvgIcon-root': { fontSize: 18 },
                      }}
                    />
                    <Typography sx={{ fontSize: 13, lineHeight: 1.2, m: 0 }}>
                      {opt.label}
                    </Typography>
                  </MenuItem>
                ))}
              </Select>

              {selectedChips.length > 0 && (
                <Box
                  sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mt: 1.5 }}
                >
                  {selectedChips.map((opt) => (
                    <Chip
                      key={opt.value}
                      label={opt.label}
                      onDelete={() => toggleFeeCategory(opt.value)}
                      sx={{
                        bgcolor: BRAND_NAVY,
                        color: '#fff',
                        fontWeight: 600,
                        fontSize: 12,
                        '& .MuiChip-deleteIcon': {
                          color: '#fff',
                          '&:hover': { color: BRAND_ORANGE },
                        },
                      }}
                    />
                  ))}
                </Box>
              )}
            </Col>
          </Box>

          {/* Active toggle */}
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
                Active
              </Typography>
              <Typography sx={{ fontSize: 11, color: '#64748B' }}>
                Enable or disable this bank account's usage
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

        <DialogActions sx={{ p: 2, gap: 2, justifyContent: 'center' }}>
          <Button
            type="button"
            variant="outlined"
            onClick={onClose}
            disabled={busy}
            sx={{
              minWidth: 120,
              width: 160,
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
            type="submit"
            variant="contained"
            disableElevation
            disabled={busy}
            sx={{
              minWidth: 120,
              width: 160,
              height: 42,
              textTransform: 'none',
              borderRadius: '8px',
              bgcolor: BRAND_ORANGE,
              color: '#fff',
              fontWeight: 500,
              '&:hover': { bgcolor: '#e69500' },
              '&.Mui-disabled': {
                bgcolor: BRAND_ORANGE,
                color: '#fff',
                opacity: 0.6,
              },
            }}
          >
            {busy ? 'Saving...' : isEdit ? 'Save' : 'Add Bank Account'}
          </Button>
        </DialogActions>
      </Box>
    </StyledDialog>
  );
}

export default AddBankDetailModal;

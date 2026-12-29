import { useCallback, useEffect, useMemo, useState } from 'react';
import { Avatar, Box, IconButton, Typography } from '@mui/material';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined';
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';

import DataTable, { type Column } from '@/Components/DataTable/DataTable2';
import StatusChip from '@/Components/ui/StatusChip';
import { StyledMUButton } from '@/Components/ui/StyledButton';
import AddBankDetailModal from '@/Components/Model/BankDetail/AddBankDetailModal';

import {
  useBankDetailList,
  useCreateBankDetail,
  useUpdateBankDetail,
  useDeleteBankDetail,
} from '@/hooks/useBankDetail';
import { useFeeCategories } from '@/hooks/useMasterData';

import type {
  BankDetail,
  BankDetailForm,
  CreateBankDetailPayload,
  UpdateBankDetailPayload,
} from '@/types/bankDetail';

interface Props {
  institutionId?: string;
  branchId?: string;
}

const PAGE_SIZE = 20;

const maskAccount = (acct: string) =>
  acct && acct.length > 4 ? `****${acct.slice(-4)}` : acct;

const tintPalette = ['#DBEAFE', '#FFE4E6', '#E0F2FE', '#FEF3C7', '#EDE9FE'];
const tintFor = (name: string) =>
  tintPalette[(name?.charCodeAt(0) ?? 0) % tintPalette.length];

const buildCreatePayload = (
  form: BankDetailForm,
  institutionId: string,
  branchId: string,
  feeCategoryOptions: { value: string; label: string }[],
): CreateBankDetailPayload => ({
  bankNameId: form.bankNameId,
  bankName: form.bankName.trim(),
  accountNumber: form.accountNumber.trim(),
  ifscCode: form.ifscCode.trim().toUpperCase(),
  accountTypeId: form.accountTypeId,
  accountType: form.accountType,
  accountHolderName: form.accountHolderName.trim(),
  institutionId,
  branchId,
  isPrimary: form.isPrimary,
  isActive: form.isActive,
  feeCategories: form.feeCategoryIds.map((id) => ({
    feeCategoryId: id,
    feeCategoryName:
      feeCategoryOptions.find((o) => o.value === id)?.label ?? '',
  })),
});

const buildUpdatePayload = (
  form: BankDetailForm,
  feeCategoryOptions: { value: string; label: string }[],
): UpdateBankDetailPayload => ({
  bankNameId: form.bankNameId,
  accountNumber: form.accountNumber.trim(),
  bankName: form.bankName.trim(),
  ifscCode: form.ifscCode.trim().toUpperCase(),
  accountTypeId: form.accountTypeId,
  accountType: form.accountType,
  accountHolderName: form.accountHolderName.trim(),
  isPrimary: form.isPrimary,
  isActive: form.isActive,
  feeCategories: form.feeCategoryIds.map((id) => ({
    feeCategoryId: id,
    feeCategoryName:
      feeCategoryOptions.find((o) => o.value === id)?.label ?? '',
  })),
});

function BankDetailTable({ institutionId, branchId }: Props) {
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [selected, setSelected] = useState<BankDetail | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const createMutation = useCreateBankDetail();
  const updateMutation = useUpdateBankDetail();
  const deleteMutation = useDeleteBankDetail();

  const isEdit = !!selected;

  const { data: feeCategoryOptions = [] } = useFeeCategories();

  useEffect(() => setPage(1), [institutionId, branchId]);

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 400);
    return () => clearTimeout(t);
  }, [search]);

  const { data, isLoading, isFetching, isError, error } = useBankDetailList({
    page,
    pageSize: PAGE_SIZE,
    institutionId,
    branchId,
    bankName: debouncedSearch || undefined,
    isActive: statusFilter === '' ? undefined : statusFilter === 'true',
  });

  const handleOpenAdd = useCallback(() => {
    setSelected(null);
    setSubmitError(null);
    setModalOpen(true);
  }, []);

  const handleOpenEdit = useCallback((row: BankDetail) => {
    setSelected(row);
    setSubmitError(null);
    setModalOpen(true);
  }, []);

  const handleCloseModal = useCallback(() => {
    setSubmitError(null);
    setModalOpen(false);
    setSelected(null);
  }, []);

  const handleToggleStatus = useCallback(
    async (row: BankDetail) => {
      try {
        await updateMutation.mutateAsync({
          id: String(row.id),
          payload: { isActive: !row.isActive },
        });
      } catch (err) {
        console.error('Failed to toggle status', err);
      }
    },
    [updateMutation],
  );

  const handleDelete = useCallback(
    async (row: BankDetail) => {
      if (!window.confirm(`Delete bank account "${row.bankName}"?`)) return;
      try {
        await deleteMutation.mutateAsync(String(row.id));
      } catch (err) {
        console.error('Failed to delete bank account', err);
      }
    },
    [deleteMutation],
  );

  const handleSubmit = async (
    form: BankDetailForm,
    original: BankDetail | null,
  ) => {
    // ✅ both required now
    if (!institutionId || !branchId) {
      setSubmitError('Institution or branch is missing');
      throw new Error('Institution or branch is missing');
    }
    try {
      setSubmitError(null);
      if (original) {
        await updateMutation.mutateAsync({
          id: String(original.id),
          payload: buildUpdatePayload(form, feeCategoryOptions),
        });
      } else {
        await createMutation.mutateAsync(
          buildCreatePayload(form, institutionId, branchId, feeCategoryOptions),
        );
      }
      setModalOpen(false);
      setSelected(null);
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message ||
        (err as Error)?.message ||
        (original
          ? 'Failed to update bank account'
          : 'Failed to create bank account');
      setSubmitError(message);
      throw err;
    }
  };

  const columns = useMemo<Column<BankDetail>[]>(
    () => [
      {
        key: 'bankName',
        header: 'Bank Name',
        render: (r) => (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Avatar
              variant="rounded"
              sx={{
                width: 34,
                height: 34,
                bgcolor: tintFor(r.bankName),
                color: '#1A4277',
              }}
            >
              <AccountBalanceIcon fontSize="small" />
            </Avatar>
            <Typography
              sx={{ fontSize: 13, fontWeight: 600, color: '#050000' }}
            >
              {r.bankName}
            </Typography>
            {r.isPrimary && (
              <Box
                sx={{
                  bgcolor: '#E0E7FF',
                  color: '#1A4277',
                  fontSize: 11,
                  fontWeight: 600,
                  px: 1,
                  py: 0.25,
                  borderRadius: '6px',
                }}
              >
                Primary Account
              </Box>
            )}
          </Box>
        ),
      },
      {
        key: 'accountNumber',
        header: 'Account Number',
        render: (r) => (
          <Typography sx={{ fontSize: 13, color: '#334155' }}>
            {maskAccount(r.accountNumber)}
          </Typography>
        ),
        nowrap: true,
      },
      {
        key: 'ifscCode',
        header: 'IFSC Code',
        render: (r) => (
          <Typography sx={{ fontSize: 13, color: '#334155' }}>
            {r.ifscCode}
          </Typography>
        ),
        nowrap: true,
      },
      {
        key: 'accountType',
        header: 'Account Type',
        render: (r) => (
          <Typography sx={{ fontSize: 13, color: '#334155' }}>
            {r.accountType}
          </Typography>
        ),
      },
      {
        key: 'status',
        header: 'Status',
        render: (r) => (
          <StatusChip
            status={r.isActive ? 'ACTIVE' : 'INACTIVE'}
            // clickable
            // onClick={() => handleToggleStatus(r)}
          />
        ),
      },
      {
        key: 'feeCategories',
        header: 'Linked Fee Categories',
        render: (r) => (
          <Typography sx={{ fontSize: 13, color: '#334155' }}>
            {r.feeCategories?.length
              ? r.feeCategories.map((f) => f.feeCategoryName).join(', ')
              : '-'}
          </Typography>
        ),
      },
      {
        key: 'actions',
        header: 'Actions',
        render: (r) => (
          <Box sx={{ display: 'flex', gap: 0.5 }}>
            <IconButton
              size="small"
              onClick={() => handleOpenEdit(r)}
              sx={{ color: '#1A4277', '&:hover': { bgcolor: '#E0E7FF' } }}
            >
              <EditOutlinedIcon fontSize="small" />
            </IconButton>

            {r.isActive && (
              <IconButton
                size="small"
                onClick={() => handleDelete(r)}
                sx={{ color: '#DC2626', '&:hover': { bgcolor: '#FEE2E2' } }}
              >
                <DeleteOutlineOutlinedIcon fontSize="small" />
              </IconButton>
            )}
          </Box>
        ),
      },
    ],
    [handleOpenEdit, handleToggleStatus, handleDelete],
  );

  return (
    <>
      <DataTable<BankDetail>
        title="Verified Bank Details"
        itemLabel="Bank Account"
        columns={columns}
        rows={data?.items ?? []}
        getRowId={(r) => String(r.id)}
        isLoading={isLoading}
        isFetching={isFetching}
        errorMessage={
          isError
            ? (error as Error)?.message || 'Failed to load bank details'
            : null
        }
        emptyText="No bank accounts found"
        page={page}
        pageSize={PAGE_SIZE}
        total={data?.meta?.total ?? 0}
        totalPages={data?.meta?.totalPages ?? 1}
        onPageChange={setPage}
        minWidth={1100}
        toolbar={
          <>
            <StyledMUButton
              title="+Add Bank Account"
              bgColor="#FFA500"
              textColor="#FFFFFF"
              onClick={handleOpenAdd}
              sx={{ minWidth: 170, height: 40, fontSize: 13 }}
            />
          </>
        }
      />

      <AddBankDetailModal
        open={modalOpen}
        bank={selected}
        onClose={handleCloseModal}
        onSubmit={handleSubmit}
        institutionId={institutionId}
        branchId={branchId}
        isSubmitting={
          isEdit ? updateMutation.isPending : createMutation.isPending
        }
        errorMessage={submitError}
      />
    </>
  );
}

export default BankDetailTable;

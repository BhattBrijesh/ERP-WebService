import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  IconButton,
  InputAdornment,
  MenuItem,
  Select,
  TextField,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import ImportIcon from '../../../assets/InstitutionProfileHeader/Icon.svg';
import DataTable, { type Column } from '@/Components/DataTable/DataTable2';
import StatusChip from '@/Components/ui/StatusChip';
import { StyledMUButton } from '@/Components/ui/StyledButton';
import AddEmployeeModal from '@/Components/Model/Employee/AddEmployeeModal';
import { STATUS_OPTIONS } from '@/Constant/Employee';
import { toast } from 'react-toastify';

import {
  useCreateEmployee,
  useEmployeeList,
  useUpdateEmployee,
  useUpdateEmployeeStatus,
} from '@/hooks/useEmployee';

import { useRoles } from '@/hooks/useMasterData';
import type {
  AddEmployeeForm,
  CreateEmployeePayload,
  Employee,
  UpdateEmployeePayload,
} from '@/types/employee';

interface Props {
  branchId?: string;
}

const PAGE_SIZE = 20;
const COUNTRY_CODE = '+91';

const filterSelectSx = {
  minWidth: 120,
  height: 40,
  fontSize: 13,
  backgroundColor: '#fff',
  borderRadius: '8px',
  '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(226,232,240,1)' },
};

const fmtDateTime = (iso?: string) => {
  if (!iso) return '-';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '-';
  const date = d.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const time = d.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });
  return `${date}, ${time}`;
};

const buildCreatePayload = (
  form: AddEmployeeForm,
  branchId: string,
): CreateEmployeePayload => ({
  branchId,
  employeeCode: form.code.trim(),
  biometricCode: form.biometricCode.trim(),
  fullName: form.name.trim(),
  type: form.type || '',
  designation: form.designation,
  department: form.department || '',
  email: form.email.trim().toLowerCase(),
  contactNumber: form.phone.trim(),
  gender: form.gender || '',
  dateOfBirth: form.dateOfBirth,
  dateOfJoining: form.dateOfJoining,
  addressLine1: form.addressLine1 || '',
  city: form.city || '',
  state: form.state || '',
  pinCode: form.pinCode || '',
  aadhaarNumber: form.aadhaarNumber.replace(/\D/g, ''),
  panNumber: form.pan.trim().toUpperCase(),
  uanNumber: form.uan?.trim() || undefined,
  epfNumber: form.epfNumber?.trim() || undefined,
  bankAccountHolderName: form.accountHolderName.trim(),
  bankName: form.bankName.trim(),
  bankAccountNumber: form.accountNumber.trim(),
  bankIfscCode: form.ifscCode.trim().toUpperCase(),
  bankBranchName: form.bankBranchName || '',
  role: form.role.toLowerCase(),
  countryCode: COUNTRY_CODE,
  relatedId: '',
  isActive: form.isActive,
});

const buildUpdatePayload = (form: AddEmployeeForm): UpdateEmployeePayload => {
  const terminationReason = form.terminationReason.trim();

  return {
    fullName: form.name.trim(),
    biometricCode: form.biometricCode.trim(),
    type: form.type || '',
    designation: form.designation,
    department: form.department || '',
    email: form.email.trim().toLowerCase(),
    contactNumber: form.phone.trim(),
    gender: form.gender || '',
    dateOfBirth: form.dateOfBirth,
    dateOfJoining: form.dateOfJoining,

    aadhaarNumber: form.aadhaarNumber.trim(),
    panNumber: form.pan.trim().toUpperCase(),
    uanNumber: form.uan?.trim() || undefined,
    epfNumber: form.epfNumber?.trim() || undefined,

    addressLine1: form.addressLine1 || '',
    city: form.city || '',
    state: form.state || '',
    pinCode: form.pinCode || '',

    bankAccountNumber: form.accountNumber.trim(),
    bankAccountHolderName: form.accountHolderName.trim(),
    bankName: form.bankName.trim(),
    bankIfscCode: form.ifscCode.trim().toUpperCase(),
    bankBranchName: form.bankBranchName || '',

    ...(form.terminationDate ? { terminationDate: form.terminationDate } : {}),
    ...(terminationReason ? { terminationReason } : {}),
  };
};

function EmployeeTab({ branchId }: Props) {
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);

  const [filters, setFilters] = useState({ role: '', status: '' });

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(
    null,
  );
  const [submitError, setSubmitError] = useState<string | null>(null);

  const createMutation = useCreateEmployee();
  const updateMutation = useUpdateEmployee();
  const statusMutation = useUpdateEmployeeStatus();
  const { data: roleOptions = [], isLoading: rolesLoading } = useRoles();

  const isEdit = !!selectedEmployee;

  useEffect(() => {
    if (submitError) {
      toast.error(submitError);
    }
  }, [submitError]);

  useEffect(() => setPage(1), [branchId]);

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 400);
    return () => clearTimeout(t);
  }, [search]);

  const { data, isLoading, isFetching, isError, error } = useEmployeeList({
    page,
    pageSize: PAGE_SIZE,
    branchId,
    search: debouncedSearch || undefined,
    role: filters.role || undefined,
    status: filters.status || undefined,
  });

  const handleFilterChange = (key: 'role' | 'status') => (value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPage(1);
  };

  const handleOpenAdd = useCallback(() => {
    setSelectedEmployee(null);
    setSubmitError(null);
    setModalOpen(true);
  }, []);

  const handleOpenEdit = useCallback((employee: Employee) => {
    setSelectedEmployee(employee);
    setSubmitError(null);
    setModalOpen(true);
  }, []);

  const handleCloseModal = useCallback(() => {
    setSubmitError(null);
    setModalOpen(false);
    setSelectedEmployee(null);
  }, []);

  // const handleStatusToggle = useCallback(
  //   async (employee: Employee) => {
  //     const nextStatus = employee.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
  //     try {
  //       await statusMutation.mutateAsync({
  //         id: employee.id,
  //         payload: { status: nextStatus },
  //       });
  //     } catch (err: unknown) {
  //       // STATUS_UNCHANGED is expected when the UI is stale; ignore it
  //       const code = (
  //         err as { response?: { data?: { error?: { code?: string } } } }
  //       )?.response?.data?.error?.code;
  //       if (code === 'STATUS_UNCHANGED') return;
  //       console.error('Failed to update employee status', err);
  //     }
  //   },
  //   [statusMutation],
  // );

  const handleSubmit = async (
    form: AddEmployeeForm,
    original: Employee | null,
  ) => {
    if (!branchId) {
      setSubmitError('Branch is missing');
      throw new Error('Branch is missing');
    }

    try {
      setSubmitError(null);

      if (original) {
        // 1) Fire status change first if the toggle actually changed
        const nextStatus: 'ACTIVE' | 'INACTIVE' = form.isActive
          ? 'ACTIVE'
          : 'INACTIVE';
        const currentStatus = original.status as 'ACTIVE' | 'INACTIVE';

        if (nextStatus !== currentStatus) {
          try {
            await statusMutation.mutateAsync({
              id: original.id,
              payload: { status: nextStatus },
            });
          } catch (err: unknown) {
            // STATUS_UNCHANGED is fine — means someone already flipped it
            const code = (
              err as { response?: { data?: { error?: { code?: string } } } }
            )?.response?.data?.error?.code;
            if (code !== 'STATUS_UNCHANGED') throw err;
          }
        }

        // 2) Then fire the field update
        await updateMutation.mutateAsync({
          id: original.id,
          payload: buildUpdatePayload(form),
        });
      } else {
        // Add mode
        await createMutation.mutateAsync(buildCreatePayload(form, branchId));
      }

      setModalOpen(false);
      setSelectedEmployee(null);
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message ||
        (err as Error)?.message ||
        (original ? 'Failed to update employee' : 'Failed to create employee');
      setSubmitError(message);
      throw err;
    }
  };

  const columns = useMemo<Column<Employee>[]>(
    () => [
      {
        key: 'employeeCode',
        header: 'Employee Code',
        render: (e) => e.employeeCode,
        nowrap: true,
      },
      {
        key: 'fullName',
        header: 'Employee Name',
        render: (e) => e.fullName,
      },
      {
        key: 'contactNumber',
        header: 'Phone',
        render: (e) => e.contactNumber,
        nowrap: true,
      },
      {
        key: 'email',
        header: 'Email Address',
        render: (e) => e.email,
      },
      {
        key: 'designation',
        header: 'Designation',
        render: (e) => e.designation,
      },
      {
        key: 'role',
        header: 'Role',
        render: (e) => e.type,
      },
      {
        key: 'department',
        header: 'Department',
        render: (e) => e.department,
      },
      {
        key: 'updatedAt',
        header: 'Updated On',
        render: (e) => fmtDateTime(e.updatedAt),
        nowrap: true,
      },
      {
        key: 'status',
        header: 'Status',
        render: (e) => <StatusChip status={e.status} />,
      },
      {
        key: 'actions',
        header: 'Actions',
        render: (e) => (
          <IconButton
            size="small"
            onClick={() => handleOpenEdit(e)}
            sx={{ color: '#1A4277' }}
          >
            <EditOutlinedIcon fontSize="small" />
          </IconButton>
        ),
      },
    ],
    [handleOpenEdit],
  );

  return (
    <>
      <DataTable<Employee>
        title="Employee"
        itemLabel="Employee"
        columns={columns}
        rows={data?.items ?? []}
        getRowId={(e) => e.id}
        isLoading={isLoading}
        isFetching={isFetching}
        errorMessage={
          isError
            ? (error as Error)?.message || 'Failed to load employees'
            : null
        }
        emptyText="No employees found"
        page={page}
        pageSize={PAGE_SIZE}
        total={data?.meta?.total ?? 0}
        totalPages={data?.meta?.totalPages ?? 1}
        onPageChange={setPage}
        minWidth={1000}
        toolbar={
          <>
            <TextField
              size="small"
              placeholder="Search employee by name, employee code..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              sx={{
                minWidth: { xs: '100%', sm: 280, md: 320 },
                backgroundColor: '#FFFFFF',
                '& .MuiOutlinedInput-root': {
                  borderRadius: '8px',
                  fontSize: 13,
                },
              }}
              slotProps={{
                input: {
                  endAdornment: (
                    <InputAdornment position="end">
                      <SearchIcon sx={{ color: '#94A3B8' }} />
                    </InputAdornment>
                  ),
                },
              }}
            />

            <Select
              size="small"
              displayEmpty
              value={filters.role}
              onChange={(e) =>
                handleFilterChange('role')(e.target.value as string)
              }
              disabled={rolesLoading}
              sx={filterSelectSx}
              renderValue={(v) =>
                v ? (
                  roleOptions.find((o) => o.value === v)?.label
                ) : (
                  <span style={{ color: '#94A3B8' }}>
                    {rolesLoading ? 'Loading...' : 'Role'}
                  </span>
                )
              }
            >
              <MenuItem value="">All</MenuItem>
              {roleOptions.map((o) => (
                <MenuItem key={o.value} value={o.value}>
                  {o.label}
                </MenuItem>
              ))}
            </Select>

            <Select
              size="small"
              displayEmpty
              value={filters.status}
              onChange={(e) =>
                handleFilterChange('status')(e.target.value as string)
              }
              sx={filterSelectSx}
              renderValue={(v) =>
                v ? (
                  STATUS_OPTIONS.find((o) => o.value === v)?.label
                ) : (
                  <span style={{ color: '#94A3B8' }}>Status</span>
                )
              }
            >
              <MenuItem value="">All</MenuItem>
              {STATUS_OPTIONS.map((o) => (
                <MenuItem key={o.value} value={o.value}>
                  {o.label}
                </MenuItem>
              ))}
            </Select>

            <StyledMUButton
              title="Import"
              icon={ImportIcon}
              bgColor="#DBEAFE"
              textColor="#334155"
              onClick={() => console.log('Import employees')}
              sx={{ minWidth: 100, height: 40, fontSize: 13 }}
            />

            <StyledMUButton
              title="+Add Employee"
              bgColor="#FFA500"
              textColor="#FFFFFF"
              onClick={handleOpenAdd}
              sx={{ minWidth: 150, height: 40, fontSize: 13 }}
            />
          </>
        }
      />

      <AddEmployeeModal
        open={modalOpen}
        employee={selectedEmployee}
        onClose={handleCloseModal}
        onSubmit={handleSubmit}
        isSubmitting={
          isEdit
            ? updateMutation.isPending || statusMutation.isPending
            : createMutation.isPending
        }
        errorMessage={submitError}
      />
    </>
  );
}

export default EmployeeTab;

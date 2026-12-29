import { useMemo, useState } from 'react';
import { Alert, IconButton, MenuItem, Select } from '@mui/material';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import SearchIcon from '@mui/icons-material/Search';
import DataTable, { type Column } from '@/Components/DataTable/DataTable2';
import StatusChip from '@/Components/ui/StatusChip';
import { StyledMUButton } from '@/Components/ui/StyledButton';
import AddClassModal from '@/Components/Model/Classes/AddClassModal';
import { useTeachers } from '@/hooks/useEmployee';
import AddProgramModal from '@/Components/Model/Program/AddProgramModal';
import { STREAM_OPTIONS } from '@/Constant/Program';
import { useClassList, useCreateClass, useUpdateClass } from '@/hooks/useClass';
import { useProgramTypes } from '@/hooks/useProgramTypes';
import { useAcademicSessionList } from '@/hooks/useAcademicSession';
import type { AddClassSubmitPayload, ClassItem } from '@/types/class';
import type { AddProgramSubmitPayload } from '@/types/program';

interface Props {
  institutionId?: string;
  branchId?: string;
  branchType?: string;
}

const PAGE_SIZE = 10;

const filterSelectSx = {
  minWidth: 130,
  height: 40,
  fontSize: 13,
  backgroundColor: '#fff',
  borderRadius: '8px',
  '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(226,232,240,1)' },
};

const formatDate = (iso?: string) => {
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

const renderPlaceholderOrLabel = (
  value: unknown,
  options: { label: string; value: string }[],
  placeholder: string,
) => {
  const v = typeof value === 'string' ? value : '';
  if (!v) return <span style={{ color: '#94A3B8' }}>{placeholder}</span>;
  return options.find((o) => o.value === v)?.label ?? v;
};

function ClassesTab({ institutionId, branchId, branchType }: Props) {
  const [page, setPage] = useState(1);

  const toStatus = (s: unknown): 'ACTIVE' | 'INACTIVE' => {
    if (typeof s === 'boolean') return s ? 'ACTIVE' : 'INACTIVE';
    if (typeof s === 'string') {
      const v = s.trim().toUpperCase();
      if (v === 'ACTIVE' || v === 'TRUE') return 'ACTIVE';
      if (v === 'INACTIVE' || v === 'FALSE') return 'INACTIVE';
    }
    return 'INACTIVE';
  };

  const [draft, setDraft] = useState({
    name: '',
    academicSessionId: '',
    programId: '',
    employeeId: '',
  });
  const [filters, setFilters] = useState(draft);
  const [addOpen, setAddOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ClassItem | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const isSchool = branchType?.toLowerCase() === 'school';

  const createMutation = useCreateClass();
  const updateMutation = useUpdateClass();

  const { data: programTypeOptions = [] } = useProgramTypes(branchType);

  const { data: sessionData } = useAcademicSessionList({
    page: 1,
    pageSize: 100,
    branchId,
  });

  const { data: teacherData } = useTeachers({ branchId });
  const teacherOptions =
    teacherData?.items
      .filter((t) => t.status === 'ACTIVE')
      .map((t) => ({ label: t.name, value: t.id })) ?? [];
  const sessionOptions =
    sessionData?.items
      .filter((s) => s.status === 'ACTIVE')
      .map((s) => ({ label: s.name, value: s.id })) ?? [];
  const { data, isLoading, isFetching, isError, error } = useClassList({
    page,
    pageSize: PAGE_SIZE,
    branchId,
    name: filters.name || undefined,
    programId: filters.programId || undefined,
    academicSessionId: filters.academicSessionId || undefined,
    employeeId: filters.employeeId || undefined,
  });

  const handleSearch = () => {
    setFilters(draft);
    setPage(1);
  };

  const handleOpenAdd = () => {
    setEditingItem(null);
    setAddOpen(true);
  };

  const handleOpenEdit = (item: ClassItem) => {
    setEditingItem({ ...item });
    setAddOpen(true);
  };

  const handleCloseModal = () => {
    setAddOpen(false);
    setEditingItem(null);
  };

  const handleSubmitAddClass = async (form: AddClassSubmitPayload) => {
    if (!institutionId || !branchId) {
      setSubmitError('Institution or branch is missing');
      throw new Error('Institution or branch is missing');
    }

    const payload = {
      name: form.nameLabel,
      displayName: form.displayName,
      institutionId,
      branchId,
      academicSessionId: form.academicSessionId,
      programId: form.name,
      programName: form.nameLabel,
      employeeId: form.employeeId,
      sectionId: form.sectionId,
      sectionName: form.sectionLabel,
      streamId: '1',
      streamName: 'General',
      semesterId: '1',
      semesterName: '1st',
      status: toStatus(form.status),
      rollNumberAdded: form.rollNumberAdded,
      rollNumberSequence:form.rollNumberSequence,
    };

    try {
      setSubmitError(null);
      if (editingItem) {
        await updateMutation.mutateAsync({ id: editingItem.id, payload });
      } else {
        await createMutation.mutateAsync(payload);
      }
      handleCloseModal();
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message ||
        (err as Error)?.message ||
        'Failed to save class';
      setSubmitError(message);
      throw err;
    }
  };

  const handleSubmitAddProgram = async (form: AddProgramSubmitPayload) => {
    if (!institutionId || !branchId) {
      setSubmitError('Institution or branch is missing');
      throw new Error('Institution or branch is missing');
    }

    const stream = STREAM_OPTIONS.find((s) => s.value === form.streamId);

    //  same pattern as class: name = label, programId = id
    const basePayload = {
      name: form.programNameLabel, // label
      displayName: form.displayName,
      academicSessionId: form.academicSessionId,
      programId: form.programName, // id
      programName: form.programNameLabel,
      employeeId: form.employeeId,
      streamId: form.streamId,
      streamName: stream?.label ?? '',
      semesterId: form.semesterId,
      semesterName: form.semesterName, //  derived in modal from API options
      sectionId: form.sectionId,
      sectionName: form.sectionLabel,
      status: toStatus(form.status), // ✅ use toStatus like class
      rollNumberAdded: form.rollNumberAdded, // ✅ send mode like class
      rollNumberSequence:form.rollNumberSequence
    };

    try {
      setSubmitError(null);
      if (editingItem) {
        await updateMutation.mutateAsync({
          id: editingItem.id,
          payload: basePayload,
        });
      } else {
        await createMutation.mutateAsync({
          ...basePayload,
          institutionId,
          branchId,
        });
      }
      handleCloseModal();
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message ||
        (err as Error)?.message ||
        'Failed to save program';
      setSubmitError(message);
      throw err;
    }
  };

  const columns = useMemo<Column<ClassItem>[]>(
    () => [
      {
        key: 'code',
        header: isSchool ? 'Class Code' : 'Program Code',
        render: (c) => c.code,
        nowrap: true,
      },
      {
        key: 'name',
        header: isSchool ? 'Class' : 'Program',
        render: (c) => c.name,
      },
      {
        key: 'displayName',
        header: 'Display Name',
        render: (c) => c.displayName,
      },
      { key: 'section', header: 'Section', render: (c) => c.sectionName },
      { key: 'session', header: 'Session', render: (c) => c.sessionName },
      {
        key: 'incharge',
        header: isSchool ? 'Class Incharge' : 'Program Incharge',
        nowrap: true,
        render: (c) =>
          c.inchargePhone
            ? `${c.inchargeName} (${c.inchargePhone})`
            : c.inchargeName,
      },
      {
        key: 'updatedOn',
        header: 'Updated On',
        nowrap: true,
        render: (c) => formatDate(c.updatedAt),
      },
      {
        key: 'status',
        header: 'Status',
        render: (c) => <StatusChip status={c.status} />,
      },
      {
        key: 'actions',
        header: 'Actions',
        render: (c) => (
          <IconButton
            size="small"
            onClick={() => handleOpenEdit(c)}
            sx={{ color: '#1A4277' }}
          >
            <EditOutlinedIcon fontSize="small" />
          </IconButton>
        ),
      },
    ],
    [isSchool],
  );

  const isMutating = createMutation.isPending || updateMutation.isPending;

  return (
    <>
      {submitError && !addOpen && (
        <Alert
          severity="error"
          sx={{ mb: 2 }}
          onClose={() => setSubmitError(null)}
        >
          {submitError}
        </Alert>
      )}

      <DataTable<ClassItem>
        title={isSchool ? 'Classes' : 'Programs'}
        itemLabel={isSchool ? 'Classes' : 'Programs'}
        columns={columns}
        rows={data?.items ?? []}
        getRowId={(c) => c.id}
        isLoading={isLoading}
        isFetching={isFetching}
        errorMessage={
          isError ? (error as Error)?.message || 'Failed to load data' : null
        }
        emptyText={isSchool ? 'No classes found' : 'No programs found'}
        page={page}
        pageSize={PAGE_SIZE}
        total={data?.meta?.total ?? 0}
        totalPages={data?.meta?.totalPages ?? 1}
        onPageChange={setPage}
        toolbar={
          <>
            <Select
              size="small"
              displayEmpty
              value={draft.name}
              onChange={(e) =>
                setDraft((d) => ({ ...d, name: e.target.value }))
              }
              sx={filterSelectSx}
              renderValue={(v) =>
                renderPlaceholderOrLabel(
                  v,
                  programTypeOptions,
                  isSchool ? 'Class' : 'Program',
                )
              }
            >
              <MenuItem value="">All</MenuItem>
              {programTypeOptions.map((o) => (
                <MenuItem key={o.value} value={o.value}>
                  {o.label}
                </MenuItem>
              ))}
            </Select>

            <Select
              size="small"
              displayEmpty
              value={draft.academicSessionId}
              onChange={(e) =>
                setDraft((d) => ({ ...d, academicSessionId: e.target.value }))
              }
              sx={filterSelectSx}
              renderValue={(v) =>
                renderPlaceholderOrLabel(v, sessionOptions, 'Session')
              }
            >
              <MenuItem value="">All</MenuItem>
              {sessionOptions.map((o) => (
                <MenuItem key={o.value} value={o.value}>
                  {o.label}
                </MenuItem>
              ))}
            </Select>

            <Select
              size="small"
              displayEmpty
              value={draft.employeeId}
              onChange={(e) =>
                setDraft((d) => ({ ...d, employeeId: e.target.value }))
              }
              sx={{ ...filterSelectSx, minWidth: 150 }}
              renderValue={(v) =>
                renderPlaceholderOrLabel(v, teacherOptions, 'Incharge')
              }
            >
              <MenuItem value="">All</MenuItem>
              {teacherOptions.map((o) => (
                <MenuItem key={o.value} value={o.value}>
                  {o.label}
                </MenuItem>
              ))}
            </Select>

            <IconButton
              onClick={handleSearch}
              sx={{
                width: 40,
                height: 40,
                borderRadius: '8px',
                backgroundColor: '#1A4277',
                color: '#fff',
                '&:hover': { backgroundColor: '#143460' },
              }}
            >
              <SearchIcon fontSize="small" />
            </IconButton>

            <StyledMUButton
              title={isSchool ? '+Add Class' : '+Add Program'}
              bgColor="#FFA500"
              textColor="#FFFFFF"
              onClick={handleOpenAdd}
              sx={{ minWidth: 120, height: 40, fontSize: 13 }}
            />
          </>
        }
      />

      {isSchool ? (
        <AddClassModal
          open={addOpen}
          onClose={handleCloseModal}
          onSubmit={handleSubmitAddClass}
          isSubmitting={isMutating}
          errorMessage={addOpen ? submitError : null}
          branchId={branchId}
          branchType={branchType}
          editingClass={editingItem}
        />
      ) : (
        <AddProgramModal
          open={addOpen}
          onClose={handleCloseModal}
          onSubmit={handleSubmitAddProgram}
          isSubmitting={isMutating}
          errorMessage={addOpen ? submitError : null}
          branchId={branchId}
          branchType={branchType}
          editingProgram={editingItem}
        />
      )}
    </>
  );
}

export default ClassesTab;

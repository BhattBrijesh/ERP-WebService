import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  IconButton,
  InputAdornment,
  Stack,
  TextField,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import DeleteIcon from '@mui/icons-material/Delete';
import ImportIcon from '../../../assets/InstitutionProfileHeader/Icon.svg';
import DataTable, { type Column } from '@/Components/DataTable/DataTable2';
import StatusChip from '@/Components/ui/StatusChip';
import { StyledMUButton } from '@/Components/ui/StyledButton';
import {
  useStudentList,
  useCreateStudent,
  useUpdateStudent,
  useUpdateStudentStatus,
  useImportStudents,
} from '@/hooks/usestudent';
import AddStudentModal from '@/Components/Model/Student/AddStudentModal';
import type {
  AddStudentForm,
  CreateStudentPayload,
  Student,
  UpdateStudentPayload,
} from '@/types/student';
import Dialog from '../../Dialogs/Dialogs';
import { toast } from 'react-toastify';
import { importStudents } from '@/api/studentApi';

interface Props {
  institutionId?: string;
  branchId?: string;
  branchName?: string;
  classId?: string;
  academicYearId?: string;
  sectionId?: string;
}

const ROWS_PER_PAGE = 10;

function StudentsTab({
  institutionId,
  branchId,
  branchName,
  classId,
  academicYearId,
  sectionId,
}: Props) {
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [addOpen, setAddOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);
  const [importStep, setImportStep] = useState<
    'idle' | 'validating' | 'creating'
  >('idle');

  const [open, setOpen] = useState(false);

  const handleValidateFile = async (file: File) => {
    if (!branchId) {
      throw new Error('Branch is missing');
    }

    const result = await importStudents(branchId, file, 'validate');

    return result;
  };

  const fileInputRef = useRef<HTMLInputElement>(null);

  const createMutation = useCreateStudent();
  const updateMutation = useUpdateStudent();
  const statusMutation = useUpdateStudentStatus();
  const importMutation = useImportStudents();

  useEffect(() => setPage(1), [branchId]);

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 400);
    return () => clearTimeout(t);
  }, [search]);

  const { data, isLoading, isFetching, isError, error } = useStudentList({
    page,
    limit: ROWS_PER_PAGE,
    search: debouncedSearch || undefined,
    status: 'ACTIVE',
    branchId,
    branchName,
    classId,
    academicYearId,
    sectionId,
  });

  const handleOpenAdd = () => {
    setEditingStudent(null);
    setAddOpen(true);
  };

  const handleOpenEdit = (student: Student) => {
    setEditingStudent({ ...student });
    setAddOpen(true);
  };

  const handleCloseModal = () => {
    setAddOpen(false);
    setEditingStudent(null);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !branchId) return;

    setSubmitError(null);
    setSubmitSuccess(null);

    try {
      setImportStep('validating');
      await importMutation.mutateAsync({
        branchId,
        file,
        operation: 'validate',
      });

      setImportStep('creating');
      await importMutation.mutateAsync({ branchId, file, operation: 'create' });

      setSubmitSuccess('Students imported successfully!');
    } catch (err: any) {
      const message =
        err?.response?.data?.message ||
        err?.message ||
        'Failed to import students. Please check the file format.';
      setSubmitError(message);
    } finally {
      setImportStep('idle');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleSubmitAdd = async (form: AddStudentForm) => {
    if (!branchId) {
      setSubmitError('Branch is missing');
      throw new Error('Branch is missing');
    }

    try {
      setSubmitError(null);
      setSubmitSuccess(null);

      const today = new Date().toISOString().slice(0, 10);

      if (editingStudent) {
        const payload: UpdateStudentPayload = {
          fullName: form.studentName,
          admissionNo: form.admissionNo,
          rollNumber: form.rollNo,
          admissionDate: today,
          dateOfBirth: form.dob,
          gender: form.gender,
          photoUrl: null,
          classId: form.classId,
          branchId,
          institutionId,
          addressLine1: form.addressLine1,
          city: form.city,
          state: form.state,
          pinCode: form.pinCode,
          parentName: form.parentName,
          parentContact: form.contactNumber,
          parentEmail: form.email,
          relationship: form.relationship,
        };
        await updateMutation.mutateAsync({ id: editingStudent.id, payload });
      } else {
        const payload: CreateStudentPayload = {
          fullName: form.studentName,
          admissionNo: form.admissionNo,
          rollNumber: form.rollNo,
          admissionDate: today,
          dateOfBirth: form.dob,
          gender: form.gender,
          photoUrl: null,
          status: 'ACTIVE',
          classId: form.classId,
          branchId,
          institutionId,
          addressLine1: form.addressLine1,
          city: form.city,
          state: form.state,
          pinCode: form.pinCode,
          parentName: form.parentName,
          parentContact: form.contactNumber,
          parentEmail: form.email,
          relationship: form.relationship,
        };
        await createMutation.mutateAsync(payload);
      }

      handleCloseModal();
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message ||
        (err as Error)?.message ||
        'Failed to save student';
      setSubmitError(message);
      throw err;
    }
  };

  const handleToggleStatus = async (student: Student) => {
    if (!window.confirm(`Delete student "${student.name}"?`)) return;
    const nextStatus = student.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    try {
      await statusMutation.mutateAsync({ id: student.id, status: nextStatus });
    } catch (err) {
      console.error('Failed to update status', err);
    }
  };

  useEffect(() => {
    if (submitError && !addOpen) {
      toast.error(submitError);
      setSubmitError(null);
    }
  }, [submitError, addOpen]);

  useEffect(() => {
    if (submitError) {
      toast.error(submitError);
    }
    setSubmitError(null);
  }, [submitError]);

  const columns = useMemo<Column<Student>[]>(
    () => [
      {
        key: 'name',
        header: 'Student Name',
        render: (s) => s.name,
        nowrap: true,
      },
      {
        key: 'admissionNo',
        header: 'Admission No.',
        render: (s) => s.admissionNo,
      },
      { key: 'rollNo', header: 'Roll Number', render: (s) => s.rollNo },
      { key: 'classGrade', header: 'Class/Grade', render: (s) => s.classGrade },
      {
        key: 'session',
        header: 'Academic Session',
        render: (s) => s.academicSession,
      },
      {
        key: 'parent',
        header: 'Parents/Guardians Name',
        render: (s) => s.parentName,
        nowrap: true,
      },
      {
        key: 'contact',
        header: 'Contact Number',
        render: (s) => s.contactNumber,
        nowrap: true,
      },
      {
        key: 'status',
        header: 'Status',
        render: (s) => <StatusChip status={s.status} />,
      },
      {
        key: 'actions',
        header: 'Actions',
        render: (s) => (
          <Stack direction="row" spacing={0.5}>
            <IconButton
              size="small"
              onClick={() => handleOpenEdit(s)}
              sx={{ color: '#1A4277' }}
            >
              <EditOutlinedIcon fontSize="small" />
            </IconButton>
            <IconButton
              size="small"
              onClick={() => handleToggleStatus(s)}
              sx={{ color: '#DC2626' }}
            >
              <DeleteIcon fontSize="small" />
            </IconButton>
          </Stack>
        ),
      },
    ],
    [],
  );

  const isMutating =
    createMutation.isPending ||
    updateMutation.isPending ||
    statusMutation.isPending ||
    importMutation.isPending;

  return (
    <>
      <input
        type="file"
        accept=".xlsx, .xls"
        ref={fileInputRef}
        style={{ display: 'none' }}
        onChange={handleFileChange}
      />

      {submitSuccess && (
        <Alert
          severity="success"
          sx={{ mb: 2 }}
          onClose={() => setSubmitSuccess(null)}
        >
          {submitSuccess}
        </Alert>
      )}

      <DataTable<Student>
        title="Students"
        itemLabel="Students"
        columns={columns}
        rows={data?.items ?? []}
        getRowId={(s) => s.id}
        isLoading={isLoading}
        isFetching={isFetching}
        errorMessage={
          isError
            ? (error as Error)?.message || 'Failed to load students'
            : null
        }
        emptyText="No students found"
        page={page}
        pageSize={ROWS_PER_PAGE}
        total={data?.meta?.total ?? 0}
        totalPages={data?.meta?.totalPages ?? 1}
        onPageChange={setPage}
        toolbar={
          <>
            <TextField
              size="small"
              placeholder="Search Student by name, roll no., admission no..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              sx={{
                minWidth: { xs: '100%', sm: 320, md: 380 },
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
            <StyledMUButton
              title={
                importStep === 'validating'
                  ? 'Validating...'
                  : importStep === 'creating'
                    ? 'Importing...'
                    : 'Import'
              }
              icon={ImportIcon}
              bgColor="#DBEAFE"
              textColor="#334155"
              // onClick={handleImportClick}
              onClick={() => setOpen(true)}
              disabled={importStep !== 'idle' || !branchId}
              sx={{ minWidth: 100, height: 40, fontSize: 13 }}
            />
            <StyledMUButton
              title="+Add Student"
              bgColor="#FFA500"
              textColor="#FFFFFF"
              onClick={handleOpenAdd}
              sx={{ minWidth: 130, height: 40, fontSize: 13 }}
            />

            <Dialog
              open={open}
              onClose={() => setOpen(false)}
              onValidateFile={handleValidateFile}
              onImport={async (file: File) => {
                if (!branchId) {
                  throw new Error('Branch is missing');
                }

                setSubmitError(null);
                setSubmitSuccess(null);

                await importStudents(branchId, file, 'create');

                setSubmitSuccess('Students imported successfully!');
                setOpen(false);
              }}
              onDownloadNewTemplate={() =>
                window.open('/templates/test-student-data.xlsx', '_blank')
              }
              onDownloadUpdateTemplate={() =>
                window.open('/templates/test-student-data.xlsx', '_blank')
              }
            />
          </>
        }
      />

      <AddStudentModal
        open={addOpen}
        onClose={handleCloseModal}
        onSubmit={handleSubmitAdd}
        isSubmitting={isMutating}
        errorMessage={addOpen ? submitError : null}
        branchId={branchId}
        editingStudent={editingStudent}
      />
    </>
  );
}

export default StudentsTab;

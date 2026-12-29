import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createStudent,
  getStudentList,
  updateStudent,
  updateStudentStatus,
  importStudents,
} from '@/api/studentApi';
import type {
  CreateStudentPayload,
  StudentListParams,
  UpdateStudentPayload,
} from '@/types/student';

export const studentKeys = {
  all: ['students'] as const,
  list: (params: StudentListParams) =>
    [...studentKeys.all, 'list', params] as const,
};

export const useStudentList = (params: StudentListParams) =>
  useQuery({
    queryKey: studentKeys.list(params),
    queryFn: () => getStudentList(params),
    enabled: !!params.branchId,
    staleTime: 60 * 1000,
    placeholderData: (prev) => prev,
  });

export const useCreateStudent = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateStudentPayload) => createStudent(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: studentKeys.all });
    },
  });
};

export const useUpdateStudent = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateStudentPayload;
    }) => updateStudent(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: studentKeys.all });
    },
  });
};

export const useUpdateStudentStatus = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      updateStudentStatus(id, status),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: studentKeys.all });
    },
  });
};

export const useImportStudents = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      branchId,
      file,
      operation,
    }: {
      branchId: string;
      file: File;
      operation: 'validate' | 'create';
    }) => importStudents(branchId, file, operation),
    onSuccess: (_, variables) => {
      if (variables.operation === 'create') {
        qc.invalidateQueries({ queryKey: studentKeys.all });
      }
    },
  });
};

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createClass,
  getClassList,
  searchClasses,
  updateClass,
} from '@/api/classApi';
import type {
  ClassListParams,
  CreateClassOrProgramPayload,
  UpdateClassOrProgramPayload,
} from '@/types/class';

export const classKeys = {
  all: ['classes'] as const,
  list: (params: ClassListParams, isSearch: boolean) =>
    [...classKeys.all, isSearch ? 'search' : 'list', params] as const,
};

const hasActiveFilters = (p: ClassListParams) =>
  Boolean(p.programId || p.academicSessionId || p.employeeId);

export const useClassList = (params: ClassListParams) => {
  const isSearch = hasActiveFilters(params);

  return useQuery({
    queryKey: classKeys.list(params, isSearch),
    queryFn: () => (isSearch ? searchClasses(params) : getClassList(params)),
    enabled: !!params.branchId,
    staleTime: 60 * 1000,
    placeholderData: (prev) => prev,
  });
};

export const useCreateClass = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateClassOrProgramPayload) => createClass(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: classKeys.all });
    },
  });
};

export const useUpdateClass = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateClassOrProgramPayload;
    }) => updateClass(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: classKeys.all });
    },
  });
};

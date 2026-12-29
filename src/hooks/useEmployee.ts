import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  createEmployee,
  getEmployeeList,
  getInstituteEmployees,
  updateEmployee,
  updateEmployeeStatus,
} from "@/api/employeeApi";
import { queryKeys } from "@/api/queryKeys";
import type {
  CreateEmployeePayload,
  EmployeeListParams,
  InstituteEmployeeListParams,
  UpdateEmployeePayload,
  UpdateEmployeeStatusPayload,
} from "@/types/employee";

export const useEmployeeList = (params: EmployeeListParams) =>
  useQuery({
    queryKey: queryKeys.employee.list(params),
    queryFn: () => getEmployeeList(params),
    placeholderData: keepPreviousData,
  });

export const useInstituteEmployees = (
  params: InstituteEmployeeListParams = {}
) =>
  useQuery({
    queryKey: queryKeys.employee.instituteAll(params),
    queryFn: () => getInstituteEmployees(params),
    placeholderData: keepPreviousData,
    staleTime: 5 * 60 * 1000,
  });

export const useTeachers = (options?: { branchId?: string }) =>
  useInstituteEmployees({
    page: 1,
    limit: 100,
    type: "TEACHER",
    ...(options?.branchId ? { branchId: options.branchId } : {}),
  });

export const useCreateEmployee = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateEmployeePayload) => createEmployee(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.employee.all });
    },
  });
};

export const useUpdateEmployee = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateEmployeePayload;
    }) => updateEmployee(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.employee.all });
    },
  });
};

export const useUpdateEmployeeStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateEmployeeStatusPayload;
    }) => updateEmployeeStatus(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.employee.all });
    },
  });
};
import { apiClient } from '@/axios/axios';
import { SERVICE_URL } from '@/axios/services';
import type { ApiResponse } from '@/types/api';
import type {
  Board,
  InstitutionType,
  Role,
  Designation,
  Bank,
  BranchType,
  State,
  City,
  BankAccountType,
  FeeCategory,
  GracePeriod,
  PaymentPlan,
  MasterItem,
} from '@/types/master';
import { ENDPOINTS } from './endpoints';
import { COUNTRY_NAME } from '@/Constant/Index';

const config = { baseURL: SERVICE_URL.master };

export const getBoards = async () => {
  const { data } = await apiClient.get<ApiResponse<Board[]>>(
    ENDPOINTS?.master?.boards,
    config,
  );
  return data.data;
};

export const getInstitutionTypes = async () => {
  const { data } = await apiClient.get<ApiResponse<InstitutionType[]>>(
    ENDPOINTS?.master?.institutionTypes,
    config,
  );
  return data.data;
};

export const getRoles = async () => {
  const { data } = await apiClient.get<ApiResponse<Role[]>>(
    ENDPOINTS?.master?.roles,
    config,
  );
  return data.data;
};

export const getDesignations = async () => {
  const { data } = await apiClient.get<ApiResponse<Designation[]>>(
    ENDPOINTS?.master?.designation,
    config,
  );
  return data.data;
};

export const getBanks = async () => {
  const { data } = await apiClient.get<ApiResponse<Bank[]>>(
    ENDPOINTS?.master?.banks,
    config,
  );
  return data.data;
};
export const getBankAccountTypes = async () => {
  const { data } = await apiClient.get<ApiResponse<BankAccountType[]>>(
    ENDPOINTS.master.bankAccountTypes,
    config,
  );
  return data.data;
};

export const getFeeCategories = async () => {
  const { data } = await apiClient.get<ApiResponse<FeeCategory[]>>(
    ENDPOINTS.master.feeCategories,
    config,
  );
  return data.data;
};

export const getBranchTypes = async () => {
  const { data } = await apiClient.get<ApiResponse<BranchType[]>>(
    ENDPOINTS.master.branch,
    config,
  );
  return data.data;
};

export const getStates = async (countryCode: string = COUNTRY_NAME) => {
  const { data } = await apiClient.get<ApiResponse<State[]>>(
    ENDPOINTS.master.states,
    { ...config, params: { countryCode } },
  );
  return data.data;
};

export const getCities = async (stateCode: string) => {
  const { data } = await apiClient.get<ApiResponse<City[]>>(
    `/program/cities/${stateCode}`,
    config,
  );
  return data.data;
};
export const getGracePeriods = async () => {
  const { data } = await apiClient.get<ApiResponse<GracePeriod[]>>(
    ENDPOINTS.master.gracePeriods,
    config,
  );
  return data.data;
};

export const getPaymentPlans = async () => {
  const { data } = await apiClient.get<ApiResponse<PaymentPlan[]>>(
    ENDPOINTS.master.paymentPlans,
    config,
  );
  return data.data;
};
export const getStreams = async (programName: string) => {
  const { data } = await apiClient.get<ApiResponse<MasterItem[]>>(
    ENDPOINTS.master.streams,
    { ...config, params: { programName } },
  );
  return data.data;
};

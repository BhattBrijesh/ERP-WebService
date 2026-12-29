import { apiClient } from '@/axios/axios';
import { SERVICE_URL } from '@/axios/services';
import type { ApiResponse } from '@/types/api';
import type {
  BankDetail,
  BankDetailListParams,
  BankDetailListResponse,
  CreateBankDetailPayload,
  UpdateBankDetailPayload,
} from '@/types/bankDetail';
import { ENDPOINTS } from './endpoints';

const config = { baseURL: SERVICE_URL.payment };

interface RawListResponse {
  success: boolean;
  message: string;
  data: BankDetail[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export const createBankDetail = async (payload: CreateBankDetailPayload) => {
  const { data } = await apiClient.post<ApiResponse<BankDetail>>(
    ENDPOINTS.bankDetail.create,
    payload,
    config,
  );
  return data.data;
};

export const getBankDetailList = async (
  params: BankDetailListParams,
): Promise<BankDetailListResponse> => {
  const {
    page = 1,
    pageSize = 20,
    institutionId,
    branchId,
    bankName,
    accountType,
    isPrimary,
    isActive,
  } = params;

  const { data } = await apiClient.get<RawListResponse>(
    ENDPOINTS.bankDetail.list,
    {
      ...config,
      params: {
        page,
        limit: pageSize,
        ...(institutionId && { institutionId }),
        ...(branchId && { branchId }),
        ...(bankName && { bankName }),
        ...(accountType && { accountType }),
        ...(isPrimary !== undefined && { isPrimary }),
        ...(isActive !== undefined && { isActive }),
      },
    }
  );

  return {
    items: data.data,
    meta: data.meta,
  };
};

export const updateBankDetail = async (
  id: string,
  payload: UpdateBankDetailPayload,
) => {
  const { data } = await apiClient.put<ApiResponse<BankDetail>>(
    ENDPOINTS.bankDetail.update(id),
    payload,
    config,
  );
  return data.data;
};

export const deleteBankDetail = async (id: string) => {
  const { data } = await apiClient.delete<ApiResponse<null>>(
    ENDPOINTS.bankDetail.delete(id),
    config,
  );
  return data;
};

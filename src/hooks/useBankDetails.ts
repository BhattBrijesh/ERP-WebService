
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createBankDetail,
  getBankDetailList,
  updateBankDetail,
} from '@/api/bankDetailApi';
import type { BankDetailListParams, CreateBankDetailPayload, UpdateBankDetailPayload } from '@/types/bankDetail';

export const bankDetailKeys = {
  all: ['banks'] as const,
  list: (params: BankDetailListParams) =>
    [...bankDetailKeys.all, 'list', params] as const,
};

export const useBankDetailList = (params: BankDetailListParams) => {
  return useQuery({
    queryKey: bankDetailKeys.list(params),
    queryFn: () => getBankDetailList(params),
    enabled: !!params.bankId,
    staleTime: 5 * 60 * 1000,
  });
};


export const useCreateBankDetail = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateBankDetailPayload) => createBankDetail(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: bankDetailKeys.all });
    },
  });
};

export const useUpdateBankDetail = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateBankDetailPayload;
    }) => updateBankDetail(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: bankDetailKeys.all });
    },
  });
};

import {
    keepPreviousData,
    useMutation,
    useQuery,
    useQueryClient,
} from "@tanstack/react-query";
import {
    createBankDetail,
    deleteBankDetail,
    getBankDetailList,
    updateBankDetail,
} from "@/api/bankDetailApi";
import { queryKeys } from "@/api/queryKeys";
import type {
    BankDetailListParams,
    CreateBankDetailPayload,
    UpdateBankDetailPayload,
} from "@/types/bankDetail";

export const useBankDetailList = (params: BankDetailListParams) =>
    useQuery({
        queryKey: queryKeys.bankDetail.list(params),
        queryFn: () => getBankDetailList(params),
        placeholderData: keepPreviousData,
    });

export const useCreateBankDetail = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (payload: CreateBankDetailPayload) =>
            createBankDetail(payload),
        onSuccess: () =>
            qc.invalidateQueries({ queryKey: queryKeys.bankDetail.all }),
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
        onSuccess: () =>
            qc.invalidateQueries({ queryKey: queryKeys.bankDetail.all }),
    });
};

export const useDeleteBankDetail = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (id: string) => deleteBankDetail(id),
        onSuccess: () =>
            qc.invalidateQueries({ queryKey: queryKeys.bankDetail.all }),
    });
};
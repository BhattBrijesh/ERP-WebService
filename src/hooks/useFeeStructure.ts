import {
    keepPreviousData,
    useMutation,
    useQuery,
    useQueryClient,
} from "@tanstack/react-query";
import {
    createFeeStructure,
    deactivateFeeStructure,
    getFeeStructureList,
    publishFeeStructure,
    publishStudentFee,
    updateFeeStructure,
} from "@/api/feeStructureApi";
import { queryKeys } from "@/api/queryKeys";
import type {
    CreateFeeStructurePayload,
    FeeStructureListParams,
    UpdateFeeStructurePayload,
} from "@/types/feeStructure";

export const useFeeStructureList = (params: FeeStructureListParams) =>
    useQuery({
        queryKey: queryKeys.feeStructure.list(params),
        queryFn: () => getFeeStructureList(params),
        placeholderData: keepPreviousData,
    });

export const useCreateFeeStructure = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (payload: CreateFeeStructurePayload) =>
            createFeeStructure(payload),
        onSuccess: () =>
            qc.invalidateQueries({ queryKey: queryKeys.feeStructure.all }),
    });
};

export const useUpdateFeeStructure = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: ({
            id,
            payload,
        }: {
            id: string;
            payload: UpdateFeeStructurePayload;
        }) => updateFeeStructure(id, payload),
        onSuccess: () =>
            qc.invalidateQueries({ queryKey: queryKeys.feeStructure.all }),
    });
};

export const usePublishFeeStructure = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (id: string) => publishFeeStructure(id),
        onSuccess: () =>
            qc.invalidateQueries({ queryKey: queryKeys.feeStructure.all }),
    });
};
export const usePublishStudentFee = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (id: string) => publishStudentFee(id),
        onSuccess: () =>
            qc.invalidateQueries({ queryKey: queryKeys.feeStructure.all }),
    });
};

export const useDeactivateFeeStructure = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (id: string) => deactivateFeeStructure(id),
        onSuccess: () =>
            qc.invalidateQueries({ queryKey: queryKeys.feeStructure.all }),
    });
};
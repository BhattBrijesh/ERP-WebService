import { apiClient } from "@/axios/axios";
import { SERVICE_URL } from "@/axios/services";
import type { ApiResponse } from "@/types/api";
import type {
    CreateFeeStructurePayload,
    FeeStructure,
    FeeStructureListParams,
    FeeStructureListResponse,
    UpdateFeeStructurePayload,
} from "@/types/feeStructure";
import { ENDPOINTS } from "./endpoints";

const config = { baseURL: SERVICE_URL.campus };

interface RawListShape {
    data: FeeStructure[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}

export const createFeeStructure = async (
    payload: CreateFeeStructurePayload
) => {
    const { data } = await apiClient.post<ApiResponse<FeeStructure>>(
        ENDPOINTS.feeStructure.create,
        payload,
        config
    );
    return data.data;
};

export const getFeeStructureList = async (
    params: FeeStructureListParams
): Promise<FeeStructureListResponse> => {
    const {
        page = 1,
        pageSize = 10,
        classId,
        isActive,
        isPublish,
        sessionId,
        institutionId,
        branchId,
        status,
        programId,
        streamId,
        semesterId,
    } = params;

    const { data } = await apiClient.get<ApiResponse<RawListShape>>(
        ENDPOINTS.feeStructure.list,
        {
            ...config,
            params: {
                page,
                limit: pageSize,
                ...(classId && { classId }),
                ...(isActive !== undefined && { isActive }),
                ...(isPublish !== undefined && { isPublish }),
                ...(sessionId && { sessionId }),
                ...(branchId && { branchId }),
                ...(institutionId && { institutionId }),
                ...(status && { status }),
                ...(programId && { programId }),
                ...(streamId && { streamId }),
                ...(semesterId && { semesterId }),
            },
        }
    );

    const raw = data.data;
    return {
        items: raw.data,
        meta: {
            page: raw.page,
            limit: raw.limit,
            total: raw.total,
            totalPages: raw.totalPages,
        },
    };
};

export const updateFeeStructure = async (
    id: string,
    payload: UpdateFeeStructurePayload
) => {
    const { data } = await apiClient.put<ApiResponse<FeeStructure>>(
        ENDPOINTS.feeStructure.update(id),
        payload,
        config
    );
    return data.data;
};

export const publishFeeStructure = async (id: string) => {
    const { data } = await apiClient.patch<ApiResponse<FeeStructure>>(
        ENDPOINTS.feeStructure.publish(id),
        {},
        config
    );
    return data.data;
};
export const publishStudentFee = async (id: string) => {
    const { data } = await apiClient.post<ApiResponse<FeeStructure>>(
        ENDPOINTS.feeStructure.publishStudentFee(id),
        {},
        config
    );
    return data.data;
};

export const deactivateFeeStructure = async (id: string) => {
    const { data } = await apiClient.patch<ApiResponse<FeeStructure>>(
        ENDPOINTS.feeStructure.deactivate(id),
        {},
        config
    );
    return data.data;
};
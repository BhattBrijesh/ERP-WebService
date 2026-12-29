import { apiClient } from "@/axios/axios";
import { SERVICE_URL } from "@/axios/services";
import type { ApiResponse } from "@/types/api";

export interface UserInstituteLink {
  id: string;
  userId: string;
  employeeId: string | null;
  institutionId: string;
  relatedId: string;
  status: string;
  relationshipType: string;
  createdAt: string;
  createdBy: string;
  updatedAt: string;
  updatedBy: string;
  employee: unknown | null;
}

export const getUserInstitutes = async (
  userId: string,
): Promise<UserInstituteLink[]> => {
  const { data } = await apiClient.get<ApiResponse<UserInstituteLink[]>>(
    `/users/get/${userId}/institute`,
    { baseURL: SERVICE_URL.campus }, 
  );
  return data?.data ?? [];
};
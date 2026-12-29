// api/report.ts
import { apiClient } from "@/axios/axios";
import { SERVICE_URL } from "@/axios/services";
import type { ApiResponse } from "@/types/api";
import type {
  DashboardArea,
  DashboardMaster,
  ReportDataResponse,
  RecentDownloadResponse,
} from "@/types/reports";

const config = { baseURL: SERVICE_URL.report };

export const reportsApi = {
  getReportAreas: async (): Promise<DashboardArea[]> => {
    const { data } = await apiClient.get<ApiResponse<DashboardArea[]>>(
      `/reportArea`,
      config
    );
    return data.data ?? [];
  },

  getReportMaster: async (
    dashboardAreaId: number | string
  ): Promise<DashboardMaster[]> => {
    const { data } = await apiClient.get<ApiResponse<DashboardMaster[]>>(
      `/getReportMaster`,
      {
        ...config,
        params: { dashboardAreaId },
      }
    );
    return data.data ?? [];
  },

  getReportMasterById: async (
    dashboardMasterId: number | string
  ): Promise<DashboardMaster[]> => {
    const { data } = await apiClient.get<ApiResponse<DashboardMaster[]>>(
      `/getMasterById`,
      {
        ...config,
        params: { dashboardMasterId },
      }
    );
    return data.data ?? [];
  },

 getRecentDownloads: async (
  dashboardMasterId: number | string,
  page: number = 0,
  size: number = 10
): Promise<RecentDownloadResponse> => {
  const  {data}  = await apiClient.get<RecentDownloadResponse>(
    `/getFileData`,
    { ...config, params: { dashboardMasterId, page, size } }
  );
  return data;
},

  getReportData: async (payload: {
    dashboardMasterId: number;
    filters?: Record<string, any>;
    size?: number;
    page?: number;
    type?: string;
    fileType?: string;
  }): Promise<ReportDataResponse | Blob> => {
    const { dashboardMasterId, filters, type = "generate", size = 10, page = 0, fileType = "xlsx" } = payload;

    if (type === "download") {
      const { data } = await apiClient.post(
        `/reportMaster/data`,
        {
          dashboardMasterId,
          filters: filters ?? {},
          reportType: "download",
          fileType: fileType,
        },
        {
          ...config,
          responseType: "blob", 
          params: { page, size },
        }
      );
      return data;
    }

    const { data } = await apiClient.post<ApiResponse<any>>(
      `/reportMaster/data`,
      {
        dashboardMasterId,
        filters: filters ?? {},
        reportType: "generate",
      },
      {
        ...config,
        params: { page, size },
      }
    );
    
    const rawData = data.data || data;
    
    return {
      ...rawData,
      items: rawData?.items || [],
      total: rawData?.total || 0,
      result: rawData?.items || [], 
      length: rawData?.total || 0,  
      reportName: "Report Data",   
    } as ReportDataResponse;
  },
};
export interface DashboardArea {
  dashboardAreaId: number;
  dashboardAreaCode: string;
  dashboardAreaName: string;
  icons?: string;
  subNavMenu?: DashboardMaster[];
  description?: string;
}

// src/types/reports.ts

// ── describes ONE filter's dynamic-options source ────────────────
export interface ReportFilterConfig {
  url?: string;
  method?: string;
  headers?: Record<string, string>;
  response?: {
    labelKey?: string;
    valueKey?: string;
  };
  pathParams?: Record<string, string | number>;
  queryParams?: Record<string, string | number>;
  searchParam?: string;
}

export interface ReportFilter {
  key: string;
  dbKey?: string;
  label?: string;
  format?: string;
  inputType?: string;
  isHidden?: boolean;
  position?: string;
  condition?: string;
  isMandatory?: boolean;
  defaultValue?: any;
  options?: { label: string; value: string | number }[];
  parent?: string;
  isNested?: boolean;
  placeholder?: string;
  config?: ReportFilterConfig;   // ← a filter MAY have a dynamic config
  source?: string;               // "dynamic" | "static"
}

// ── describes the ENTIRE report (columns + filters + chart) ──────
export interface ReportConfig {
  ui?: { expandable?: boolean };
  columns?: { key: string; label: string; type?: string; children?: any[] }[]; // ← you also have nested columns in real data
  filters?: ReportFilter[];      // ← this is what master.json.filters reads
  chart?: any;                   // ← bar / pie config (xKey, series, yAxisLabel, …)
  reportType?: "procedure" | "query";
  query?: any;
  downloadFormats?: ("PDF" | "Excel" | "CSV")[];
  description?: string;
  [key: string]: any;
}

// ── master (one report card) ─────────────────────────────────────
export interface DashboardMaster {
  dashboardMasterId: number;
  dashboardMasterCode: string;
  dashboardMasterName: string;
  dashboardMasterType?: string;
  child?: any;
  pageRoute?: string;
  json: ReportConfig;            // ← MUST be ReportConfig, not ReportFilterConfig
  isHiddenFlg?: number;
  isActiveFlg?: number;
  source?: string;
  config?: any;
  createdOn?: string;
  updatedOn?: string;
}

export interface ReportDataResponse {
  result: any[];         
  items: any[];          
  length: number;        
  total: number;         
  reportName: string;
  child?: any;
  pageRoute?: string;
  config?: any;
  targetPage?: number | null;
}

// types/reports.ts

export interface RecentDownloadResponse {
  isSuccess: boolean;
  statusCode: number;
  pageNo: string;
  pageSize: string;
  total: number;
  items: {
    reportId: number;
    userId: string;
    reportMasterId: number;
    filters: Record<string, any>;
    fileLink: string;
    isActiveFlg: number;
    createdOn: string;
    fileName: string;
    fileType: string;
    updatedOn: string;
  }[];
}
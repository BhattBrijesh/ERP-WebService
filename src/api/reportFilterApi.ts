// api/reportFilterApi.ts
import { apiClient } from "@/axios/axios";
import type { ReportFilter } from "@/types/reports";

export interface FilterOption {
  label: string;
  value: string | number;
}

export interface FilterRequest {
  url: string;
  params: Record<string, any>;
}

/** True when the filter's options come from an API. */
export const isDynamicFilter = (filter: ReportFilter): boolean =>
  !!filter.config?.url && filter.source !== "static";

/* --------------------------- helpers --------------------------- */

/** Substitute "${filters.x}" and "${search}" tokens. */
const resolveTemplate = (
  template: string,
  values: Record<string, any>,
  search: string
): string =>
  template
    .replace(/\$\{search\}/g, search)
    .replace(/\$\{filters\.(\w+)\}/g, (_, key) => {
      const v = values[key];
      return v == null ? "" : String(v);
    });

/** Replace :param and {param} placeholders in the URL. */
const applyPathParams = (
  url: string,
  pathParams: Record<string, string | number> = {},
  values: Record<string, any>,
  search: string
): string => {
  let out = url;
  for (const [key, raw] of Object.entries(pathParams)) {
    const value =
      typeof raw === "string"
        ? resolveTemplate(raw, values, search)
        : String(raw);
    out = out
      .replace(new RegExp(`:${key}\\b`, "g"), encodeURIComponent(value))
      .replace(new RegExp(`\\{${key}\\}`, "g"), encodeURIComponent(value));
  }
  return out;
};

const buildQueryParams = (
  queryParams: Record<string, string | number> = {},
  values: Record<string, any>,
  search: string
): Record<string, any> | null => {
  const out: Record<string, any> = {};

  for (const [key, raw] of Object.entries(queryParams)) {
    if (raw == null) continue;
    if (typeof raw === "number") {
      out[key] = raw;
      continue;
    }

    // Only *parent filter* placeholders block the request.
    // ${search} is allowed to be empty on initial load.
    const re = /\$\{filters\.(\w+)\}/g;
    let m: RegExpExecArray | null;
    while ((m = re.exec(raw)) !== null) {
      const v = values[m[1]];
      if (v == null || v === "" || (Array.isArray(v) && v.length === 0)) {
        return null;
      }
    }

    out[key] = resolveTemplate(raw, values, search);
  }

  return out;
};

/** Pull the array of items out of common response envelopes. */
const pickItems = (payload: any): any[] => {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.data?.items)) return payload.data.items;
  if (Array.isArray(payload?.data?.result)) return payload.data.result;
  if (Array.isArray(payload?.items)) return payload.items;
  if (Array.isArray(payload?.result)) return payload.result;
  return [];
};

/* --------------------------- public API --------------------------- */

/**
 * Turn a filter config + current values into a ready-to-send request.
 * Returns null if a required parent placeholder is still empty.
 */
export const prepareFilterRequest = (
  filter: ReportFilter,
  values: Record<string, any>,
  search: string
): FilterRequest | null => {
  const cfg = filter.config;
  if (!cfg?.url) return null;

  const url = applyPathParams(cfg.url, cfg.pathParams, values, search);
  const params = buildQueryParams(cfg.queryParams, values, search);
  if (params === null) return null;

  return { url, params };
};

/** Fire the request via the interceptor-authenticated client. */
export const fetchFilterOptions = async (
  filter: ReportFilter,
  request: FilterRequest
): Promise<FilterOption[]> => {
  const response = await apiClient.request({
    url: request.url,
    method: filter.config?.method || "GET",
    params: request.params,
  });

  const items = pickItems(response.data);
  const labelKey = filter.config?.response?.labelKey ?? "name";
  const valueKey = filter.config?.response?.valueKey ?? "name";

  return items.map((row: any) => ({
    label: row[labelKey] ?? row.name ?? String(row[valueKey] ?? ""),
    value: row[valueKey] ?? row.id ?? row.code ?? "",
  }));
};
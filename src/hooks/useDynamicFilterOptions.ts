// hooks/useDynamicFilterOptions.ts
import { useQueries } from "@tanstack/react-query";
import type { ReportFilter } from "@/types/reports";
import {
  fetchFilterOptions,
  isDynamicFilter,
  prepareFilterRequest,
  type FilterOption,
} from "@/api/reportFilterApi";

export interface UseDynamicFilterOptionsResult {
  optionsByKey: Record<string, FilterOption[]>;
  loadingByKey: Record<string, boolean>;
}

export const useDynamicFilterOptions = (
  filtersConfig: ReportFilter[],
  values: Record<string, any>,
  searchByKey: Record<string, string> = {}
): UseDynamicFilterOptionsResult => {
  const dynamicFilters = filtersConfig.filter(isDynamicFilter);

  // Precompute everything needed for each query. `prepareFilterRequest` is
  // pure, so this is safe to run every render.
  const prepared = dynamicFilters.map((filter) => {
    const search = searchByKey[filter.key] ?? "";
    const request = prepareFilterRequest(filter, values, search);

    const parentValue = filter.parent ? values[filter.parent] : undefined;
    const parentReady =
      !filter.parent ||
      (parentValue !== undefined && parentValue !== null && parentValue !== "");

    return { filter, request, parentReady };
  });

  const queries = useQueries({
    queries: prepared.map(({ filter, request, parentReady }) => ({
      // Only url/params matter — unrelated value changes keep the same key.
      queryKey: ["filterOptions", filter.key, request?.url, request?.params],
      queryFn: () =>
        request ? fetchFilterOptions(filter, request) : Promise.resolve([]),
      enabled: parentReady && request !== null,
      staleTime: 5 * 60 * 1000, // 5 min — filter lists don't change often
      retry: 0,
    })),
  });

  const optionsByKey: Record<string, FilterOption[]> = {};
  const loadingByKey: Record<string, boolean> = {};

  prepared.forEach(({ filter }, i) => {
    optionsByKey[filter.key] = queries[i]?.data ?? [];
    loadingByKey[filter.key] = queries[i]?.isLoading ?? false;
  });
  return { optionsByKey, loadingByKey };
};
import { useQuery } from "@tanstack/react-query";
import { getClassList } from "@/api/classApi";
import type { ClassListParams } from "@/types/class";

export const useClassList = (params: ClassListParams) =>
  useQuery({
    queryKey: ["classes", params],
    queryFn: () => getClassList(params),
    enabled: !!params.branchId,
    staleTime: 60 * 1000,
    placeholderData: (prev) => prev,
  });
import { useQuery } from "@tanstack/react-query";
import { getInstitutionOverview } from "@/api/institutionApi";

export const useInstitutionOverview = (institutionId?: string) =>
  useQuery({
    queryKey: ["institution", "overview", institutionId],
    queryFn: () => getInstitutionOverview(institutionId as string),
    enabled: !!institutionId,
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
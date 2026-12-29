import { useQuery } from "@tanstack/react-query";
import { fetchSections, type SectionOption } from "@/api/sectionApi";

export const useSections = (branchType?: string) => {
  return useQuery<SectionOption[], Error>({
    queryKey: ["sections", branchType],
    queryFn: () => fetchSections(branchType!),
    enabled: !!branchType,
    staleTime: 5 * 60 * 1000,
  });
};
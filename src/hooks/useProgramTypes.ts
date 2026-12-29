import { useQuery } from "@tanstack/react-query";
import { fetchProgramTypes, type ProgramTypeOption } from "@/api/programApi";

export const useProgramTypes = (branchType?: string) => {
  return useQuery<ProgramTypeOption[], Error>({
    queryKey: ["programTypes", branchType],
    queryFn: () => fetchProgramTypes(branchType!),
    enabled: !!branchType,
    staleTime: 5 * 60 * 1000,
  });
};
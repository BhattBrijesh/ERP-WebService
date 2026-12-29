import { useQuery } from "@tanstack/react-query";
import { fetchSemesters, type SemesterOption } from "@/api/semesterApi";

export const useSemesters = (branchType?: string) => {
    return useQuery<SemesterOption[], Error>({
        queryKey: ["semesters", branchType],
        queryFn: () => fetchSemesters(branchType!),
        enabled: !!branchType,
        staleTime: 5 * 60 * 1000,
    });
};
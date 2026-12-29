import { useQuery } from "@tanstack/react-query";
import { getUserInstitutes } from "@/api/userApi";

export const userInstituteKeys = {
  all: ["userInstitutes"] as const,
  byUser: (userId: string) =>
    [...userInstituteKeys.all, userId] as const,
};

export const useUserInstitutes = (userId?: string) =>
  useQuery({
    queryKey: userInstituteKeys.byUser(userId ?? ""),
    queryFn: () => getUserInstitutes(userId!),
    enabled: !!userId,
    staleTime: 5 * 60 * 1000,
  });

export const useActiveInstitutionId = (userId?: string) => {
  const query = useUserInstitutes(userId);

  const institutionId =
    query.data?.find((l) => l.status === "ACTIVE")?.institutionId ??
    query.data?.[0]?.institutionId;

  return { ...query, institutionId };
};
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createAcademicSession } from "@/api/acedemicSessionApi";

export const useCreateAcademicSession = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createAcademicSession,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["academic-sessions"] }),
  });
};
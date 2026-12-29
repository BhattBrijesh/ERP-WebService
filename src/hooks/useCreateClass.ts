import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createClass } from "@/api/classApi";

export const useCreateClass = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: any) => createClass(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["classes"] });
      qc.invalidateQueries({ queryKey: ["programTypes"] });
    },
  });
};
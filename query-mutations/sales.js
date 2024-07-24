import { createSales, updateSales } from "@/services/sales";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/router";
import { transactionKeys } from "./transactions";

function useCreateOrUpdateSales({ editMode, onSuccess, onError }) {
  const router = useRouter();
  const idx = router.query.id;
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: editMode ? updateSales(idx) : createSales,

    onError(error) {
      onError?.(error);
    },

    onSuccess(data) {
      queryClient.invalidateQueries({
        queryKey: ["serial", "numbers"],
      });
      if (editMode) {
        queryClient.invalidateQueries({
          queryKey: transactionKeys.detail(idx),
        });
      }
      onSuccess?.(data);
    },
  });
}
export { useCreateOrUpdateSales };

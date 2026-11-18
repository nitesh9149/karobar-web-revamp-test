import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/router";

import {
  transactionKeys,
  useInvalidateAllQueriesRelatedToTransaction,
} from "@/features/transaction/queries-mutations";
import {
  createSalesOrder,
  deleteSalesOrder,
  updateSalesOrder,
} from "./services";

const salesOrderKeys = {
  all: ["business", "sales-order"],
  lists: () => [...salesOrderKeys.all, "list"],
  details: () => [...salesOrderKeys.all, "detail"],
  detail: (id: string) => [...salesOrderKeys.details(), id],
};

/**
 * Creates a sales order, or — in edit mode — patches the order at
 * `router.query.id`. The convert-to-sale page also uses edit mode: it patches
 * the order with `type: "sale"`.
 */
function useCreateOrUpdateSalesOrder({
  editMode = false,
  onSuccess,
  onError,
  invalidateSerialNumbers = true,
}: {
  editMode?: boolean;
  onSuccess?: (data: any) => void;
  onError?: (error: any) => void;
  invalidateSerialNumbers?: boolean;
}) {
  const router = useRouter();
  const idx = router.query.id as string;
  const queryClient = useQueryClient();

  const invalidateQueriesRelatedToTransaction =
    useInvalidateAllQueriesRelatedToTransaction({
      invalidateSerialNumbers,
    });

  return useMutation({
    mutationFn: editMode ? updateSalesOrder(idx) : createSalesOrder,

    onSuccess(data) {
      invalidateQueriesRelatedToTransaction();
      queryClient.invalidateQueries({ queryKey: salesOrderKeys.lists() });

      if (editMode) {
        queryClient.invalidateQueries({
          queryKey: salesOrderKeys.detail(idx),
        });
        queryClient.invalidateQueries({
          queryKey: transactionKeys.detail(idx),
        });
      }

      onSuccess?.(data);
    },

    onError(error) {
      onError?.(error);
    },
  });
}

function useDeleteSalesOrder({
  onSuccess,
  onError,
  invalidateSerialNumbers = false,
}: {
  onSuccess?: (data: any) => void;
  onError?: (error: any) => void;
  invalidateSerialNumbers?: boolean;
} = {}) {
  const queryClient = useQueryClient();

  const invalidateQueriesRelatedToTransaction =
    useInvalidateAllQueriesRelatedToTransaction({
      invalidateSerialNumbers,
    });

  return useMutation({
    mutationFn: deleteSalesOrder,

    onSuccess(data) {
      invalidateQueriesRelatedToTransaction();
      queryClient.invalidateQueries({ queryKey: salesOrderKeys.lists() });

      onSuccess?.(data);
    },

    onError(error) {
      onError?.(error);
    },
  });
}

export { salesOrderKeys, useCreateOrUpdateSalesOrder, useDeleteSalesOrder };

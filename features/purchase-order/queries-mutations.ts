import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/router";

import {
  transactionKeys,
  useInvalidateAllQueriesRelatedToTransaction,
} from "@/features/transaction/queries-mutations";
import {
  createPurchaseOrder,
  deletePurchaseOrder,
  updatePurchaseOrder,
} from "./services";

const purchaseOrderKeys = {
  all: ["business", "purchase-order"],
  lists: () => [...purchaseOrderKeys.all, "list"],
  details: () => [...purchaseOrderKeys.all, "detail"],
  detail: (id: string) => [...purchaseOrderKeys.details(), id],
};

/**
 * Creates a purchase order, or — in edit mode — patches the order at
 * `router.query.id`. The convert-to-purchase page also uses edit mode: it
 * patches the order with `type: "purchase"`.
 */
function useCreateOrUpdatePurchaseOrder({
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
    mutationFn: editMode ? updatePurchaseOrder(idx) : createPurchaseOrder,

    onSuccess(data) {
      invalidateQueriesRelatedToTransaction();
      queryClient.invalidateQueries({ queryKey: purchaseOrderKeys.lists() });

      if (editMode) {
        queryClient.invalidateQueries({
          queryKey: purchaseOrderKeys.detail(idx),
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

function useDeletePurchaseOrder({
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
    mutationFn: deletePurchaseOrder,

    onSuccess(data) {
      invalidateQueriesRelatedToTransaction();
      queryClient.invalidateQueries({ queryKey: purchaseOrderKeys.lists() });

      onSuccess?.(data);
    },

    onError(error) {
      onError?.(error);
    },
  });
}

export {
  purchaseOrderKeys,
  useCreateOrUpdatePurchaseOrder,
  useDeletePurchaseOrder,
};

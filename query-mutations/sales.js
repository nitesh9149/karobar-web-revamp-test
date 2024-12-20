import {
  createPurchase,
  createQuotation,
  createSales,
  deletePurchase,
  deleteQuotation,
  deleteSales,
  updatePurchase,
  updateQuotation,
  updateSales,
} from "@/services/sales";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/router";
import {
  transactionKeys,
  useInvalidateAllQueriesRelatedToTransaction,
} from "@/features/transaction/queries-mutations";
import mixpanel from "@/lib/mixpanel";
import { TRANSACTION_TYPE } from "@/data/constants";

function useCreateOrUpdateSales({
  editMode,
  onSuccess,
  onError,
  invalidateSerialNumbers = true,
}) {
  const router = useRouter();
  const idx = router.query.id;
  const queryClient = useQueryClient();

  const invalidateQueriesRelatedToTransaction =
    useInvalidateAllQueriesRelatedToTransaction({
      invalidateSerialNumbers,
    });

  return useMutation({
    mutationFn: editMode ? updateSales(idx) : createSales,
    onSuccess(data) {
      try {
        invalidateQueriesRelatedToTransaction();

        if (editMode) {
          queryClient.invalidateQueries({
            queryKey: transactionKeys.detail(idx),
          });
          mixpanel.trackViewTransactionAction({
            type: TRANSACTION_TYPE.sale,
            edit: true,
          });
        }

        onSuccess?.(data);
      } catch (error) {
        console.log("somethint went wrong", error);
      }
    },
    onError(error) {
      onError?.(error);
    },
  });
}

function useDeleteSales({
  onSuccess,
  onError,
  invalidateSerialNumbers = false,
}) {
  const invalidateQueriesRelatedToTransaction =
    useInvalidateAllQueriesRelatedToTransaction({
      invalidateSerialNumbers,
    });

  return useMutation({
    mutationFn: deleteSales,
    onSuccess: (data) => {
      // By lookin at the detail we are determining which transaction type should be used for
      // mixpanel event tracking
      const transactionType = data.detail.includes("Sale Invoice")
        ? TRANSACTION_TYPE.sale
        : TRANSACTION_TYPE.saleReturn;

      onSuccess?.(data);
      invalidateQueriesRelatedToTransaction();

      mixpanel.trackViewTransactionAction({
        del: true,
        type: transactionType,
      });
    },

    onError(error) {
      onError?.(error);
    },
  });
}

function useCreateOrUpdateQuotation({
  editMode,
  isConvertToSale = false,
  invalidateSerialNumbers = true,
  onSuccess,
  onError,
}) {
  const router = useRouter();
  const idx = router.query.id;
  const queryClient = useQueryClient();

  const invalidateQueriesRelatedToTransaction =
    useInvalidateAllQueriesRelatedToTransaction({
      invalidateSerialNumbers,
    });

  return useMutation({
    mutationFn: editMode ? updateQuotation(idx) : createQuotation,

    onError(error) {
      onError?.(error);
    },

    onSuccess(data) {
      invalidateQueriesRelatedToTransaction();

      if (editMode) {
        if (!isConvertToSale) {
          queryClient.invalidateQueries({
            queryKey: transactionKeys.detail(idx),
          });
        }

        mixpanel.trackViewTransactionAction({
          type: TRANSACTION_TYPE.quotation,
          edit: true,
        });
      }
      onSuccess?.(data);
    },
  });
}

function useDeleteQuotation({
  onSuccess,
  onError,
  invalidateSerialNumbers = false,
}) {
  const invalidateQueriesRelatedToTransaction =
    useInvalidateAllQueriesRelatedToTransaction({
      invalidateSerialNumbers,
    });

  return useMutation({
    mutationFn: deleteQuotation,
    onSuccess: (data) => {
      invalidateQueriesRelatedToTransaction();
      mixpanel.trackViewTransactionAction({
        type: TRANSACTION_TYPE.quotation,
        del: true,
      });
      onSuccess?.(data);
    },
    onError(error) {
      onError?.(error);
    },
  });
}

function useCreateOrUpdatePurchase({
  editMode,
  onSuccess,
  onError,
  invalidateSerialNumbers = true,
}) {
  const router = useRouter();
  const idx = router.query.id;
  const queryClient = useQueryClient();

  const invalidateQueriesRelatedToTransaction =
    useInvalidateAllQueriesRelatedToTransaction({
      invalidateSerialNumbers,
    });

  return useMutation({
    mutationFn: editMode ? updatePurchase(idx) : createPurchase,

    onError(error) {
      onError?.(error);
    },

    onSuccess(data) {
      invalidateQueriesRelatedToTransaction();

      if (editMode) {
        queryClient.invalidateQueries({
          queryKey: transactionKeys.detail(idx),
        });
      }
      onSuccess?.(data);
    },
  });
}

function useDeletePurchase({
  onSuccess,
  onError,
  invalidateSerialNumbers = false,
}) {
  const invalidateQueriesRelatedToTransaction =
    useInvalidateAllQueriesRelatedToTransaction({
      invalidateSerialNumbers,
    });

  return useMutation({
    mutationFn: deletePurchase,
    onSuccess: (data) => {
      onSuccess?.(data);
      invalidateQueriesRelatedToTransaction();

      const transactionType = data.detail.includes("Purchase Return")
        ? TRANSACTION_TYPE.purchaseReturn
        : TRANSACTION_TYPE.purchase;

      mixpanel.trackViewTransactionAction({
        type: transactionType,
        del: true,
      });
    },
    onError(error) {
      onError?.(error);
    },
  });
}

export {
  useCreateOrUpdateSales,
  useDeleteSales,
  useCreateOrUpdateQuotation,
  useDeleteQuotation,
  useCreateOrUpdatePurchase,
  useDeletePurchase,
};

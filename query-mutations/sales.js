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
      invalidateQueriesRelatedToTransaction();
      onSuccess?.(data);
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

      if (editMode && !isConvertToSale) {
        queryClient.invalidateQueries({
          queryKey: transactionKeys.detail(idx),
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
      invalidateQueriesRelatedToTransaction();
      onSuccess?.(data);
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

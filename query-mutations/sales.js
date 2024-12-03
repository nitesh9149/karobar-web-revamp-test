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
      invalidateQueriesRelatedToTransaction();

      if (editMode) {
        queryClient.invalidateQueries({
          queryKey: transactionKeys.detail(idx),
        });
      } else {
        mixpanel.trackCreateTransaction({
          type: data.type,
          note: data.note,
          party: Boolean(data.party),
          items: data.items?.length > 0,
          itemsCount: data.items?.length || 0,
          category: data.category,
          images: data.images?.length > 0,
          tax: Boolean(data.details?.tax),
          dueDate: Boolean(data.due_date),
          roundOff: Boolean(data.details.round_off),
          discount: Boolean(data.details?.discount_amount),
          additionalCosts: data.details?.meta?.additionalCosts?.length > 0,
          amount: data.amount,
        });
        console.log({ data });
      }

      onSuccess?.(data);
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

      if (!editMode) {
        mixpanel.trackCreateTransaction({
          type: data.type,
          category: data.category,
          note: Boolean(data.note),
          dueDate: Boolean(data.due_date),
          images: data.images.length > 0,
          party: Boolean(data.party),
          items: data.items?.length > 0,
          itemsCount: data.items?.length,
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
      } else {
        console.log("purchase", { data });
        mixpanel.trackCreateTransaction({
          type: data.type,
          party: Boolean(data.party),
          note: Boolean(data.note),
          category: data.category,
          items: data.items?.length > 0,
          itemsCount: data.items?.length,
          amount: data.total_amount,
          images: data.images?.length > 0,
          dueDate: data.due_date,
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

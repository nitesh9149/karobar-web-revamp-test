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
import { paymentAccountKeys } from "@/features/payment-accounts/queries-mutations";
import { transactionKeys } from "@/features/transaction/queries-mutations";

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
        queryKey: transactionKeys.serialNumbers(),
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

function useDeleteSales({ onSuccess }) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteSales,
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: transactionKeys.infiniteLists(),
      });
      queryClient.invalidateQueries({ queryKey: paymentAccountKeys.lists() });
      onSuccess?.(data);
    },
  });
}

function useCreateOrUpdateQuotation({
  editMode,
  isConvertToSale = false,
  onSuccess,
  onError,
}) {
  const router = useRouter();
  const idx = router.query.id;
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: editMode ? updateQuotation(idx) : createQuotation,

    onError(error) {
      onError?.(error);
    },

    onSuccess(data) {
      queryClient.invalidateQueries({
        queryKey: transactionKeys.serialNumbers(),
      });
      if (editMode && !isConvertToSale) {
        queryClient.invalidateQueries({
          queryKey: transactionKeys.detail(idx),
        });
      }
      onSuccess?.(data);
    },
  });
}

function useDeleteQuotation({ onSuccess }) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteQuotation,
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: transactionKeys.infiniteLists(),
      });
      queryClient.invalidateQueries({ queryKey: paymentAccountKeys.lists() });
      onSuccess?.(data);
    },
  });
}

function useCreateOrUpdatePurchase({ editMode, onSuccess, onError }) {
  const router = useRouter();
  const idx = router.query.id;
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: editMode ? updatePurchase(idx) : createPurchase,

    onError(error) {
      onError?.(error);
    },

    onSuccess(data) {
      queryClient.invalidateQueries({
        queryKey: transactionKeys.serialNumbers(),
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

function useDeletePurchase({ onSuccess }) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deletePurchase,
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: transactionKeys.infiniteLists(),
      });
      queryClient.invalidateQueries({ queryKey: paymentAccountKeys.lists() });
      onSuccess?.(data);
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

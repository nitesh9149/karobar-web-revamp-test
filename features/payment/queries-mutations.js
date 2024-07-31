import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deletePayment, postPayment, updatePayment } from "./services";
import {
  transactionKeys,
  useInvalidateAllQueriesRelatedToTransaction,
} from "../transaction/queries-mutations";

function useDeletePayment(paymentId, { onSuccess, onError } = {}) {
  const invalidate = useInvalidateAllQueriesRelatedToTransaction();

  return useMutation({
    mutationFn: deletePayment(paymentId),
    onSuccess(data) {
      invalidate();
      onSuccess?.(data);
    },
    onError(errorResponse) {
      onError?.(errorResponse);
    },
  });
}

function useCreateOrUpdatePayment({
  paymentId,
  isEditMode,
  onSuccess,
  onError,
}) {
  const invalidateQueriesRelatedToTransaction =
    useInvalidateAllQueriesRelatedToTransaction();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: isEditMode ? updatePayment(paymentId) : postPayment,
    onSuccess(data) {
      invalidateQueriesRelatedToTransaction();
      queryClient.invalidateQueries({
        queryKey: transactionKeys.serialNumbers(),
      });
      if (isEditMode) {
        queryClient.invalidateQueries({
          queryKey: transactionKeys.detail(paymentId),
        });
      }
      onSuccess?.(data);
    },
    onError(errorResponse) {
      onError(errorResponse);
    },
  });
}

export { useDeletePayment, useCreateOrUpdatePayment };

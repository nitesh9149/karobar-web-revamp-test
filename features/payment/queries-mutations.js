import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deletePayment, postPayment, updatePayment } from "./services";
import {
  transactionKeys,
  useInvalidateAllQueriesRelatedToTransaction,
} from "../transaction/queries-mutations";
import { partyKeys } from "../parties/queries-mutations";
import mixpanel from "@/lib/mixpanel";

function useDeletePayment(
  paymentId,
  { onSuccess, onError, invalidateSerialNumbers = false } = {}
) {
  const invalidate = useInvalidateAllQueriesRelatedToTransaction({
    invalidateParties: false,
    invalidateSerialNumbers,
  });

  return useMutation({
    mutationFn: deletePayment(paymentId),
    onSuccess(data) {
      console.log({ data });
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
  invalidateSerialNumbers = true,
}) {
  const invalidateQueriesRelatedToTransaction =
    useInvalidateAllQueriesRelatedToTransaction({
      invalidateSerialNumbers,
    });

  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: isEditMode ? updatePayment(paymentId) : postPayment,
    onSuccess(data) {
      // At the moment, targeting a query key with only search params work fine
      // But later on if there is other features added for parties which would
      // only required search as a params then In that case you should make the queryKey
      // more specific for parties list used within combobox
      // We need to use exact true other wise react query will do fuzzy match and matches
      // all the query which has an object with search property on it
      // for futher information about fuzzy matching you can visit this link
      // https://github.com/TanStack/query/discussions/3316
      queryClient.removeQueries({
        queryKey: partyKeys.infiniteList({ search: "" }),
        exact: true,
      });

      invalidateQueriesRelatedToTransaction();

      if (isEditMode) {
        queryClient.invalidateQueries({
          queryKey: transactionKeys.detail(paymentId),
        });
      } else {
        mixpanel.trackCreateTransaction({
          type: data.type,
          note: Boolean(data.note),
          party: Boolean(data.party),
          amount: data.total_amount,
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

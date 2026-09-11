import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/router";

import {
  transactionKeys,
  useInvalidateAllQueriesRelatedToTransaction,
} from "@/features/transaction/queries-mutations";
import {
  createDeliveryNote,
  deleteDeliveryNote,
  updateDeliveryNote,
} from "./services";

const deliveryNoteKeys = {
  all: ["business", "delivery-note"],
  lists: () => [...deliveryNoteKeys.all, "list"],
  infiniteLists: () => [...deliveryNoteKeys.lists(), "infinite"],
  list: (filters) => [...deliveryNoteKeys.lists(), { filters }],
  infiniteList: (filters) => [...deliveryNoteKeys.infiniteLists(), filters],

  details: () => [...deliveryNoteKeys.all, "detail"],
  detail: (id) => [...deliveryNoteKeys.details(), id],
};

function useCreateOrUpdateDeliveryNote({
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
    mutationFn: editMode ? updateDeliveryNote(idx) : createDeliveryNote,

    onSuccess(data) {
      invalidateQueriesRelatedToTransaction();
      queryClient.invalidateQueries({ queryKey: deliveryNoteKeys.lists() });

      if (editMode) {
        queryClient.invalidateQueries({
          queryKey: deliveryNoteKeys.detail(idx),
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

function useDeleteDeliveryNote({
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
    mutationFn: deleteDeliveryNote,

    onSuccess(data) {
      invalidateQueriesRelatedToTransaction();
      queryClient.invalidateQueries({ queryKey: deliveryNoteKeys.lists() });

      onSuccess?.(data);
    },

    onError(error) {
      onError?.(error);
    },
  });
}

export {
  deliveryNoteKeys,
  useCreateOrUpdateDeliveryNote,
  useDeleteDeliveryNote,
};

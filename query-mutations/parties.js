import { useBusiness } from "@/context/business";
import {
  changeShareCode,
  createParty,
  deleteParty,
  getPartiesList,
  getPartyCategories,
  getPartyDetail,
  getPartyTransactions,
  updateParty,
} from "@/services/parties";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/router";

// queries

function usePartiesList({ params }) {
  const {
    business: { business },
  } = useBusiness();
  return useQuery({
    queryKey: ["party", "list", business.idx, params],
    queryFn: getPartiesList(params),
  });
}

function usePartyDetail(idx, options) {
  return useQuery({
    queryKey: ["party", "detail", idx],
    queryFn: getPartyDetail(idx),
    ...options,
  });
}

function usePartyCategories() {
  return useQuery({
    queryKey: ["party-category", "list"],
    queryFn: getPartyCategories,
  });
}

function usePartyTransactions(partyIdx, params) {
  const {
    business: { business },
  } = useBusiness();
  return useQuery({
    queryKey: ["party-transactions", "list", partyIdx, business.idx, params],
    queryFn: getPartyTransactions(partyIdx, params),
  });
}

// mutations
function useDeleteParty({ onSuccess }) {
  return useMutation({
    mutationFn: deleteParty,
    onSuccess: (data) => {
      console.log({ data });
      onSuccess(data);
    },
  });
}

function useChangeShareCode(partyIdx, { onSuccess }) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: changeShareCode,
    onSuccess(data) {
      onSuccess?.(data);
      queryClient.invalidateQueries({
        queryKey: ["party", "detail", partyIdx],
      });
    },
    onError(error) {
      console.log({ error });
    },
  });
}

function useCreateParty({ onSuccess, onError }) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createParty,

    onSuccess(data) {
      queryClient.invalidateQueries({ queryKey: ["party", "list"] });
      onSuccess?.(data);
    },
    onError(errorResponse) {
      console.log(errorResponse);
      onError(errorResponse);
    },
  });
}

function useUpdateParty(partyId, { onSuccess, onError }) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateParty(partyId),
    onSuccess(data) {
      queryClient.invalidateQueries({ queryKey: ["party"] });
      onSuccess?.(data);
    },
    onError(errorResponse) {
      console.log(errorResponse);
      onError?.(errorResponse);
    },
  });
}

export {
  usePartyDetail,
  usePartiesList,
  usePartyTransactions,
  usePartyCategories,
  useCreateParty,
  useUpdateParty,
  useChangeShareCode,
  useDeleteParty,
};

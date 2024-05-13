import { useBusiness } from "@/context/business";
import {
  changeShareCode,
  createParty,
  createPartyCategory,
  deleteParty,
  deletePartyCategory,
  getPartiesList,
  getPartyCategories,
  getPartyDetail,
  updateParty,
  updatePartyCategory,
} from "@/services/parties";
import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

function usePartiesList({ params } = {}) {
  const {
    business: { business },
  } = useBusiness();
  return useInfiniteQuery({
    initialPageParam: 1,
    queryKey: ["party", "list", business.idx, params],
    getNextPageParam(lastPage, allPages) {
      return lastPage.next ? allPages.length + 1 : undefined;
    },
    placeholderData: keepPreviousData,
    queryFn: getPartiesList(params),
  });
}

function usePartyDetail(idx, options) {
  return useQuery({
    queryKey: ["party", "detail", idx],
    placeholderData: keepPreviousData,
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

// mutations
function useCreatePartyCategory({ onSuccess, onError }) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createPartyCategory,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["party-category", "list"] });
      onSuccess?.(data);
    },

    onError: (error) => {
      onError?.(error);
    },
  });
}

function useUpdatePartyCategory({ onSuccess, onError }) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updatePartyCategory,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["party-category", "list"] });
      onSuccess?.(data);
    },

    onError: (error) => {
      onError?.(error);
    },
  });
}

function useDeletePartyCategory({ onSuccess }) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deletePartyCategory,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["party-category", "list"] });
      onSuccess?.(data);
    },
  });
}

function useDeleteParty({ onSuccess }) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteParty,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["party", "list"] });
      onSuccess?.(data);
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

function useUpdateParty(partyId, { onSuccess, onError } = {}) {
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
  usePartyCategories,
  useCreatePartyCategory,
  useUpdatePartyCategory,
  useCreateParty,
  useUpdateParty,
  useChangeShareCode,
  useDeleteParty,
  useDeletePartyCategory,
};

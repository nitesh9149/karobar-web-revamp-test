import { useBusiness } from "@/context/business";
import { useToast } from "@/hooks/use-toast";
import {
  changeShareCode,
  createParty,
  createPartyCategory,
  deleteParty,
  deletePartyCategory,
  deletePartySettingCustomField,
  getPartiesList,
  getPartyCategories,
  getPartyDetail,
  getPartySettings,
  updateParty,
  updatePartyCategory,
  updatePartySettings,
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

export function usePartySettings(options) {
  const {
    business: { business },
  } = useBusiness();
  return useQuery({
    queryKey: ["party-settings", business.idx],
    queryFn: getPartySettings(business.idx),
    ...options,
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

function useDeletePartySettingsCustomField({ onSuccess }) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const {
    business: { business },
  } = useBusiness();

  return useMutation({
    mutationFn: deletePartySettingCustomField(business.idx),
    onSuccess: (data) => {
      console.log("inside useDeletePartyCustomField", { data });
      queryClient.invalidateQueries({
        queryKey: ["party-settings", business.idx],
      });
      onSuccess?.(data);
      toast({
        title: "Party Category deleted Successfully",
      });
    },
    onError: (error) => {
      console.log("inside useDeletePartyCustomField", { error });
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

function useUpdatePartySettings({ onSuccess, onError } = {}) {
  const queryClient = useQueryClient();
  const {
    business: { business },
  } = useBusiness();
  return useMutation({
    mutationFn: updatePartySettings(business.idx),
    onSuccess(data) {
      queryClient.invalidateQueries({
        queryKey: ["party-settings", business.idx],
      });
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
  useUpdatePartySettings,
  useCreateParty,
  useUpdateParty,
  useChangeShareCode,
  useDeleteParty,
  useDeletePartyCategory,
  useDeletePartySettingsCustomField,
};

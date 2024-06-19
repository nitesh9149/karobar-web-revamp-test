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
  getPartiesSelectList,
  getPartyCategories,
  getPartyDetail,
  getPartySampleData,
  getPartySettings,
  partyBulkCreate,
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
import { useRouter } from "next/router";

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

function usePartiesSelectList({ params } = {}) {
  const {
    business: { business },
  } = useBusiness();
  return useQuery({
    queryKey: ["party", "list", business.idx, params],
    placeholderData: keepPreviousData,
    queryFn: getPartiesSelectList(params),
  });
}

function usePartyDetail(idx, options) {
  const {
    business: { business },
  } = useBusiness();
  return useQuery({
    queryKey: ["party", "detail", business.idx, idx],
    placeholderData: keepPreviousData,
    queryFn: getPartyDetail(idx),
    ...options,
  });
}

function usePartyCategories() {
  const {
    business: { business },
  } = useBusiness();
  return useQuery({
    queryKey: ["party", "category", "list", business.idx],
    queryFn: getPartyCategories,
  });
}

export function usePartySettings(options) {
  const {
    business: { business },
  } = useBusiness();
  return useQuery({
    queryKey: ["party", "settings", business.idx],
    queryFn: getPartySettings(business.idx),
    ...options,
  });
}

// mutations

function useCreateOrUpdatePartyCategory({ mode = "add", onSuccess, onError }) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: mode === "edit" ? updatePartyCategory : createPartyCategory,
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: ["party", "category", "list"],
      });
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
      queryClient.invalidateQueries({
        queryKey: ["party", "category", "list"],
      });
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
        queryKey: ["party", "settings", business.idx],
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

function useCreateOrUpdateParty({ mode = "add", onSuccess, onError }) {
  const router = useRouter();
  const partyId = router.query.id;
  const queryClient = useQueryClient();
  const {
    business: { business },
  } = useBusiness();
  const isEditMode = mode === "edit";
  return useMutation({
    mutationFn: isEditMode ? updateParty(partyId) : createParty,
    onSuccess(data) {
      queryClient.invalidateQueries({
        queryKey: ["party", "list", business.idx],
      });

      partyId &&
        queryClient.invalidateQueries({
          queryKey: ["party", "detail", business.idx, partyId],
        });
      console.log("resp-data", data);
      onSuccess?.(data);
    },
    onError(errorResponse) {
      onError(errorResponse);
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
        queryKey: ["party", "settings", business.idx],
      });
      console.log({ data });
      onSuccess?.(data);
    },
    onError(errorResponse) {
      console.log(errorResponse);
      onError?.(errorResponse);
    },
  });
}

function usePartySampleData(idx, options) {
  const {
    business: { business },
  } = useBusiness();
  return useQuery({
    queryKey: ["party", "sample", business.idx, idx],
    placeholderData: keepPreviousData,
    queryFn: getPartySampleData,
    ...options,
  });
}

function usePartyBulkCreate({ saveData = false, onSuccess, onError } = {}) {
  const queryClient = useQueryClient();
  const {
    business: { business },
  } = useBusiness();
  return useMutation({
    mutationFn: partyBulkCreate({ save_data: saveData }),
    onSuccess(data) {
      queryClient.invalidateQueries({
        queryKey: ["party", "list", business.idx],
      });
      console.log("success", data);
      onSuccess?.(data);
    },
    onError(errorResponse) {
      onError?.(errorResponse);
    },
  });
}

export {
  usePartyDetail,
  usePartiesSelectList,
  usePartiesList,
  usePartyCategories,
  useCreateOrUpdatePartyCategory,
  useUpdatePartySettings,
  useChangeShareCode,
  useCreateOrUpdateParty,
  useDeleteParty,
  useDeletePartyCategory,
  useDeletePartySettingsCustomField,
  usePartySampleData,
  usePartyBulkCreate,
};

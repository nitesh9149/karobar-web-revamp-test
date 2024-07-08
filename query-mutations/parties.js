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

const partyKeys = {
  all: ["business", "party"],

  lists: () => [...partyKeys.all, "list"],
  infiniteLists: () => [...partyKeys.lists(), "infinite"],
  categoryLists: () => [...partyKeys.all, "category", "list"],

  list: (filters) => [...partyKeys.lists(), { filters }],
  infiniteList: (filters) => [...partyKeys.lists(), "infinite", filters],
  categoryList: (filters) => [...partyKeys.categoryLists(), filters],

  details: () => [...partyKeys.all, "detail"],
  detail: (id) => [...partyKeys.details(), id],
};

function useInfinitePartiesList({ params } = {}) {
  return useInfiniteQuery({
    initialPageParam: 1,
    queryKey: partyKeys.infiniteList(params),
    getNextPageParam(lastPage, allPages) {
      return lastPage.next ? allPages.length + 1 : undefined;
    },
    placeholderData: keepPreviousData,
    queryFn: getPartiesList(params),
  });
}

function usePartiesList({ params } = {}) {
  return useInfiniteQuery({
    initialPageParam: 1,
    queryKey: partyKeys.infiniteList(params),
    getNextPageParam(lastPage, allPages) {
      return lastPage.next ? allPages.length + 1 : undefined;
    },
    placeholderData: keepPreviousData,
    queryFn: getPartiesList(params),
  });
}

function usePartiesSelectList({ params } = {}) {
  return useQuery({
    queryKey: partyKeys.list(params),
    placeholderData: keepPreviousData,
    queryFn: getPartiesSelectList(params),
  });
}

function usePartyDetail(idx, options) {
  return useQuery({
    queryKey: partyKeys.detail(idx),
    placeholderData: keepPreviousData,
    queryFn: getPartyDetail(idx),
    ...options,
  });
}

function usePartyCategories() {
  return useQuery({
    queryKey: partyKeys.categoryList(),
    queryFn: getPartyCategories,
  });
}

// mutations
function useCreateOrUpdatePartyCategory(editMode, { onSuccess, onError }) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: editMode ? updatePartyCategory : createPartyCategory,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: partyKeys.categoryLists() });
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
        queryKey: partyKeys.categoryLists(),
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
      queryClient.invalidateQueries({ queryKey: partyKeys.lists() });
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

function useChangePartyShareCode(partyIdx, { onSuccess }) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: changeShareCode,
    onSuccess(data) {
      onSuccess?.(data);
      queryClient.invalidateQueries({
        queryKey: partyKeys.detail(partyIdx),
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

  const isEditMode = mode === "edit";
  return useMutation({
    mutationFn: isEditMode ? updateParty(partyId) : createParty,
    onSuccess(data) {
      queryClient.invalidateQueries({
        queryKey: partyKeys.lists(),
      });
      partyId &&
        queryClient.invalidateQueries({
          queryKey: partyKeys.detail(partyId),
        });
      onSuccess?.(data);
    },
    onError(errorResponse) {
      onError(errorResponse);
    },
  });
}

function useUpdatePartySettings({ onSuccess, onError } = {}) {
  const {
    business: { business },
  } = useBusiness();

  return useMutation({
    mutationFn: updatePartySettings(business.idx),
    onSuccess(data) {
      onSuccess?.(data);
    },
    onError(errorResponse) {
      onError?.(errorResponse);
    },
  });
}

function usePartyBulkCreate({ saveData = false, onSuccess, onError } = {}) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: partyBulkCreate({ save_data: saveData }),
    onSuccess(data) {
      queryClient.invalidateQueries({
        queryKey: partyKeys.lists(),
      });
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
  useInfinitePartiesList,
  usePartiesList,
  usePartyCategories,
  useCreateOrUpdatePartyCategory,
  useUpdatePartySettings,
  useChangePartyShareCode,
  useCreateOrUpdateParty,
  useDeleteParty,
  useDeletePartyCategory,
  useDeletePartySettingsCustomField,
  usePartyBulkCreate,
};

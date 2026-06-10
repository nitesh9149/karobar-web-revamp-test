import { useToast } from "@/hooks/use-toast";
import {
  changeShareCode,
  createParty,
  createPartyAdjustments,
  createPartyCategory,
  deleteParty,
  deletePartyAdjustments,
  deletePartyCategory,
  deletePartyOpeningBalance,
  deletePartySettingCustomField,
  enableShareLinkAndGenerateShareCode,
  getPartiesList,
  getPartiesSearchList,
  getPartyCategories,
  getPartyDetail,
  partyBulkCreate,
  updateParty,
  updatePartyAdjustments,
  updatePartyCategory,
  updatePartyOpeningBalance,
  updatePartySettings,
} from "./services";
import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useRouter } from "next/router";
import { transactionKeys } from "../transaction/queries-mutations";
import { staffReportsKeys } from "../reports/queries-mutations";
import { useBusinessStore } from "@/stores/business";
import mixpanel from "@/lib/mixpanel";
import { TRANSACTION_TYPE } from "../transaction/constants";
import { useTranslation } from "@/lib/next-i18next";

export const partyKeys = {
  all: ["business", "party"],

  lists: () => [...partyKeys.all, "list"],
  infiniteLists: () => [...partyKeys.lists(), "infinite"],
  categoryLists: () => [...partyKeys.all, "category", "list"],

  list: (filters) => [...partyKeys.lists(), { filters }],
  infiniteList: (filters) => [...partyKeys.lists(), "infinite", filters],
  infiniteSearchList: (filters) => [
    ...partyKeys.lists(),
    "infinite",
    "search",
    filters,
  ],
  categoryList: (filters) => [...partyKeys.categoryLists(), filters],
  details: () => [...partyKeys.all, "detail"],
  detail: (id) => [...partyKeys.details(), id],
};

function useInfinitePartiesList({ params, ...options } = {}) {
  return useInfiniteQuery({
    initialPageParam: 1,
    queryKey: partyKeys.infiniteList(params),
    getNextPageParam(lastPage, allPages) {
      return lastPage.next ? allPages.length + 1 : undefined;
    },
    placeholderData: keepPreviousData,
    queryFn: getPartiesList(params),
    ...options,
  });
}

function useInfinitePartiesSearchList({ params, ...options } = {}) {
  return useInfiniteQuery({
    initialPageParam: 1,
    queryKey: partyKeys.infiniteSearchList(params),
    getNextPageParam(lastPage, allPages) {
      return lastPage.next ? allPages.length + 1 : undefined;
    },
    placeholderData: keepPreviousData,
    queryFn: getPartiesSearchList(params),
    ...options,
  });
}

function usePartiesList({ params } = {}) {
  return useQuery({
    queryKey: partyKeys.list(params),
    queryFn: () => getPartiesList(params),
    placeholderData: keepPreviousData,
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

function usePartyCategories(params) {
  return useQuery({
    queryKey: partyKeys.categoryList(params),
    queryFn: () => getPartyCategories(params),
    placeholderData: keepPreviousData,
    staleTime: 1000 * 60 * 30,
  });
}

// mutations
function useCreateOrUpdatePartyCategory(editMode, { onSuccess, onError }) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: editMode ? updatePartyCategory : createPartyCategory,
    onSuccess: (data) => {
      if (!editMode) {
        mixpanel.trackCreateCategory({ name: data.name, type: "party" });
      }

      queryClient.invalidateQueries({ queryKey: partyKeys.categoryLists() });
      onSuccess?.(data);
    },
    onError: (error) => {
      onError?.(error);
    },
  });
}

function useDeletePartyCategory({ onSuccess, onError }) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deletePartyCategory,
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: partyKeys.categoryLists(),
      });
      onSuccess?.(data);
    },

    onError: (error) => {
      onError?.(error);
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
  const business = useBusinessStore((state) => state.business);

  return useMutation({
    mutationFn: deletePartySettingCustomField(business.idx),
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: ["party", "settings", business.idx],
      });
      onSuccess?.(data);
      toast({
        title: "Party Category deleted Successfully",
      });
    },
  });
}

function useEnableShareLinkAndGenerateShareCode(partyIdx, { onSuccess }) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: enableShareLinkAndGenerateShareCode,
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

function useCreateOrUpdateParty({ editMode, onSuccess, onError }) {
  const router = useRouter();
  const partyId = router.query.id;
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: editMode ? updateParty(partyId) : createParty,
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
  const businessIdx = useBusinessStore((state) => state.business.idx);

  return useMutation({
    mutationFn: updatePartySettings(businessIdx),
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

function useUpdatePartyOpeningBalance({ onSuccess, ...options } = {}) {
  const router = useRouter();
  const partyId = router.query.id;
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updatePartyOpeningBalance,

    onSuccess(data) {
      queryClient.invalidateQueries({ queryKey: partyKeys.lists() });
      queryClient.invalidateQueries({ queryKey: partyKeys.detail(partyId) });
      queryClient.invalidateQueries({ queryKey: transactionKeys.lists() });
      onSuccess?.(data);
    },
    ...options,
  });
}

function useDeletePartyOpeningBalance({ onSuccess, ...options } = {}) {
  const router = useRouter();
  const partyId = router.query.id;
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deletePartyOpeningBalance,

    onSuccess(data) {
      queryClient.invalidateQueries({ queryKey: partyKeys.lists() });
      queryClient.invalidateQueries({ queryKey: partyKeys.detail(partyId) });
      queryClient.invalidateQueries({ queryKey: transactionKeys.lists() });
      onSuccess?.(data);
    },
    ...options,
  });
}

function useInvalidatePartyAdjustmentRelatedQueries() {
  const router = useRouter();
  const partyId = router.query.id;
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: partyKeys.lists() });
    queryClient.invalidateQueries({ queryKey: transactionKeys.lists() });
    if (partyId) {
      queryClient.invalidateQueries({ queryKey: partyKeys.detail(partyId) });
    }
  };
}

function useCreatePartyAdjustments({ onSuccess, ...rest }) {
  const { toast } = useToast();
  const { t } = useTranslation();
  const invalidateQueriesRelatedtoPartyAdjustment =
    useInvalidatePartyAdjustmentRelatedQueries();

  return useMutation({
    mutationFn: createPartyAdjustments,
    onSuccess: (data) => {
      invalidateQueriesRelatedtoPartyAdjustment();

      onSuccess(data);

      let toastOptions = {
        intent: "successOutline",
        title: t("partyBalanceAddedSuccessfully"),
      };

      if (data.type === TRANSACTION_TYPE.reduceBalance) {
        toastOptions = {
          title: t("partyBalanceReducedSuccessfully"),
          intent: "destructiveOutline",
        };
      }

      toast(toastOptions);
    },
    ...rest,
  });
}

function useUpdatePartyAdjustments({ onSuccess, ...rest }) {
  const { toast } = useToast();
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const invalidateQueriesRelatedtoPartyAdjustment =
    useInvalidatePartyAdjustmentRelatedQueries();

  return useMutation({
    mutationFn: updatePartyAdjustments,
    onSuccess: (data) => {
      invalidateQueriesRelatedtoPartyAdjustment();
      queryClient.invalidateQueries({ queryKey: staffReportsKeys.all });

      onSuccess(data);

      let toastIntent = "successOutline";

      if (data.type === TRANSACTION_TYPE.reduceBalance) {
        toastIntent = "destructiveOutline";
      }

      toast({
        title: t("partyBalanceUpdatedSuccessfully"),
        intent: toastIntent,
      });
    },
    ...rest,
  });
}

function useDeletePartyAdjustments({ onSuccess, ...rest }) {
  const { toast } = useToast();
  const { t } = useTranslation();
  const invalidateQueriesRelatedtoPartyAdjustment =
    useInvalidatePartyAdjustmentRelatedQueries();

  return useMutation({
    mutationFn: deletePartyAdjustments,
    onSuccess: (data) => {
      invalidateQueriesRelatedtoPartyAdjustment();
      onSuccess(data);
      toast({ title: t("partyBalanceDeletedSuccessfully") });
    },
    ...rest,
  });
}

export {
  usePartyDetail,
  useInfinitePartiesList,
  useInfinitePartiesSearchList,
  usePartiesList,
  usePartyCategories,
  useCreateOrUpdatePartyCategory,
  useUpdatePartySettings,
  useChangePartyShareCode,
  useCreateOrUpdateParty,
  useDeleteParty,
  useDeletePartyCategory,
  useDeletePartySettingsCustomField,
  useEnableShareLinkAndGenerateShareCode,
  usePartyBulkCreate,
  useUpdatePartyOpeningBalance,
  useDeletePartyOpeningBalance,
  useCreatePartyAdjustments,
  useUpdatePartyAdjustments,
  useDeletePartyAdjustments,
};

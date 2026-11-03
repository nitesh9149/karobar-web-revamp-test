import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  addItemWiseTax,
  archiveBusiness,
  bookClosureStatus,
  closeBook,
  createBusiness,
  deleteBusiness,
  getBusinessCategories,
  updateBusinessInfo,
} from "./services";
import { useUserStore } from "@/stores/user";
import { useShallow } from "zustand/react/shallow";
import { useBusinessStore } from "@/stores/business";
import { toast, useToast } from "@/hooks/use-toast";
import { snakeToCamelCase } from "@/utils";
import mixpanel from "@/lib/mixpanel";
import { useTranslation } from "@/lib/next-i18next";
import { useNotificationStore } from "@/stores/notification";

const businessKeys = {
  all: ["user", "business"],
  categoryLists: () => [...businessKeys.all, "list", "category"],
  categoryList: (filters) => [...businessKeys.categoryLists(), filters],
};

function useBusinessCategories() {
  return useQuery({
    queryKey: businessKeys.categoryLists(),
    queryFn: getBusinessCategories,
    staleTime: 1000 * 60 * 60,
  });
}

function useDeleteBusiness() {
  const { toast } = useToast();
  return useMutation({
    mutationFn: deleteBusiness,
    onSuccess: (data) => {
      toast({ title: data.detail });
      window.location.reload();
    },
  });
}

function useUpdateBusinessInfo({ onSuccess, onError } = {}) {
  const { toast } = useToast();
  const { t } = useTranslation();

  const [businesses, updateUserInfo] = useUserStore(
    useShallow((state) => [state.user.businesses, state.updateUserInfo]),
  );

  const updateBusinessStore = useBusinessStore(
    (state) => state.updateBusinessInfo,
  );

  return useMutation({
    mutationFn: updateBusinessInfo,
    onSuccess(data) {
      const updatedBusinessInfo = {
        name: data.name,
        profileType: data.profile_type,
        photo: data.photo,
      };

      const formattedData = snakeToCamelCase(data);

      const newBusinesses = businesses.map((business) => {
        if (business.business.idx === data.idx) {
          return {
            ...business,
            business: { ...business.business, ...updatedBusinessInfo },
          };
        }
        return business;
      });

      updateUserInfo({ businesses: newBusinesses });
      updateBusinessStore(formattedData);

      onSuccess?.(data);
      toast({
        title: t("businessInfoUpdatedSuccessfully"),
      });
    },

    onError(error) {
      onError(error);
    },
  });
}

function useCreateBusiness({ onSuccess, onError, ...options } = {}) {
  const switchBusiness = useBusinessStore((state) => state.switchBusiness);
  const setLastSeen = useNotificationStore((s) => s.setLastSeen);

  return useMutation({
    mutationFn: createBusiness,
    onSuccess(data) {
      const businesses = data.businesses;
      // The first business will always be newly created one
      const [newlyCreatedBusiness] = businesses;

      // track business creation parameters in mixpanel
      mixpanel.trackBusinessAccountCreate({
        category: newlyCreatedBusiness.business.category_title,
        profileType: newlyCreatedBusiness.business.profile_type,
      });

      setLastSeen(newlyCreatedBusiness?.business?.idx, Date.now());
      onSuccess?.(data);
      switchBusiness(newlyCreatedBusiness?.business?.idx);
    },
    onError(error) {
      toast({
        intent: "destructiveOutline",
        title: error?.response?.data?.detail ?? "Something went wrong",
      });
      onError?.(error);
    },
    ...options,
  });
}
function useCloseBook({ onSuccess, onError, ...options } = {}) {
  return useMutation({
    mutationFn: closeBook,
    onSuccess(data) {
      onSuccess?.(data);
    },
    onError(error) {
      toast({
        intent: "destructiveOutline",
        title: error?.response?.data?.detail ?? "Something went wrong",
      });
      onError?.(error);
    },
    ...options,
  });
}
function useBookClosureStatus({ idx, ...options } = {}) {
  return useQuery({
    queryKey: ["business", "book-closure-status"],
    queryFn: () => bookClosureStatus(idx),
    ...options,
  });
}
function useArchiveBusinesss({ onSuccess, onError, ...options } = {}) {
  return useMutation({
    mutationFn: archiveBusiness,
    onSuccess(data) {
      onSuccess?.(data);
    },
    onError(error) {
      toast({
        intent: "destructiveOutline",
        title: error?.response?.data?.detail ?? "Something went wrong",
      });
      onError?.(error);
    },
    ...options,
  });
}

function useAddItemWiseTax({ onSuccess, onError, ...options } = {}) {
  const { t } = useTranslation();
  const [businessIdx, fetchAndPopulateBusinessStore] = useBusinessStore(
    useShallow((state) => [
      state.business?.idx,
      state.fetchAndPopulateBusinessStore,
    ]),
  );

  return useMutation({
    mutationFn: addItemWiseTax(businessIdx),
    async onSuccess(data) {
      // tax rates live on the business meta, so refetch it to show the new rate
      await fetchAndPopulateBusinessStore();
      toast({ title: t("taxRateAddedSuccessfully") });
      onSuccess?.(data);
    },
    onError(error) {
      const detail = error?.response?.data?.detail;
      // field errors ({ detail: { tax_name: [...] } }) are shown inline by the form
      if (typeof detail !== "object" || detail === null) {
        toast({
          intent: "destructiveOutline",
          title: detail ?? t("somethingWentWrong"),
        });
      }
      onError?.(error);
    },
    ...options,
  });
}

export {
  useAddItemWiseTax,
  useCreateBusiness,
  useDeleteBusiness,
  useBusinessCategories,
  useUpdateBusinessInfo,
  useCloseBook,
  useArchiveBusinesss,
  useBookClosureStatus,
};

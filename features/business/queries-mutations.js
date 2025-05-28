import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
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
import { useRouter } from "next/router";
import { snakeToCamelCase, setBusinessCookieAndReload } from "@/utils";
import mixpanel from "@/lib/mixpanel";

const businessKeys = {
  all: ["user", "business"],
  categoryLists: () => [...businessKeys.all, "list", "category"],
  categoryList: (filters) => [...businessKeys.categoryLists(), filters],
};

function useBusinessCategories() {
  return useQuery({
    queryKey: businessKeys.categoryLists(),
    queryFn: getBusinessCategories,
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
        title: "Business Info Updated Successfully",
      });
    },

    onError(error) {
      onError(error);
    },
  });
}

function useCreateBusiness({ onSuccess, onError, ...options } = {}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const updateUserInfo = useUserStore((state) => state.updateUserInfo);
  const switchBusiness = useBusinessStore((state) => state.switchBusiness);

  return useMutation({
    mutationFn: createBusiness,
    onSuccess(data) {
      const businesses = data.businesses;
      // The first business will always be newly created one
      const newlyCreatedBusiness = businesses[0];

      // track business creation parameters in mixpanel
      mixpanel.trackBusinessAccountCreate({
        category: newlyCreatedBusiness.business.category_title,
        profileType: newlyCreatedBusiness.business.profile_type,
      });

      updateUserInfo({ businesses });

      if (router.pathname === "/account-setup") {
        switchBusiness(newlyCreatedBusiness?.business?.idx, () => {
          router.push("/");
          queryClient.removeQueries({ queryKey: ["business"] });
        });
      } else {
        setBusinessCookieAndReload(newlyCreatedBusiness?.business?.idx);
      }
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
function useCloseBook({ onSuccess, onError, ...options } = {}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const updateUserInfo = useUserStore((state) => state.updateUserInfo);
  const switchBusiness = useBusinessStore((state) => state.switchBusiness);

  return useMutation({
    mutationFn: closeBook,
    onSuccess(data) {
      // const businesses = data.businesses;
      // // The first business will always be newly created one
      // const newlyCreatedBusiness = businesses[0];

      // // track business creation parameters in mixpanel
      // mixpanel.trackBusinessAccountCreate({
      //   category: newlyCreatedBusiness.business.category_title,
      //   profileType: newlyCreatedBusiness.business.profile_type,
      // });

      // updateUserInfo({ businesses });

      // if (router.pathname === "/account-setup") {
      //   switchBusiness(newlyCreatedBusiness?.business?.idx, () => {
      //     router.push("/");
      //     queryClient.removeQueries({ queryKey: ["business"] });
      //   });
      // } else {
      //   setBusinessCookieAndReload(newlyCreatedBusiness?.business?.idx);
      // }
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

export {
  useCreateBusiness,
  useDeleteBusiness,
  useBusinessCategories,
  useUpdateBusinessInfo,
  useCloseBook,
};

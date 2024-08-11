import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  createBusiness,
  getBusinessCategories,
  getBusinessDetail,
  updateBusinessInfo,
} from "./services";
import { useUserStore } from "@/stores/user";
import { useShallow } from "zustand/react/shallow";
import { useBusinessStore } from "@/stores/business";
import { useRouter } from "next/router";

const businessKeys = {
  all: ["user", "business"],

  lists: () => [...businessKeys.all, "list"],
  infiniteLists: () => [...businessKeys.lists(), "infinite"],
  categoryLists: () => [...businessKeys.all, "category", "list"],

  list: (filters) => [...businessKeys.lists(), { filters }],
  infiniteList: (filters) => [...businessKeys.lists(), "infinite", filters],
  categoryList: (filters) => [...businessKeys.categoryLists(), filters],

  details: () => [...businessKeys.all, "detail"],
  detail: (id) => [...businessKeys.details(), id],
};

function useBusinessCategories() {
  return useQuery({
    queryKey: businessKeys.categoryLists(),
    queryFn: getBusinessCategories,
  });
}

function useBusinessDetail() {
  const businessIdx = useBusinessStore((state) => state.business.idx);
  return useQuery({
    queryKey: businessKeys.detail(businessIdx),
    queryFn: () => getBusinessDetail(businessIdx),
  });
}

// mutations

function useUpdateBusinessInfo({ onSuccess, onError }) {
  const { toast } = useToast();
  const { user, updateUserInfo } = useUserStore(
    useShallow((state) => ({
      user: state.user,
      updateUserInfo: state.updateUserInfo,
    }))
  );

  const [business, updateBusinessInfoState] = useBusinessStore(
    useShallow((state) => [state.business, state.updateBusinessInfo])
  );

  return useMutation({
    mutationFn: updateBusinessInfo,
    onSuccess(data) {
      const fieldsStoredInBusinessAndUserBackEndToFrontEndMap = {
        name: "name",
        profile_type: "profileType",
        photo: "photo",
      };

      const businessValueChanged = Object.entries(
        fieldsStoredInBusinessAndUserBackEndToFrontEndMap
      ).some(
        ([backEndKey, frontEndKey]) =>
          data[backEndKey] !== business[frontEndKey]
      );

      if (businessValueChanged) {
        const updatedBusinessInfo = {
          name: data.name,
          profileType: data.profile_type,
          photo: data.photo,
        };

        const newBusinesses = user.businesses.map((business) => {
          if (business.business.idx === data.idx) {
            return {
              ...business,
              business: { ...business.business, ...updatedBusinessInfo },
            };
          }

          return business;
        });

        updateUserInfo({
          businesses: newBusinesses,
        });

        updateBusinessInfoState({
          ...updatedBusinessInfo,
        });
      }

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
  const switchBusiness = useBusinessStore((state) => state.switchBusiness);
  const updateUserInfo = useUserStore((state) => state.updateUserInfo);

  return useMutation({
    mutationFn: createBusiness,
    onSuccess(data) {
      const businesses = data.businesses;
      const newlyCreatedBusiness = businesses[0];
      updateUserInfo(businesses);
      switchBusiness(newlyCreatedBusiness?.idx, () => {
        router.push("/");
        queryClient.removeQueries({ queryKey: ["business"] });
      });

      onSuccess?.(data);
    },
    onError(error) {
      onError?.(error);
    },
    ...options,
  });
}

export {
  useCreateBusiness,
  useBusinessCategories,
  useBusinessDetail,
  useUpdateBusinessInfo,
};

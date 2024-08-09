import { useBusiness } from "@/context/business";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation } from "@tanstack/react-query";
import {
  createBusiness,
  getBusinessCategories,
  getBusinessDetail,
  updateBusinessInfo,
} from "./services";
import { useUserStore } from "@/stores/user";
import { useShallow } from "zustand/react/shallow";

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
  const {
    business: { business },
  } = useBusiness();
  return useQuery({
    queryKey: businessKeys.detail(business.idx),
    queryFn: () => getBusinessDetail(business.idx),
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

  const { business, setBusinessInfo } = useBusiness();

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
          data[backEndKey] !== business.business[frontEndKey]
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

        setBusinessInfo({
          ...business,
          business: {
            ...business.business,
            ...updatedBusinessInfo,
          },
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
  const { setBusinessInfo } = useBusiness();
  const updateUserInfo = useUserStore((state) => state.updateUserInfo);

  return useMutation({
    mutationFn: createBusiness,
    onSuccess(data) {
      const businesses = data.businesses;
      const newlyCreatedBusiness = businesses[0];
      updateUserInfo(businesses);
      setBusinessInfo(newlyCreatedBusiness);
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

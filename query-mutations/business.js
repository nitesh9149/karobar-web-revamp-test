import { useAuth } from "@/context/auth";
import { useBusiness } from "@/context/business";
import { useToast } from "@/hooks/use-toast";
import {
  createBusiness,
  getBusinessCategories,
  getBusinessDetail,
  getBusinessList,
  updateBusinessInfo,
} from "@/services/business";
import { useQuery, useMutation } from "@tanstack/react-query";

// query
function useBusinessCategories() {
  return useQuery({
    queryKey: ["business", "categories", "list"],
    queryFn: getBusinessCategories,
  });
}

function useBusinessDetail() {
  const {
    business: { business },
  } = useBusiness();
  return useQuery({
    queryKey: ["business", "detail", business.idx],
    queryFn: () => getBusinessDetail(business.idx),
  });
}

function useBusinessList() {
  return useQuery({
    queryKey: ["business", "list"],
    queryFn: getBusinessList,
    staleTime: Infinity,
  });
}

// mutations
function useUpdateBusinessInfo({ onError }) {
  const { toast } = useToast();
  const { user, setUserInfo } = useAuth();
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

        setUserInfo({
          ...user,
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
  const { user, setUserInfo } = useAuth();
  const { setBusinessInfo } = useBusiness();

  return useMutation({
    mutationFn: createBusiness,
    onSuccess(data) {
      const businesses = data.businesses;
      const newlyCreatedBusiness = businesses[0];
      setUserInfo({ ...user, businesses });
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
  useBusinessList,
  useBusinessDetail,
  useUpdateBusinessInfo,
};

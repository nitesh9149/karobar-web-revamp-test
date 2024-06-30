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
  return useMutation({
    mutationFn: updateBusinessInfo,
    onSuccess(data) {
      console.log({ data });
      toast({
        title: "Business Info Updated Successfully",
      });
    },
    onError(error) {
      console.log({ error });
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

import { useAuth } from "@/context/auth";
import { useBusiness } from "@/context/business";
import { useToast } from "@/hooks/use-toast";
import {
  createBusiness,
  getAllBusinessAccounts,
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
  const { business } = useBusiness();
  return useQuery({
    queryKey: ["business", "detail", business.business.idx],
    queryFn: getBusinessDetail(business.business.idx),
  });
}

function useBusinessList() {
  return useQuery({
    queryKey: ["business", "list"],
    queryFn: getBusinessList,
    staleTime: Infinity,
  });
}

function useAllBusinessAccounts() {
  return useQuery({
    queryKey: ["business", "accounts", "all"],
    queryFn: getAllBusinessAccounts,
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
  const { toast } = useToast();
  return useMutation({
    mutationFn: createBusiness,
    onSuccess(data) {
      console.log({ data });
      setUserInfo({
        ...user,
        businesses: data.businesses,
      });
      toast({ title: "Business Created Successfully" });
      onSuccess?.(data);
    },
    onError(error) {
      onError?.(error);
      console.log("error is inside onError", error);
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
  useAllBusinessAccounts,
};

import { useAuth } from "@/context/auth";
import { useToast } from "@/hooks/use-toast";
import {
  createBusiness,
  getBusinessCategories,
  getBusinessList,
} from "@/services/business";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
// query

function useBusinessCategories() {
  return useQuery({
    queryKey: ["business", "categories", "list"],
    queryFn: getBusinessCategories,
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
function useCreateBusiness({ onSuccess, onError, ...options } = {}) {
  const { user, setUserInfo } = useAuth();
  const { toast } = useToast();
  return useMutation({
    mutationFn: createBusiness,
    onSuccess(data) {
      setUserInfo({
        ...user,
        businesses: [
          ...user.businesses,
          { role: "admin", business: data, permissions: [] },
        ],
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

export { useCreateBusiness, useBusinessCategories, useBusinessList };

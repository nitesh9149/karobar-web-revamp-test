import { useRouter } from "next/router";
import {
  createStaff,
  deleteStaff,
  getInvitationDetail,
  getPermissions,
  getStaffDetail,
  getStaffs,
  handleStaffInvitation,
  handleStaffLeave,
  updateStaff,
} from "./services";
import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useUserStore } from "@/stores/user";
import { setBusinessCookieAndReload } from "@/utils";
import { useBusinessStore } from "@/stores/business";
import { getOS } from "@/hooks/use-os";
import mixpanel from "@/lib/mixpanel";
import { useLanguage } from "@/hooks/use-language";

function useInfiniteStaffs() {
  return useInfiniteQuery({
    initialPageParam: 1,
    queryKey: ["business", "staffs", "infinite", "list"],
    getNextPageParam(lastPage, allPages) {
      return lastPage.next ? allPages.length + 1 : undefined;
    },
    placeholderData: keepPreviousData,
    queryFn: getStaffs(),
  });
}

function useStaffDetail(idx, options) {
  return useQuery({
    queryKey: ["business", "staffs", "detail"],
    queryFn: getStaffDetail(idx),
    ...options,
  });
}

function usePermissions() {
  const userLanguage = useLanguage();
  const params = { language: userLanguage[0]?.languageCode };
  return useQuery({
    queryKey: ["business", "staffs", "permissions"],
    queryFn: getPermissions(params),
  });
}

function useCreateOrUpdateStaff({ isEditMode = false, onSuccess, onError }) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: isEditMode ? updateStaff : createStaff,

    onSuccess(data) {
      if (!isEditMode) {
        mixpanel.trackStaffAddSuccess();
      }

      queryClient.invalidateQueries({
        queryKey: ["business", "staffs", "infinite", "list"],
      });
      onSuccess?.(data);
    },
    onError(errorResponse) {
      onError(errorResponse);
    },
  });
}

function useDeleteStaff({ onSuccess, ...options }) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteStaff,
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: ["business", "staffs", "infinite", "list"],
      });
      onSuccess?.(data);
    },
    ...options,
  });
}

// This is not tied to a particular business So
// It will not have business as key in queryKey
function useInvitationDetail() {
  const router = useRouter();
  const code = router.query.invitationCode || router.query.code;

  return useQuery({
    queryKey: ["invitation", "detail", code],
    queryFn: () => getInvitationDetail(code),
    enabled: Boolean(code),
    staleTime: Infinity,
  });
}

function useHandleStaffInvitation(
  status,
  { onSuccess, onError, ...options } = {},
) {
  const router = useRouter();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const invitationCode = router.query.code || router.query.invitationCode;
  const switchBusiness = useBusinessStore((state) => state.switchBusiness);
  const updateUserInfo = useUserStore((state) => state.updateUserInfo);

  return useMutation({
    mutationFn: (data) =>
      handleStaffInvitation({ invitation_code: invitationCode }, data),
    onSuccess: (data) => {
      mixpanel.trackInvitationStatus({ action: status });

      if (status === "accepted") {
        const userDetails = data.user_details;
        const businesses = userDetails.businesses;

        // The first business will always be newly created one
        const newlyCreatedBusiness = businesses[0];
        updateUserInfo(userDetails);

        if (router.route === "/invitation/[code]") {
          const os = getOS();

          switchBusiness(newlyCreatedBusiness?.business?.idx, () => {
            if (os === "android" || os === "ios") {
              router.replace("/mobile-invitation");
            } else {
              router.replace("/");
            }
            queryClient.removeQueries({ queryKey: ["business"] });
          });
        } else {
          setBusinessCookieAndReload(newlyCreatedBusiness?.business?.idx);
        }
      }
      onSuccess?.(data);
    },

    onError: (error) => {
      const errorObj = error.response?.data;

      toast({
        intent: "destructiveOutline",
        title:
          errorObj?.detail?.user?.[0] ??
          errorObj?.detail ??
          "Something went wrong!!",
      });

      onError(error);
    },
    ...options,
  });
}

function useHandleStaffLeave() {
  const { toast } = useToast();

  return useMutation({
    mutationFn: handleStaffLeave,
    onError: (error) => {
      toast({
        intent: "destructiveOutline",
        title: error?.response?.data?.detail ?? "Something went wrong",
      });
    },

    onSuccess: (data) => {
      // middleware will handle rest of the part
      window.location.reload();
      toast({
        title: data?.detail ?? "Left the business successfully",
      });
    },
  });
}

export {
  useInvitationDetail,
  useCreateOrUpdateStaff,
  useInfiniteStaffs,
  usePermissions,
  useDeleteStaff,
  useStaffDetail,
  useHandleStaffLeave,
  useHandleStaffInvitation,
};

import { useBusinessStore } from "@/stores/business";

export function useStaffPermissionCheck(permission) {
  const permissionsList = useBusinessStore((state) => state.permissions);
  return permissionsList.includes(permission);
}

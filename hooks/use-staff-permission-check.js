import { useBusinessStore } from "@/stores/business";

// permission could be a string or list of string
// When passed list of string It will return true if one of the permission exist
export function useStaffPermissionCheck(permission) {
  const permissionsList = useBusinessStore((state) => state.permissions);

  // since we are using this hook inside of protected.js.
  // we need to optionally check if the permission exist or not
  // The Reason for optionally checking is protected.js willn't have business/user data available
  // when it get's rendered
  if (typeof permission === "string") {
    return permissionsList?.includes(permission);
  } else if (Array.isArray(permission)) {
    return permission.some((p) => permissionsList?.includes(p));
  }
}

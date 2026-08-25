import { useBusinessStore } from "@/stores/business";

export function useStaffPermissionCheck(permission: string | string[]) {
  const permissionsList = useBusinessStore((state) => state.permissions);

  // since we are using this hook inside of protected.js.

  // we need to optionally check if the permission exist or not
  // The Reason for optionally checking is protected.js willn't have business/user
  // data available when it get's rendered
  if (typeof permission === "string") {
    return permissionsList?.includes(permission);
  } else if (Array.isArray(permission)) {
    return permission.some((p) => permissionsList?.includes(p));
  }
}

// Staff carrying this permission are pinned to the default (today's) date on
// every transaction form — sales, purchase, returns, quotation, payments,
// income/expense, and the balance/stock adjustments. Feed it to a DatePicker's
// `notPermittedToUse` so the trigger toasts instead of opening the calendar.
export function useIsTransactionDateLocked() {
  return useStaffPermissionCheck("lock_transaction_date");
}

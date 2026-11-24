import { useBusinessStore } from "@/stores/business";
import { useRemoteFeatureEnabled } from "./use-remote-feature-flag";

/**
 * Whether new sales and purchase orders may be created, per the transaction
 * setting and the `sales_purchase_order` remote feature flag.
 *
 * Turning either off only stops creation — orders that already exist stay
 * visible and editable, can still be converted, and none of their data is
 * touched.
 */
export function useSalesPurchaseOrderEnabled() {
  const isRemoteEnabled = useRemoteFeatureEnabled("sales_purchase_order");

  const isSettingEnabled = useBusinessStore(
    (state: any) =>
      state.settings?.transactionSettings?.enableSalesPurchaseOrder ?? false,
  );

  return isRemoteEnabled && isSettingEnabled;
}

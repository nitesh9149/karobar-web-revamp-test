import { useBusinessStore } from "@/stores/business";

/**
 * Whether new sales and purchase orders may be created, per the transaction
 * setting.
 *
 * Turning the setting off only stops creation — orders that already exist stay
 * visible and editable, can still be converted, and none of their data is
 * touched.
 */
export function useSalesPurchaseOrderEnabled() {
  return useBusinessStore(
    (state: any) =>
      state.settings?.transactionSettings?.enableSalesPurchaseOrder ?? false,
  );
}

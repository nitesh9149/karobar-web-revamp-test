import { useBusinessStore } from "@/stores/business";

/**
 * Whether new delivery notes may be created, per the transaction setting.
 *
 * Turning the setting off only stops creation — delivery notes that already
 * exist stay visible and editable, and none of their data is touched.
 */
export function useDeliveryNoteEnabled() {
  return useBusinessStore(
    (state: any) =>
      state.settings?.transactionSettings?.enableDeliveryNote ?? false,
  );
}

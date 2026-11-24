import { useBusinessStore } from "@/stores/business";
import { useRemoteFeatureEnabled } from "./use-remote-feature-flag";

/**
 * Whether new delivery notes may be created, per the transaction setting and
 * the `delivery_note` remote feature flag.
 *
 * Turning either off only stops creation — delivery notes that already exist
 * stay visible and editable, and none of their data is touched.
 */
export function useDeliveryNoteEnabled() {
  const isRemoteEnabled = useRemoteFeatureEnabled("delivery_note");

  const isSettingEnabled = useBusinessStore(
    (state: any) =>
      state.settings?.transactionSettings?.enableDeliveryNote ?? false,
  );

  return isRemoteEnabled && isSettingEnabled;
}

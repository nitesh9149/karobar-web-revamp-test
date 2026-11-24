import { useBusinessStore } from "@/stores/business";
import { useRemoteFeatureEnabled } from "./use-remote-feature-flag";

/**
 * Whether item-wise tax is in effect, per the inventory setting and the
 * `item_wise_tax` remote feature flag.
 *
 * With the remote flag off, everything behaves exactly as if the business had
 * turned the setting off. Always read item-wise tax through this hook rather
 * than straight off `settings.inventorySettings.itemWiseTax`.
 */
export function useItemWiseTaxEnabled() {
  const isRemoteEnabled = useRemoteFeatureEnabled("item_wise_tax");

  const isSettingEnabled = useBusinessStore(
    (state: any) => !!state.settings?.inventorySettings?.itemWiseTax,
  );

  return isRemoteEnabled && isSettingEnabled;
}

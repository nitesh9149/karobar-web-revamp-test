import { useFirebaseRemoteConfigCountryWise } from "./use-firestore";

/**
 * Features that can be switched on/off per country from the `feature_flags`
 * list of the Firebase remote config. Extend this union when a new flag is
 * added to the config.
 */
export type RemoteFeature =
  | "connect_ips"
  | "bill_gallery"
  | "notebook"
  | "photo_in_adjust_balance"
  | "delivery_note"
  | "sales_purchase_order"
  | "party_in_expense"
  | "item_wise_tax";

export interface RemoteFeatureFlag {
  feature: RemoteFeature;
  enabled: boolean;
  /** minimum Android app version that supports the feature */
  android?: string;
  /** minimum iOS app version that supports the feature */
  ios?: string;
}

export interface RemoteConfig {
  feature_flags?: RemoteFeatureFlag[];
  maintenance?: { status?: boolean };
}

export function useRemoteFeatureFlags() {
  const { data, loading, error } =
    useFirebaseRemoteConfigCountryWise<RemoteConfig>();

  const featureFlags = Array.isArray(data?.feature_flags)
    ? data.feature_flags
    : [];

  return { featureFlags, loading, error };
}

/**
 * Whether a feature is switched on in the remote config for the user's
 * country.
 *
 * A feature is on only when its flag is listed with `enabled: true`. When the
 * country has no config, the feature is not listed, or the request fails, the
 * feature stays hidden — not every country carries every key.
 *
 * It also reads `false` while the config is loading, so `ProtectedLayout`
 * holds the page until the config has settled; nothing behind it ever sees
 * that interim value.
 *
 * This sits on top of the app's own gates (business settings, region flags,
 * staff permissions), never in place of them.
 */
export function useRemoteFeatureEnabled(feature: RemoteFeature): boolean {
  const { featureFlags } = useRemoteFeatureFlags();

  const flag = featureFlags.find((item) => item?.feature === feature);

  return flag?.enabled === true;
}

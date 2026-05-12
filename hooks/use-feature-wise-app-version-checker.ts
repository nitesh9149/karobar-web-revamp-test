import { useUserStore } from "@/stores/user";
import { useFirebaseRemoteConfigCountryWise } from "./use-firestore";

interface FirebaseRemoteConfig {
  feature_flags?: Record<string, unknown>;
}

type featuresUnionType =
  | "bill_gallery"
  | "connect_ips"
  | "notebook"
  | "photo_in_adjust_balance"; // Extend this union type with possible feature names

interface UseFeatureWiseAppVersionCheckerProps {
  features: featuresUnionType[];
}

/**
 * Compares two semver-like version strings (e.g. "1.2.3").
 * Returns -1 if a < b, 1 if a > b, 0 if equal.
 */
function compareVersions(a: string, b: string): number {
  const partsA = a.split(".").map(Number);
  const partsB = b.split(".").map(Number);
  const len = Math.max(partsA.length, partsB.length);
  for (let i = 0; i < len; i++) {
    const numA = partsA[i] || 0;
    const numB = partsB[i] || 0;
    if (numA < numB) return -1;
    if (numA > numB) return 1;
  }
  return 0;
}

const useFeatureWiseAppVersionChecker = ({
  features,
}: UseFeatureWiseAppVersionCheckerProps) => {
  const {
    data: config,
    loading,
    error,
  } = useFirebaseRemoteConfigCountryWise() as {
    data: FirebaseRemoteConfig | null;
    loading: boolean;
    error: unknown;
  };

  const user = useUserStore((state) => state.user);

  const osType = user?.osType?.toLowerCase();
  const appVersion = user?.appVersion;
  const staffs = (user?.staffs ?? []) as Array<{
    idx?: string;
    user?: string | null;
    platform?: string | null;
    version?: string | null;
  }>;

  const feature_flags = config?.feature_flags as unknown as Array<{
    feature: featuresUnionType;
    enabled: boolean;
    android?: string;
    ios?: string;
  }>;

  /**
   * Returns true when the given (platform, version) pair is below the
   * required version configured for the feature.
   */
  function isBelowRequired(
    platform: string | null | undefined,
    version: string | null | undefined,
    flag: { android?: string; ios?: string },
  ): boolean {
    if (!platform || !version) return false;
    const normalizedPlatform = platform.toLowerCase();
    if (normalizedPlatform === "android" && flag.android) {
      return compareVersions(version, flag.android) < 0;
    }
    if (normalizedPlatform === "ios" && flag.ios) {
      return compareVersions(version, flag.ios) < 0;
    }
    return false;
  }

  const updateRequiredForFeatures = features.reduce(
    (acc, feature) => {
      let isUpdateRequired = false;
      const appVersionOfFeature = feature_flags?.find(
        (flag) => flag.feature === feature,
      );

      if (appVersionOfFeature) {
        // Check the current logged-in user's app version
        if (appVersion) {
          isUpdateRequired = isBelowRequired(
            osType,
            appVersion,
            appVersionOfFeature,
          );
        }

        // If still not flagged, check every staff. If at least one staff has
        // a version lower than the required version for their platform, the
        // update is required.
        if (!isUpdateRequired && staffs.length > 0) {
          isUpdateRequired = staffs.some((staff) =>
            isBelowRequired(staff.platform, staff.version, appVersionOfFeature),
          );
        }
      }
      // Convert snake_case feature name to camelCase for the key in the result object
      const camelCaseKey = feature.replace(/_([a-z])/g, (_, c) =>
        c.toUpperCase(),
      );
      acc[camelCaseKey] = isUpdateRequired;
      return acc;
    },
    {} as Record<string, boolean>,
  );

  return { updateRequiredForFeatures, loading, error };
};

export default useFeatureWiseAppVersionChecker;

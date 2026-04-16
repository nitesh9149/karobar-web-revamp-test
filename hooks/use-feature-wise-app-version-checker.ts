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

  const feature_flags = config?.feature_flags as unknown as Array<{
    feature: featuresUnionType;
    enabled: boolean;
    android?: string;
    ios?: string;
  }>;

  const updateRequiredForFeatures = features.reduce(
    (acc, feature) => {
      let isUpdateRequired = false;
      const appVersionOfFeature = feature_flags?.find(
        (flag) => flag.feature === feature,
      );

      if (appVersionOfFeature && appVersion) {
        if (osType === "android" && appVersionOfFeature.android) {
          isUpdateRequired =
            compareVersions(appVersion, appVersionOfFeature.android) < 0;
        }

        if (osType === "ios" && appVersionOfFeature.ios) {
          isUpdateRequired =
            compareVersions(appVersion, appVersionOfFeature.ios) < 0;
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

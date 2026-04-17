import { useState, useEffect, useCallback } from "react";
import {
  getFirebaseRemoteConfig,
  fetchAndActivate,
  getValue,
} from "@/lib/firebase";
import { useUserCountry } from "./use-user-country";

interface RemoteConfigState<T> {
  data: T | null;
  loading: boolean;
  error: Error | null;
}

const DEFAULT_PARAM_KEY = process.env.NEXT_PUBLIC_FIREBASE_PARAM_KEY || "";

export function useFirebaseRemoteConfigCountryWise<T = unknown>(
  parameterKey: string = DEFAULT_PARAM_KEY,
) {
  const [state, setState] = useState<RemoteConfigState<T>>({
    data: null,
    loading: true,
    error: null,
  });

  const country = useUserCountry();
  const countryName = country?.name.toLowerCase() || "default";

  const refetch = useCallback(() => {
    const remoteConfig = getFirebaseRemoteConfig();
    if (!remoteConfig) {
      setState({
        data: null,
        loading: false,
        error: new Error("Remote Config is only available on the client"),
      });
      return;
    }

    setState((prev) => ({ ...prev, loading: true, error: null }));

    fetchAndActivate(remoteConfig)
      .then(() => {
        const value = getValue(remoteConfig, parameterKey).asString();
        try {
          const parsed = JSON.parse(value);
          const regionConfig = Array.isArray(parsed)
            ? (parsed.find(
                (item: { region?: string }) =>
                  item.region?.toLowerCase() === countryName,
              ) ?? null)
            : parsed;
          setState({ data: regionConfig as T, loading: false, error: null });
        } catch {
          setState({
            data: value as unknown as T,
            loading: false,
            error: null,
          });
        }
      })
      .catch((error: Error) => {
        setState({ data: null, loading: false, error });
      });
  }, [parameterKey, countryName]);

  useEffect(() => {
    refetch();
  }, [refetch]);

  return { ...state, refetch };
}

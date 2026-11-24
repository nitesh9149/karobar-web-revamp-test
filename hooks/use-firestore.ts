import { useQuery } from "@tanstack/react-query";
import { useUserCountry } from "./use-user-country";

// ProtectedLayout waits for the config, so a hung request must not hold the
// app; on timeout the query errors and remote-flagged features stay hidden
const REMOTE_CONFIG_TIMEOUT_MS = 8000;

async function fetchRemoteConfig<T>(countryName: string): Promise<T> {
  const controller = new AbortController();
  const timeoutId = setTimeout(
    () => controller.abort(),
    REMOTE_CONFIG_TIMEOUT_MS,
  );

  try {
    const res = await fetch(
      `/api/firebase?country=${encodeURIComponent(countryName)}`,
      { signal: controller.signal },
    );
    if (!res.ok) throw new Error(`Request failed: ${res.status}`);
    const json = await res.json();
    return json.data as T;
  } finally {
    clearTimeout(timeoutId);
  }
}

export function useFirebaseRemoteConfigCountryWise<T = unknown>() {
  const country = useUserCountry();
  const countryName = country?.name.toLowerCase() || "default";

  const { data, isLoading, error, refetch } = useQuery<T, Error>({
    queryKey: ["firebase-remote-config", countryName],
    queryFn: () => fetchRemoteConfig<T>(countryName),
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });

  return { data: data ?? null, loading: isLoading, error, refetch };
}

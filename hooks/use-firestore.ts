import { useQuery } from "@tanstack/react-query";
import { useUserCountry } from "./use-user-country";

async function fetchRemoteConfig<T>(countryName: string): Promise<T> {
  const res = await fetch(
    `/api/firebase?country=${encodeURIComponent(countryName)}`,
  );
  if (!res.ok) throw new Error(`Request failed: ${res.status}`);
  const json = await res.json();
  return json.data as T;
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

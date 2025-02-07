import { useUserStore } from "@/stores/user";

// Wrapper around useUserStore for accessing
// privacyMode much more effeciently
export function usePrivacyMode() {
  return useUserStore((state) => state.preferences.privacyMode);
}

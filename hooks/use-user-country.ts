import { REGION } from "@/config/region";
import { useUserStore } from "@/stores/user";

function useUserCountry() {
  const user = useUserStore((state) => state.user);

  return REGION.countries.find(
    (country) => country.code === user?.country?.code,
  );
}

export { useUserCountry };

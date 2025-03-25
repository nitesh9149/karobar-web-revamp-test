import { useUserStore } from "@/stores/user";
import { Country, region } from "@/config/region";

function useUserCountry() {
  const user = useUserStore((state) => state.user);

  return region.countries.find(
    (country) => country.code === user?.country?.code,
  ) as Country;
}

export { useUserCountry };

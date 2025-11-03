import { useUserStore } from "@/stores/user";
import { region } from "@/config/region";

function useUserCountry() {
  const user = useUserStore((state) => state.user);

  const country =
    region.countries.find((country) => country.code === user?.country?.code) ??
    region.defaultCountry;

  return country;
}

export { useUserCountry };

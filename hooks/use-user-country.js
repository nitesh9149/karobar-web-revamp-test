import { REGION } from "@/config/region";
import { useAuth } from "@/context/auth";

function useUserCountry() {
  const { user } = useAuth();
  return REGION.countries.find(
    (country) => country.code === user?.country?.code
  );
}

export { useUserCountry };

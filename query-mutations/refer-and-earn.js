import { useBusiness } from "@/context/business";
import { getReferAndEarn } from "@/services/refer-and-earn";
import { useQuery } from "@tanstack/react-query";

function useReferAndEarn() {
  const {
    business: { business },
  } = useBusiness();
  return useQuery({
    queryKey: ["refer-earn-list", business.idx],
    queryFn: getReferAndEarn(),
  });
}
export { useReferAndEarn };

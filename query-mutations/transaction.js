import { useBusiness } from "@/context/business";
import { getTransactions } from "@/services/transaction";
import { useQuery } from "@tanstack/react-query";

// queries
function useTransactions(params) {
  const {
    business: { business },
  } = useBusiness();
  return useQuery({
    queryKey: ["transactions", "list", business.idx, params],
    queryFn: getTransactions(params),
  });
}

export { useTransactions };

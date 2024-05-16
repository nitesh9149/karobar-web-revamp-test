import { useBusiness } from "@/context/business";
import { getTransactions } from "@/services/transaction";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

// queries
function useTransactions(params) {
  const {
    business: { business },
  } = useBusiness();
  return useQuery({
    queryKey: ["transactions", "list", business.idx, params],
    queryFn: getTransactions(params),
    placeholderData: keepPreviousData,
  });
}

export { useTransactions };

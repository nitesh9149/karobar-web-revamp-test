import { useBusiness } from "@/context/business";
import { getFaqs } from "@/services/support";
import { useQuery } from "@tanstack/react-query";

function useFaqs(params) {
  const {
    business: { business },
  } = useBusiness();
  return useQuery({
    queryKey: ["faqs", business.idx, params],
    queryFn: getFaqs(params),
  });
}
export { useFaqs };

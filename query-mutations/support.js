import { useBusiness } from "@/context/business";
import { getFaqs, getFaqsCategories } from "@/services/support";
import { useQuery } from "@tanstack/react-query";

function useFaqs(params = {}) {
  params.country = "np";
  params.platform = "web";
  params.language = "english";
  const {
    business: { business },
  } = useBusiness();
  return useQuery({
    queryKey: ["faqs", business.idx, params],
    queryFn: getFaqs(params),
  });
}
function useFaqsCategories(params = {}) {
  params.country = "np";
  params.platform = "web";
  params.language = "english";
  const {
    business: { business },
  } = useBusiness();
  return useQuery({
    queryKey: ["faq-categories", business.idx, params],
    queryFn: getFaqsCategories(params),
  });
}
export { useFaqs, useFaqsCategories };

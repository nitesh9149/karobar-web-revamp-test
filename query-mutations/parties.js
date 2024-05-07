import { getPartyCategories } from "@/services/parties";
import { useQuery } from "@tanstack/react-query";

function usePartyCategories() {
  return useQuery({
    queryKey: ["party-category", "list"],
    queryFn: getPartyCategories,
  });
}

export { usePartyCategories };

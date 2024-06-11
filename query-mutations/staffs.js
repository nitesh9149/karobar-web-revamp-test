import { useBusiness } from "@/context/business";
import { getStaffList } from "@/services/staffs";
import { useQuery } from "@tanstack/react-query";

function useStaffList() {
  const business = useBusiness();
  return useQuery({
    queryKey: ["staff", "list", business.business.idx],
    queryFn: getStaffList,
  });
}

export { useStaffList };

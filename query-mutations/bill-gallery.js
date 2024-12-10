import { getBillGallery, getBillGalleryDetail } from "@/services/bill-gallery";
import {
  keepPreviousData,
  useInfiniteQuery,
  useQuery,
} from "@tanstack/react-query";

function useInfiniteBillGallery(params = {}) {
  return useInfiniteQuery({
    initialPageParam: 1,
    queryKey: ["bill-gallery", "list", "infinite", params],
    getNextPageParam(lastPage, allPages) {
      return lastPage.next ? allPages.length + 1 : undefined;
    },
    placeholderData: keepPreviousData,
    queryFn: getBillGallery(params),
  });
}

function useBillGaleryDetail(idx) {
  return useQuery({
    queryKey: ["bill-gallery", "detail", idx],
    queryFn: getBillGalleryDetail(idx),
  });
}

export { useInfiniteBillGallery, useBillGaleryDetail };

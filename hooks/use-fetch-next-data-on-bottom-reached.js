import { useCallback, useRef } from "react";

function useFetchNextDataOnBottomReached({
  fetchNextPage,
  isFetching,
  totalDbRowCount,
  totalFetchedCount,
}) {
  const scrollableContainerRef = useRef(null);

  const fetchMoreOnBottomReached = useCallback(
    (event) => {
      const element = event?.target;

      if (
        element &&
        bottomReached(element) &&
        !isFetching &&
        totalFetchedCount < totalDbRowCount
      ) {
        fetchNextPage();
      }
    },
    [fetchNextPage, isFetching, totalDbRowCount, totalFetchedCount]
  );

  // useEffect(() => {
  //   fetchMoreOnBottomReached(scrollableContainerRef.current);
  // }, [fetchMoreOnBottomReached]);

  return [scrollableContainerRef, fetchMoreOnBottomReached];
}

export { useFetchNextDataOnBottomReached };

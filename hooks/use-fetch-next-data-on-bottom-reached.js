import { useCallback, useRef } from "react";

function bottomReached(element, offset = 200) {
  return (
    element.scrollHeight - element.scrollTop - element.clientHeight < offset
  );
}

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

      console.log({
        element,
        bottomReached: bottomReached(element),
        isFetching,
        totalFetchedCount,
        totalDbRowCount,
      });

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

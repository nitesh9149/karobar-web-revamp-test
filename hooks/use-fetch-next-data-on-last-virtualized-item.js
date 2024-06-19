import { useEffect } from "react";

function useFetchNextDataOnLastVirtualizedItem({
  items,
  hasNextPage,
  fetchNextPage,
  isFetchingNextPage,
  totalFetchedCount,
}) {
  useEffect(() => {
    const lastItem = items.at(-1);

    if (!lastItem) {
      return;
    }

    if (
      lastItem.index >= totalFetchedCount - 1 &&
      hasNextPage &&
      !isFetchingNextPage
    ) {
      fetchNextPage();
    }
  }, [
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
    totalFetchedCount,
    items,
  ]);
}

export { useFetchNextDataOnLastVirtualizedItem };

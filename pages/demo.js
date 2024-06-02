import { AccountCardSkeleton } from "@/components/manage-account/account-card";
import { useInfiniteQuery } from "@tanstack/react-query";
import { useVirtualizer } from "@tanstack/react-virtual";
import { useEffect, useRef } from "react";

async function fetchServerPage(limit, offset) {
  console.log("fetching Next");
  const rows = new Array(limit)
    .fill(0)
    .map((e, i) => `Async loaded row #${i + offset * limit}`);
  await new Promise((r) => setTimeout(r, 500));
  return { rows, nextOffset: offset + 1 };
}

export default function DemoPage() {
  return (
    <section className="h-screen overflow-y-auto space-y-6">
      {/* <FixedVirtualizedItemHeight /> */}
      <DynamicVirtualizedItemHeight />
    </section>
  );
}

function FixedVirtualizedItemHeight() {
  const parentRef = useRef();

  const { data, hasNextPage, isLoading, isFetchingNextPage, fetchNextPage } =
    useInfiniteQuery({
      queryKey: ["projects"],
      initialPageParam: 0,
      queryFn: (ctx) => fetchServerPage(10, ctx.pageParam),
      getNextPageParam: (_lastPage, allPages) => allPages.length,
    });

  const allRows = data?.pages?.flatMap((page) => page.rows) ?? [];

  const virtualizer = useVirtualizer({
    count: hasNextPage ? allRows.length + 1 : allRows.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 50,
  });

  const items = virtualizer.getVirtualItems();

  useEffect(() => {
    const [lastItem] = [...items].reverse();

    if (!lastItem) {
      return;
    }

    if (
      lastItem.index >= allRows.length - 1 &&
      hasNextPage &&
      !isFetchingNextPage
    ) {
      fetchNextPage();
    }
  }, [hasNextPage, allRows.length, isFetchingNextPage, items, fetchNextPage]);

  return (
    <div>
      <h2>Fixed Height</h2>
      <div ref={parentRef} className="w-full overflow-y-auto h-[400px]">
        {isLoading && <AccountCardSkeleton />}
        <div
          className="relative w-full"
          style={{ height: `${virtualizer.getTotalSize()}px` }}
        >
          {items.map((virtualRow) => {
            const isLoaderRow = virtualRow.index > allRows.length - 1;
            const row = allRows[virtualRow.index];
            return (
              <div
                key={virtualRow.index}
                className={
                  virtualRow.index % 2 === 0
                    ? "bg-fill-primary"
                    : "bg-fill-secondary"
                }
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  width: "100%",
                  height: `${virtualRow.size}px`,
                  transform: `translateY(${virtualRow.start}px)`,
                }}
              >
                {isLoaderRow ? "loading..." : row}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function DynamicVirtualizedItemHeight() {
  const parentRef = useRef();

  const { data, hasNextPage, isFetchingNextPage, fetchNextPage } =
    useInfiniteQuery({
      queryKey: ["projects"],
      initialPageParam: 0,
      queryFn: (ctx) => fetchServerPage(10, ctx.pageParam),
      getNextPageParam: (_lastPage, allPages) => allPages.length,
    });

  const allRows = data?.pages?.flatMap((page) => page.rows) ?? [];

  const virtualizer = useVirtualizer({
    count: allRows.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 5,
  });

  const items = virtualizer.getVirtualItems();

  useEffect(() => {
    const [lastItem] = [...items].reverse();

    if (!lastItem) {
      return;
    }

    if (
      lastItem.index >= allRows.length - 1 &&
      hasNextPage &&
      !isFetchingNextPage
    ) {
      fetchNextPage();
    }
  }, [hasNextPage, allRows.length, isFetchingNextPage, items, fetchNextPage]);

  return (
    <div>
      <h2>Dynamic Height ({allRows.length ?? 0})</h2>

      <div ref={parentRef} className="w-full h-[400px] overflow-y-auto">
        <div
          style={{ height: virtualizer.getTotalSize() }}
          className="w-full relative"
        >
          <div
            className="absolute top-0 w-full left-0"
            style={{ transform: `translateY(${items[0]?.start ?? 0}px)` }}
          >
            {items.map((virtualRow) => {
              return (
                <div
                  key={virtualRow.key}
                  ref={virtualizer.measureElement}
                  className={
                    virtualRow.index % 2 === 0
                      ? "bg-fill-primary"
                      : "bg-fill-secondary"
                  }
                >
                  <p>
                    Lorem
                    {/* ipsum dolor, sit amet consectetur adipisicing elit.
                    Modi facere ad illum aut asperiores, doloribus magnam quos
                    eaque sapiente ab commodi ipsum ullam! Quae nulla nihil,
                    libero natus expedita aliquam!k Lorem ipsum dolor sit amet
                    consectetur adipisicing elit. Incidunt odio harum, nesciunt
                    a nemo eius. In earum esse quis sunt nihil nulla,
                    perspiciatis, praesentium nam aperiam, magni magnam cumque
                    odit! */}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

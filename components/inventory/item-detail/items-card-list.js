import React, { useEffect, useRef } from "react";
import { useInView } from "react-intersection-observer";

function ItemsCardList({ children, hasNextPage, fetchNextPage }) {
  const containerRef = useRef();
  const { ref, inView } = useInView({
    rootMargin: "0px 0px 200px 0px",
    root: containerRef.current,
  });

  useEffect(() => {
    if (hasNextPage && inView) {
      fetchNextPage();
    }
  }, [fetchNextPage, hasNextPage, inView]);

  return (
    <ul
      ref={containerRef}
      className="mr-1 min-h-0 overflow-y-auto scrollbar-thin flex-1"
    >
      {children}
      <div ref={ref} />
    </ul>
  );
}

export { ItemsCardList };

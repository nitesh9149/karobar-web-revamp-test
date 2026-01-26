import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

export function TablePagination({
  currentPage = 1,
  totalPages = 1,
  onPageChange = (p0: number) => {},
  maxVisiblePages = 5,
  isFetching = false,
}) {
  const paginationClassName = "text-default hover:text-default";
  const paginationActiveClassName =
    "bg-background hover:bg-background text-default border border-soft";

  const handlePrevious = () => {
    if (currentPage > 1 && !isFetching) {
      onPageChange(currentPage - 1);
    }
  };

  const handleNext = () => {
    if (currentPage < totalPages && !isFetching) {
      onPageChange(currentPage + 1);
    }
  };

  const handlePageClick = (page) => {
    if (!isFetching) {
      onPageChange(page);
    }
  };

  // Generate page numbers to display
  const getPageNumbers = () => {
    const pages: (number | null)[] = [];
    let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

    // Adjust start if we're near the end
    if (endPage - startPage < maxVisiblePages - 1) {
      startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }

    // Add first pages if not visible
    if (startPage > 1) {
      pages.push(1);
      if (startPage > 2) {
        pages.push(null); // null represents ellipsis
      }
    }

    // Add visible page numbers
    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }

    // Add last pages if not visible
    if (endPage < totalPages) {
      if (endPage < totalPages - 1) {
        pages.push(null); // null represents ellipsis
      }
      pages.push(totalPages);
    }

    return pages;
  };

  if (totalPages <= 1) {
    return null;
  }

  const pageNumbers = getPageNumbers();

  return (
    <Pagination>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious
            intent={"ghost"}
            className="text-default hover:text-default hover:bg-tertiary"
            onClick={handlePrevious}
            disabled={currentPage === 1 || isFetching}
          />
        </PaginationItem>

        {pageNumbers.map((page, idx) =>
          page === null ? (
            <PaginationItem key={`ellipsis-${idx}`}>
              <PaginationEllipsis />
            </PaginationItem>
          ) : (
            <PaginationItem key={page}>
              <PaginationLink
                intent={"ghost"}
                className={paginationClassName}
                isActiveClassName={paginationActiveClassName}
                isActive={page === currentPage}
                onClick={() => handlePageClick(page)}
                disabled={isFetching}
              >
                {page}
              </PaginationLink>
            </PaginationItem>
          ),
        )}

        <PaginationItem>
          <PaginationNext
            intent={"ghost"}
            className="text-default hover:text-default hover:bg-tertiary"
            onClick={handleNext}
            disabled={currentPage === totalPages || isFetching}
          />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}

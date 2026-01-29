import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

function PaginationSection({
  pageSize = 10,
  pagesCount,
  nextPage,
  setCurrentPage,
  currentPage,
  isPlaceholderData,
}) {
  let totalPages = [];
  let nrOfPages = Math.ceil(pagesCount / pageSize);
  for (let page = 1; page <= nrOfPages; page++) {
    totalPages.push({ pageNo: page });
  }
  return (
    <Pagination>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious
            onClick={() => setCurrentPage((old) => Math.max(old - 1, 0))}
            disabled={currentPage === 1}
          />
        </PaginationItem>
        {totalPages.map(({ pageNo }) => (
          <PaginationItem key={pageNo}>
            <PaginationLink
              isActive={pageNo == currentPage}
              intent={pageNo == currentPage ? "primary" : "ghost"}
              onClick={() => {
                setCurrentPage(pageNo);
              }}
            >
              <span>{pageNo}</span>
            </PaginationLink>
          </PaginationItem>
        ))}
        <PaginationItem>
          <PaginationNext
            onClick={() => {
              if (!isPlaceholderData && nextPage) {
                setCurrentPage((old) => old + 1);
              }
            }}
            disabled={isPlaceholderData || !nextPage}
          />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}

export { PaginationSection };

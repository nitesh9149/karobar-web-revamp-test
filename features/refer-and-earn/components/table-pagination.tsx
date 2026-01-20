import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

export function TablePagination() {
  const paginationClassName = "text-default hover:text-default";
  const paginationActiveClassName =
    "bg-background hover:bg-background text-default border border-soft";
  return (
    <Pagination>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious
            intent={"ghost"}
            className="text-default hover:text-default hover:bg-tertiary"
          />
        </PaginationItem>
        <PaginationItem>
          <PaginationLink
            intent={"ghost"}
            className={paginationClassName}
            isActiveClassName={paginationActiveClassName}
          >
            1
          </PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationLink
            intent={"ghost"}
            className={paginationClassName}
            isActiveClassName={paginationActiveClassName}
            isActive
          >
            2
          </PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationLink
            intent={"ghost"}
            className={paginationClassName}
            isActiveClassName={paginationActiveClassName}
          >
            3
          </PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationEllipsis />
        </PaginationItem>
        <PaginationItem>
          <PaginationNext
            intent={"ghost"}
            className="text-default hover:text-default hover:bg-tertiary"
          />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}

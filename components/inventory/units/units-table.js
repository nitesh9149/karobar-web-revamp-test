import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableSkeleton,
} from "@/components/ui/table";
import { DeleteUnitDialog } from "./delete-unit-dialog";
import { useInventoryUnitList } from "@/query-mutations/inventory-units";
import { useState } from "react";
import { SearchInput } from "@/components/ui/input";
import { AddEditUnitDailog } from "./add-edit-unit-dailog";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty-state";
import Image from "next/image";
import { useFetchNextDataOnBottomReached } from "@/hooks/use-fetch-next-data-on-bottom-reached";
import { useDebounce } from "@/hooks/use-debounce";
import { TextHoverCard } from "@/components/hover-cards";
import { TABLE_FALLBACK_TEXT } from "@/data/constants";

export function UnitsTable() {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search);
  const { data, isLoading, fetchNextPage, isFetching, isFetchingNextPage } =
    useInventoryUnitList({
      search: debouncedSearch,
    });
  const unitsCount = data?.pages?.[0]?.count ?? 0;
  const unitsList = data?.pages.flatMap((page) => page.results) || [];

  const [tableContainerRef, fetchMoreOnBottomReached] =
    useFetchNextDataOnBottomReached({
      fetchNextPage,
      isFetching,
      totalFetchedCount: unitsList?.length,
      totalDbRowCount: unitsCount,
    });

  return (
    <>
      <div className="mt-8">
        <div className="w-full md:max-w-[326px]">
          <SearchInput
            size="slim"
            value={search}
            onValueChange={setSearch}
            placeholder="Search unit..."
          />
        </div>
      </div>
      <div className="w-full mt-4">
        {isLoading || unitsList?.length > 0 ? (
          <Table
            ref={tableContainerRef}
            containerClassName="max-h-[450px] overflow-y-auto"
            onTableContainerScroll={fetchMoreOnBottomReached}
          >
            <TableHeader>
              <TableRow>
                <TableHead>Unit Name</TableHead>
                <TableHead>Short Unit Name</TableHead>
                <TableHead className="mr-auto">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableSkeleton col={3} />
              ) : (
                unitsList.map(({ idx, name, short }) => {
                  return (
                    <TableRow key={idx}>
                      <TableCell className="max-w-[250px]">
                        {name ? (
                          <TextHoverCard className="max-w-full" text={name} />
                        ) : (
                          TABLE_FALLBACK_TEXT
                        )}
                      </TableCell>
                      <TableCell>{short || TABLE_FALLBACK_TEXT}</TableCell>
                      {/* changed to reflect UI */}
                      <TableCell className="min-w-0 w-[90px] pl-1">
                        <div className="flex gap-2">
                          <AddEditUnitDailog
                            isEditMode={true}
                            unitDetails={{ idx, name, short }}
                          />
                          <DeleteUnitDialog idx={idx} />
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
              {isFetchingNextPage && <TableSkeleton row={10} col={3} />}
            </TableBody>
          </Table>
        ) : (
          <UnitEmptySection />
        )}
      </div>
    </>
  );
}

function UnitEmptySection() {
  return (
    <div className="h-full grid place-content-center">
      <Empty>
        <figure className="w-[226px] aspect-square  mx-auto relative">
          <Image
            fill
            className="object-cover"
            src="/img/empty-list.webp"
            alt="Image for Empty List"
          />
        </figure>
        <EmptyHeader className="max-w-[400px] px-3">
          <EmptyTitle>No Unit Found</EmptyTitle>
          <EmptyDescription>
            To add New Units, click on the &apos;Add New Unit&apos; button.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    </div>
  );
}

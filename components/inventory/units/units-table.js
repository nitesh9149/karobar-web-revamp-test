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
import { useDebounce } from "@uidotdev/usehooks";
import { SearchInput } from "@/components/ui/input";
import { AddEditUnitDailog } from "./add-edit-unit-dailog";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty-state";
import Image from "next/image";

export function UnitsTable() {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);
  const { data: units, isLoading } = useInventoryUnitList({
    search: debouncedSearch,
  });
  const unitsList = units?.pages.flatMap((page) => page.results) || [];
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
      <div className="w-full h-full">
        {isLoading || unitsList?.length > 0 ? (
          <Table className="mt-4">
            <TableHeader>
              <TableRow>
                <TableHead className="w-[16rem]">Unit Name</TableHead>
                <TableHead>Short Unit Name</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableSkeleton col={3} />
              ) : (
                unitsList.map(({ idx, name, short }) => {
                  return (
                    <TableRow key={idx}>
                      <TableCell>{name}</TableCell>
                      <TableCell>{short}</TableCell>
                      <TableCell>
                        <div className="flex justify-end">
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
          <EmptyTitle>No Items Found</EmptyTitle>
          <EmptyDescription>
            To add items to this category, click on the &apos;Add New Item&apos;
            button.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    </div>
  );
}

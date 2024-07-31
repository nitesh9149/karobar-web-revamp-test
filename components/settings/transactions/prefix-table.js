import { TextHoverCard } from "@/components/hover-cards";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableSkeleton,
} from "@/components/ui/table";
import React from "react";

const PrefixTable = () => {
  const isLoading = false;
  return (
    <>
      <div className="w-full mt-4">
        {isLoading || demoPrefix?.length > 0 ? (
          <Table
            // ref={tableContainerRef}
            containerClassName="max-h-[450px] overflow-y-auto"
            // onTableContainerScroll={fetchMoreOnBottomReached}
          >
            <TableHeader>
              <TableRow>
                <TableHead>Unit Name</TableHead>
                <TableHead action>Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableSkeleton col={3} />
              ) : (
                demoPrefix.map(({ prefix }) => {
                  return (
                    <TableRow key={prefix}>
                      <TableCell className="max-w-[250px]">
                        {prefix ? (
                          <TextHoverCard className="max-w-full" text={prefix} />
                        ) : (
                          TABLE_FALLBACK_TEXT
                        )}
                      </TableCell>
                      <TableCell action>action</TableCell>
                      {/* changed to reflect UI */}
                      {/* <TableCell action>
                        <div className="flex gap-2">
                          <AddEditUnitDailog
                            isEditMode={true}
                            unitDetails={{ idx, name, short }}
                          />
                          <DeleteUnitDialog idx={idx} />
                        </div>
                      </TableCell> */}
                    </TableRow>
                  );
                })
              )}
              {/* {isFetchingNextPage && <TableSkeleton row={10} col={2} />} */}
            </TableBody>
          </Table>
        ) : (
          <PrefixEmptySection />
        )}
      </div>
    </>
  );
};

const PrefixEmptySection = () => {
  return "empty";
};

const demoPrefix = [{ prefix: "name" }, { prefix: "demo" }, { prefix: "nme" }];

export { PrefixTable };

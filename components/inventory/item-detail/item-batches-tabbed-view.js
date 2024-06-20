import { PlusIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { HeadingLg } from "@/components/ui/typography";
import React from "react";
import BatchTable from "./batch-table";
import { useInventoryBatches } from "@/query-mutations/inventory";
import { TableEmptySection } from "./table-empty";

export function ItemBatchesTabbedView({ item }) {
  const { data: batches, isLoading } = useInventoryBatches({ item: item?.idx });
  return (
    <div>
      <div className="flex items-center justify-between">
        <HeadingLg>Batches ({batches?.count ?? 0})</HeadingLg>
        <Button size="2" iconStart={PlusIcon}>
          Create New Batch
        </Button>
      </div>
      <div className="mt-6">
        {!isLoading && batches?.count < 1 ? (
          <TableEmptySection title="Batches" />
        ) : (
          <BatchTable isLoading={isLoading} batches={batches} />
        )}
      </div>
    </div>
  );
}

import { PlusIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { HeadingLg } from "@/components/ui/typography";
import React from "react";
import BatchTable from "./batch-table";

export default function ItemBatchesTabbedView() {
  return (
    <div>
      <div className="flex items-center justify-between">
        <HeadingLg>Batches (4)</HeadingLg>
        <Button size="2" iconStart={PlusIcon}>
          Create New Batch
        </Button>
      </div>
      <div className="mt-6">
        <BatchTable />
      </div>
    </div>
  );
}

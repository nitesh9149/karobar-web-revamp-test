import React from "react";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyDescription,
  EmptyFooter,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty-state";
import { ImportIcon, PlusIcon } from "@/components/icons";

export function EmptyParties() {
  return (
    <Empty className="max-w-[25rem]">
      <figure className="w-64 aspect-square"></figure>
      <EmptyHeader>
        <EmptyTitle>Let’s add your First Party</EmptyTitle>
        <EmptyDescription>
          Click on the add new party button and manage receivables & payables
          with them.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyFooter>
        <Button>
          <span aria-hidden>
            <PlusIcon />
          </span>
          <span>Add New Party</span>
        </Button>
        <Button intent="outline">
          <span aria-hidden>
            <ImportIcon />
          </span>
          <span>Import Parties</span>
        </Button>
      </EmptyFooter>
    </Empty>
  );
}

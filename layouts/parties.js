import React, { Fragment } from "react";
import { BrowseParties } from "@/components/parties/browser-parties";
import { DashboardLayout } from "./dashboard";
import { usePartiesList } from "@/query-mutations/parties";
import {
  Empty,
  EmptyDescription,
  EmptyFooter,
  EmptyTitle,
} from "@/components/ui/empty-state";
import { Button, ButtonLink } from "@/components/ui/button";
import { ImportIcon, PlusIcon } from "@/components/icons";
import Image from "next/image";
import { cn } from "@/utils";
import { AddEditPartyWithCustomField } from "@/components/parties/add-edit-party-with-custom-field";
import { ProtectedLayout } from "./protected";
import { ErrorBoundary } from "@/components/error-boundary";

function PartiesLayout({ children }) {
  // const partyListQuery = usePartiesList();

  // const parties = partyListQuery?.data?.pages?.flatMap((page) => page.results);
  // const noPartiesOnInitialFetch = !partyListQuery?.isLoading && !parties.length;
  const noPartiesOnInitialFetch = false;
  return (
    <div
      className={cn(
        "h-full flex",
        noPartiesOnInitialFetch && "items-center justify-center"
      )}
    >
      {noPartiesOnInitialFetch ? (
        <PartiesEmptyView />
      ) : (
        <Fragment>
          <div className="min-h-0 flex flex-col bg-background border-r border-border min-w-0 basis-[420px] flex-shrink-0">
            <BrowseParties />
          </div>
          <div className="overflow-y-auto scrollbar-thin min-w-0 min-h-0 flex-1">
            <ErrorBoundary>{children}</ErrorBoundary>
          </div>
        </Fragment>
      )}
    </div>
  );
}

function PartiesEmptyView() {
  return (
    <Empty className="max-w-[400px] flex flex-col items-center">
      <figure className="relative w-[226px] h-[226px]">
        <Image
          fill
          alt="No Parties"
          src="/img/no-parties.png"
          className="w-full h-full object-contain"
        />
      </figure>
      <EmptyTitle>Let’s add your First Party</EmptyTitle>
      <EmptyDescription>
        Click on the add new party button and manage receivables & payables with
        them.
      </EmptyDescription>
      <EmptyFooter>
        <AddEditPartyWithCustomField>
          <Button size="2" iconStart={PlusIcon}>
            Add New Party
          </Button>
        </AddEditPartyWithCustomField>

        <ButtonLink
          size="2"
          intent="outline"
          iconStart={ImportIcon}
          href="/import-data/parties"
        >
          Import Parties
        </ButtonLink>
      </EmptyFooter>
    </Empty>
  );
}

function PartiesLayoutWrapper(component) {
  component.getLayout = (page) => (
    <ProtectedLayout>
      <DashboardLayout>
        <PartiesLayout>{page}</PartiesLayout>
      </DashboardLayout>
    </ProtectedLayout>
  );
}

export { PartiesLayoutWrapper };

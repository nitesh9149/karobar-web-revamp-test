import React from "react";
import { FlexGrow } from "@/components/flex-grow";
import {
  ImportIcon,
  PlusIcon,
  SettingsIcon,
  VerticalDotIcon,
} from "@/components/icons";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyDescription,
  EmptyFooter,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty-state";
import { IconButton } from "@/components/ui/icon-button";
import { Page, PageActions, PageHeader } from "@/components/ui/page";
import { ItemsTable } from "@/components/inventory/items-list/items-table";
import Filter from "@/components/inventory/items-list/filter";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuIcon,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export const metadata = {
  title: "Item's List",
};

export default function ItemsListPage() {
  return (
    <Page>
      <PageHeader title="Items List">
        <PageActions className="md:hidden flex">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <IconButton intent="neutralSoft">
                <VerticalDotIcon />
              </IconButton>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem>
                <DropdownMenuIcon>
                  <SettingsIcon />
                </DropdownMenuIcon>
                Inventory Setting
              </DropdownMenuItem>
              <DropdownMenuItem>
                <DropdownMenuIcon>
                  <ImportIcon />
                </DropdownMenuIcon>
                Import Items
              </DropdownMenuItem>
              <DropdownMenuItem>
                <DropdownMenuIcon>
                  <PlusIcon />
                </DropdownMenuIcon>
                Add New Item
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </PageActions>
        <PageActions className="md:flex hidden">
          <Tooltip>
            <TooltipTrigger asChild>
              <IconButton intent="neutralOutline">
                <SettingsIcon />
              </IconButton>
            </TooltipTrigger>
            <TooltipContent title="Inventory Setting's" />
          </Tooltip>
          <Button intent="outline" size="2" iconStart={ImportIcon}>
            Import Items
          </Button>
          <Button size="2" iconStart={PlusIcon}>
            Add New Item
          </Button>
        </PageActions>
      </PageHeader>
      <Filter />
      <ItemsTable />
    </Page>
  );
}

function EmptyState() {
  return (
    <section className="h-full grid place-items-center">
      <Empty className="max-w-[400px]">
        <EmptyHeader>
          <EmptyTitle>Let’s add your First Item</EmptyTitle>
          <EmptyDescription>
            Click on the add new item button and start managing your items.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyFooter>
          <Button iconStart={PlusIcon}>Add New Item</Button>
          <Button intent="outline" iconStart={ImportIcon}>
            Import Items
          </Button>
        </EmptyFooter>
      </Empty>
    </section>
  );
}

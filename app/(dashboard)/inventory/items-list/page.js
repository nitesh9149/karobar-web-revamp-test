"use client";
import React, { useState } from "react";
import { FlexGrow } from "@/components/flex-grow";
import {
  ImportIcon,
  PlusIcon,
  SettingsIcon,
  UnfoldIcon,
} from "@/components/icons";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Empty,
  EmptyDescription,
  EmptyFooter,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty-state";
import { IconButton } from "@/components/ui/icon-button";
import { SearchInput } from "@/components/ui/input";
import { Page, PageActions, PageHeader } from "@/components/ui/page";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export default function ItemsListPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState(sortByOptions[0].value);
  const [category, setCategory] = useState(categories[0].value);
  const [stock, setStock] = useState(stockOptions[0].value);
  const [type, setType] = useState(typeOptions[0].value);
  return (
    <Page>
      <PageHeader title="Items List">
        <FlexGrow />
        <PageActions>
          <Tooltip>
            <TooltipTrigger asChild>
              <IconButton intent="neutralOutline" label="Settings">
                <SettingsIcon />
              </IconButton>
            </TooltipTrigger>
            <TooltipContent title="Inventory Setting" />
          </Tooltip>
          <Button intent="outline" size="2" iconStart={ImportIcon}>
            Import Items
          </Button>
          <Button size="2" iconStart={PlusIcon}>
            Add New Item
          </Button>
        </PageActions>
      </PageHeader>
      <div className="mt-8">
        <div className="flex gap-3">
          <div className="max-w-[326px]">
            <SearchInput
              value={searchTerm}
              onChange={(e) => setSearchTerm(event.target.value)}
              placeholder="Search items..."
            />
          </div>

          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger intent="outline">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              {categories.map(({ label, value }) => (
                <SelectItem key={label} value={value}>
                  {label}
                </SelectItem>
              ))}
              <SelectSeparator />
              <Button>Primary</Button>
            </SelectContent>
          </Select>

          <Select value={stock} onValueChange={setStock}>
            <SelectTrigger intent="outline">
              <SelectValue placeholder="Stock" />
            </SelectTrigger>
            <SelectContent>
              {stockOptions.map(({ label, value }) => (
                <SelectItem key={label} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={type} onValueChange={setType}>
            <SelectTrigger intent="outline">
              <SelectValue placeholder="Type" />
            </SelectTrigger>
            <SelectContent>
              {typeOptions.map(({ label, value }) => (
                <SelectItem key={label} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                className="ml-auto"
                size="2"
                intent="outline"
                iconStart={UnfoldIcon}
              >
                Sort By
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="min-w-52" align="end">
              <DropdownMenuRadioGroup value={sortBy} onValueChange={setSortBy}>
                {sortByOptions.map(({ label, value }) => (
                  <DropdownMenuRadioItem key={label} value={value}>
                    {label}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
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

const categories = [
  {
    label: "All Categories",
    value: "allCategories",
  },
  {
    label: "General",
    value: "general",
  },
  {
    label: "Mobile Phone",
    value: "mobilePhone",
  },
  {
    label: "Electronics",
    value: "electronics",
  },
  {
    label: "Desktop",
    value: "Desktop",
  },
];

const stockOptions = [
  {
    label: "All Stock",
    value: "allStock",
  },
  {
    label: "Low Stock",
    value: "lowStock",
  },
  {
    label: "In Stock",
    value: "inStock",
  },
  {
    label: "Out of Stock",
    value: "outOfStock",
  },
];

const typeOptions = [
  {
    label: "All Items",
    value: "allItems",
  },
  {
    label: "Product",
    value: "product",
  },
  {
    label: "Services",
    value: "services",
  },
];

const sortByOptions = [
  {
    label: "Latest",
    value: "latest",
  },
  {
    label: "Quantity: High to Low",
    value: "b",
  },
  {
    label: "Quantity: Low to High",
    value: "c",
  },
  {
    label: "Name: A to Z",
    value: "d",
  },
  {
    label: "Name: Z to A",
    value: "e",
  },
];

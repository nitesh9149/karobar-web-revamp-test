"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SearchInput } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { UnfoldIcon } from "@/components/icons";

export default function Filter() {
  const [searchTerm, setSearchTerm] = useState("");
  return (
    <div className="mt-8">
      <div className="flex flex-wrap gap-3">
        <div className="max-w-[326px]">
          <SearchInput
            value={searchTerm}
            onValueChange={setSearchTerm}
            placeholder="Search items..."
          />
        </div>

        <Select>
          <SelectTrigger intent="outline">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            {categories.map(({ label, value }) => (
              <SelectItem key={label} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select>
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

        <Select>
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
            <DropdownMenuRadioGroup>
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

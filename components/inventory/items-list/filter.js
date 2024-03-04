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
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ManageCategoryIcon, UnfoldIcon } from "@/components/icons";
import { BodySm } from "@/components/ui/typography";
import Link from "next/link";

export default function Filter() {
  const [searchTerm, setSearchTerm] = useState("");
  const [stock, setStock] = useState(stockOptions[0].value);
  const [type, setType] = useState(typeOptions[0].value);
  const [sortBy, setSortBy] = useState(sortByOptions[0].value);
  const [category, setCategory] = useState(categories[0].value);
  return (
    <div className="mt-8">
      <div className="flex md:flex-row flex-col flex-wrap gap-3">
        <div className="w-full md:max-w-[326px]">
          <SearchInput
            size="slim"
            value={searchTerm}
            onValueChange={setSearchTerm}
            placeholder="Search items..."
          />
        </div>
        <div className="flex flex-wrap gap-3 flex-1">
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger intent="outline">
              <SelectValue aria-label={category} placeholder="Category">
                {categories.find((c) => c.value === category)?.label}
              </SelectValue>
            </SelectTrigger>
            <SelectContent className="min-w-[230px]">
              {categories.map(({ label, value }) => (
                <SelectItem key={label} value={value}>
                  {label}
                </SelectItem>
              ))}
              <SelectSeparator />
              <Link className="flex items-center gap-x-2 py-2" href="/">
                <span className="text-icon-active">
                  <ManageCategoryIcon />
                </span>
                <BodySm as="span" className="font-medium text-14 text-default">
                  Manage Categories
                </BodySm>
              </Link>
            </SelectContent>
          </Select>

          <Select value={stock} onValueChange={setStock}>
            <SelectTrigger intent="outline">
              <SelectValue placeholder="Stock">
                {stockOptions.find((option) => option.value === stock)?.label}
              </SelectValue>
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
              <SelectValue placeholder="Type">
                {typeOptions.find((option) => option.value === type)?.label}
              </SelectValue>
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
                className="md:ml-auto"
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

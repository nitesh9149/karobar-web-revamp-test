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
import { UnfoldIcon } from "@/components/icons";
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
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="16"
                    fill="none"
                    viewBox="0 0 16 16"
                  >
                    <mask
                      id="mask0_3129_28963"
                      style={{ maskType: "alpha" }}
                      width="16"
                      height="16"
                      x="0"
                      y="0"
                      maskUnits="userSpaceOnUse"
                    >
                      <path fill="#D9D9D9" d="M0 0H16V16H0z"></path>
                    </mask>
                    <g mask="url(#mask0_3129_28963)">
                      <path
                        fill="currentColor"
                        d="M4.95 6.317l2.483-4.05a.612.612 0 01.25-.242.699.699 0 01.634 0c.1.05.183.13.25.242l2.483 4.05a.675.675 0 01.017.683.65.65 0 01-.584.333H5.517a.649.649 0 01-.667-.667.67.67 0 01.1-.35zm6.717 8.35a2.893 2.893 0 01-2.125-.875 2.893 2.893 0 01-.875-2.125c0-.834.291-1.542.875-2.125a2.893 2.893 0 012.125-.875c.833 0 1.541.291 2.125.875.583.583.875 1.291.875 2.125 0 .833-.292 1.541-.875 2.125a2.893 2.893 0 01-2.125.875zm-9.667-1v-4c0-.19.064-.348.192-.475A.645.645 0 012.667 9h4c.189 0 .347.064.475.192a.645.645 0 01.191.475v4a.645.645 0 01-.191.475.645.645 0 01-.475.191h-4a.645.645 0 01-.475-.191.645.645 0 01-.192-.475zm9.667-.334a1.61 1.61 0 001.183-.483 1.61 1.61 0 00.483-1.183 1.61 1.61 0 00-.483-1.184A1.61 1.61 0 0011.667 10a1.61 1.61 0 00-1.184.483A1.61 1.61 0 0010 11.667c0 .466.161.86.483 1.183a1.61 1.61 0 001.184.483zM3.333 13H6v-2.667H3.333V13zM6.7 6h2.6L8 3.9 6.7 6z"
                      ></path>
                    </g>
                  </svg>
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

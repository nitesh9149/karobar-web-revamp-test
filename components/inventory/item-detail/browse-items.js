"use client";
import React, { useState } from "react";
import { FilterIcon, ManageCategoryIcon } from "@/components/icons";
import { GoBackButton } from "@/components/ui/go-back-button";
import { IconButton } from "@/components/ui/icon-button";
import { SearchInput } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { BodyMd, BodySm, HeadingLg } from "@/components/ui/typography";
import { AddItemBtnGroup } from "./add-item-btn-group";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function BrowseItems() {
  const [category, setCategory] = useState(categories[1].value);
  const [type, setType] = useState(typeOptions[0].value);
  const [stock, setStock] = useState(stockOptions[0].value);
  const [sortBy, setSortBy] = useState(sortByOptions[0].value);

  return (
    <>
      <div className="p-6">
        <div className="flex gap-x-2 items-center">
          <GoBackButton />
          <HeadingLg>Items (42)</HeadingLg>
          <AddItemBtnGroup />
        </div>
        <div className="flex flex-col gap-y-3">
          <div className="flex items-center gap-2 mt-6">
            <SearchInput size="slim" placeholder="Search items..." />

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <IconButton intent="neutralOutline" size="2" label="Filter">
                  <FilterIcon />
                </IconButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuLabel>Sort By</DropdownMenuLabel>
                <DropdownMenuRadioGroup
                  value={sortBy}
                  onValueChange={setSortBy}
                >
                  {sortByOptions.map(({ label, value }) => (
                    <DropdownMenuRadioItem key={value} value={value}>
                      {label}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <div className="flex items-center gap-x-2">
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger>
                <SelectValue placeholder="Category">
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
                  <BodySm
                    as="span"
                    className="font-medium text-14 text-default"
                  >
                    Manage Categories
                  </BodySm>
                </Link>
              </SelectContent>
            </Select>

            <Select value={stock} onValueChange={setStock}>
              <SelectTrigger>
                <SelectValue placeholder="Stock">
                  {stockOptions.find((s) => s.value === stock)?.label}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {stockOptions.map(({ label, value }) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={type} onValueChange={setType}>
              <SelectTrigger>
                <SelectValue placeholder="Type">
                  {typeOptions.find((r) => r.value === type)?.label}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {typeOptions.map(({ label, value }) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>
      <div className="flex-1 min-h-0 scrollbar-medium overflow-y-scroll mr-1">
        <ul>
          {[...Array(10).keys()].map((id) => {
            // const randomObj = data[Math.floor(Math.random() * data.length)];
            const randomObj = data[1];
            return <Item id={id} key={id} {...randomObj} />;
          })}
        </ul>
      </div>
    </>
  );
}

function Item({ id, title, category, image }) {
  const params = useParams();
  const active = +params.id === id;
  return (
    <li className="flex flex-col">
      <Link
        href={`/inventory/items-list/${id}`}
        className={cn(
          "relative focus-visible:bg-surface-primary focus-visible:border-primary outline-none cursor-pointer border-l-2 border-transparent hover:border-primary py-4 px-6",
          active
            ? "bg-surface-primary hover:bg-surface-primary-hover border-primary"
            : "bg-background hover:shadow-3 hover:z-10"
        )}
      >
        <div className="flex gap-x-3">
          <Avatar className="w-12">
            <AvatarImage src={image} alt={title} />
            <AvatarFallback>{title[0]}</AvatarFallback>
          </Avatar>
          <div className="flex flex-col gap-1">
            <BodyMd>{title}</BodyMd>
            <BodySm>{category}</BodySm>
          </div>
        </div>
      </Link>
    </li>
  );
}

const data = [
  {
    title: "Brand New Bike",
    category: "Bikes",
    image:
      "https://plus.unsplash.com/premium_photo-1663013452651-9e3b5a4ab46c?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MXx8bW90b3JjeWNsZXxlbnwwfHwwfHx8MA%3D%3D",
  },
  {
    title: "Macbook Pro 16 inch (2020 )",
    category: "Electronics",
    image:
      "https://images.unsplash.com/photo-1522252234503-e356532cafd5?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8OHx8bWFjYm9va3xlbnwwfHwwfHx8MA%3D%3D",
  },
  {
    title: "Air Jordan 1 Top 3 Sneaker (DS)",
    category: "Shoes",
  },
  {
    title: "Lego Star'War Edition",
    category: "Games",
    image:
      "https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8M3x8bGVnb3xlbnwwfHwwfHx8MA%3D%3D",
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

function SelectBasic({ placeholder, value, onValueChange, options }) {
  return (
    <Select value={value} onValueChange={onValueChange}>
      <SelectTrigger>
        <SelectValue placeholder={placeholder}>
          {options.find((o) => o.value === value)?.label}
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        {options.map(({ label, value }) => (
          <SelectItem key={value} value={value}>
            {label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

const sortByOptions = [
  {
    label: "Latest",
    value: "latest",
  },
  {
    label: "Amount: High to Low",
    value: "amountHightToLow",
  },
  {
    label: "Amount: Low to High",
    value: "amountLowToHigh",
  },
  {
    label: "Name: A to Z",
    value: "nameAToZ",
  },
  {
    label: "Name: Z to A",
    value: "nameZToA",
  },
];

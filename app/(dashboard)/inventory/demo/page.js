"use client";

import { ChevronDown, FilterIcon, PlusIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty-state";
import { GoBackButton } from "@/components/ui/go-back-button";
import { IconButton } from "@/components/ui/icon-button";
import { SearchInput } from "@/components/ui/input";
import { Select, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BodyMd, BodySm, HeadingLg } from "@/components/ui/typography";
import { cn } from "@/lib/utils";
import Image from "next/image";

export default function DemoPage() {
  return (
    <div className="h-full flex">
      <div className="min-h-0 flex flex-col bg-background border-r border-border min-w-0 basis-[420px] flex-shrink-0">
        <div className="p-6">
          <div className="flex gap-x-2 items-center">
            <GoBackButton />
            <HeadingLg>Items (42)</HeadingLg>
            <div className="flex ml-auto">
              <Button
                size="2"
                className="rounded-tr-none rounded-br-none"
                iconStart={PlusIcon}
              >
                Add Item
              </Button>
              <IconButton
                size="2"
                label="Import Parties"
                className="rounded-tl-none rounded-bl-none bg-fill-primary-hover"
              >
                <ChevronDown />
              </IconButton>
            </div>
          </div>
          <div className="flex flex-col gap-y-3">
            <div className="flex items-center gap-2 mt-6">
              <SearchInput size="slim" placeholder="Search items..." />
              <IconButton intent="neutralOutline" size="2" label="Filter">
                <FilterIcon />
              </IconButton>
            </div>
            <div className="flex items-center gap-x-2">
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
              </Select>
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder="Stock" />
                </SelectTrigger>
              </Select>
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
              </Select>
            </div>
          </div>
        </div>
        <div className="min-h-0 overflow-y-scroll scrollbar-medium mr-1 flex-1">
          <ItemList>
            {[...Array(100).keys()].map((id) => {
              const randomObj = data[Math.floor(Math.random() * data.length)];
              return <Item id={id} key={id} {...randomObj} />;
            })}
          </ItemList>
        </div>
      </div>
      <div className="overflow-y-auto scrollbar-medium min-w-0 min-h-0 flex-1"></div>
    </div>
  );
}

function ItemList(props) {
  return <ul {...props} />;
}

function Item({ id, title, category, className, ...props }) {
  const active = id == 0;
  return (
    <li
      className={cn(
        "relative cursor-pointer border-l-2 border-transparent hover:border-primary py-4 px-6",
        active
          ? "bg-surface-primary hover:bg-surface-primary-hover border-primary"
          : "bg-background hover:shadow-3 hover:z-10"
      )}
      {...props}
    >
      <div className="flex gap-x-3">
        <figure className="w-12 aspect-square rounded-4 overflow-hidden relative">
          <Image
            fill
            alt="demo"
            className="object-cover"
            src="https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?q=80&w=1528&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
          />
        </figure>
        <div className="flex flex-col gap-1">
          <BodyMd>{title}</BodyMd>
          <BodySm>{category}</BodySm>
        </div>
      </div>
    </li>
  );
}

const data = [
  {
    title: "Brand New Bike",
    category: "Bikes",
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
  },
];

function ItemNotSelectedView() {
  return (
    <div className="bg-surface h-full grid place-content-center">
      <Empty>
        <EmptyHeader>
          <EmptyTitle>Item Not Selected!</EmptyTitle>
          <EmptyDescription>
            Click any item to view their details.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    </div>
  );
}

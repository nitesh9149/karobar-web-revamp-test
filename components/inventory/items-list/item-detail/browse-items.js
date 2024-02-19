"use client";

import React from "react";
import { FilterIcon } from "@/components/icons";
import { GoBackButton } from "@/components/ui/go-back-button";
import { IconButton } from "@/components/ui/icon-button";
import { SearchInput } from "@/components/ui/input";
import { Select, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BodyMd, BodySm, HeadingLg } from "@/components/ui/typography";
import { AddItemBtnGroup } from "./add-item-btn-group";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Link from "next/link";
import { useParams } from "next/navigation";

export function BrowseItems() {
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
      <div className="flex-1 min-h-0 scrollbar-medium overflow-y-scroll mr-1">
        <ul>
          {[...Array(100).keys()].map((id) => {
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
          "relative cursor-pointer border-l-2 border-transparent hover:border-primary py-4 px-6",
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

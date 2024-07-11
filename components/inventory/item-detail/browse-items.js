"use client";
import React, { useState } from "react";
import { FilterIcon } from "@/components/icons";
import { GoBackButton } from "@/components/ui/go-back-button";
import { IconButton } from "@/components/ui/icon-button";
import { SearchInput } from "@/components/ui/input";
import { BodyMd, BodySm, HeadingLg } from "@/components/ui/typography";
import { AddItemBtnGroup } from "./add-item-btn-group";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { BrowseCard } from "@/components/browse-card";
import {
  CategorySelect,
  SortByOptions,
  StockSelect,
  TypeFilter,
  sortByOptions,
  stockOptions,
  typeOptions,
} from "../items-list/filter";
import { useInventoryItems } from "@/query-mutations/inventory";
import { useRouter } from "next/router";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty-state";
import Image from "next/image";
import { ItemsCardList } from "./items-card-list";
import { useDebounce } from "@/hooks/use-debounce";
import { cn, getFirstCharUpperCase } from "@/utils";
import { ImagePreview } from "@/components/image-preview";
import Avatar from "@/components/avatar";
import { ItemCategoriesCombobox } from "../item-categories-combobox";

export function BrowseItems() {
  const [searchTerm, setSearchTerm] = useState("");
  const [category, setCategory] = useState("all");
  const [type, setType] = useState(typeOptions[0].value);
  const [stock, setStock] = useState(stockOptions[0].value);
  const [sortBy, setSortBy] = useState(sortByOptions[0].value);

  const debouncedSearch = useDebounce(searchTerm);

  const {
    data: items,
    hasNextPage,
    isLoading,
    fetchNextPage,
    isFetchingNextPage,
  } = useInventoryItems({
    search: debouncedSearch,
    category: category === "all" ? "" : category,
    item_type: type === "all" ? "" : type,
    stock_type: stock === "all" ? "" : stock,
    ordering: sortBy,
  });

  const allItems = items?.pages.flatMap((page) => page.results);
  return (
    <>
      <div className="p-6">
        <div className="flex gap-x-2 items-center">
          <GoBackButton />
          <HeadingLg>Items ({items?.pages[0]?.count})</HeadingLg>
          <AddItemBtnGroup />
        </div>
        <div className="flex flex-col gap-y-3">
          <div className="flex items-center gap-2 mt-6">
            <SearchInput
              size="slim"
              placeholder="Search items..."
              value={searchTerm}
              onValueChange={setSearchTerm}
            />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <IconButton intent="neutralOutline" size="2" label="Filter">
                  <FilterIcon />
                </IconButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuLabel>Sort By</DropdownMenuLabel>
                <SortByOptions
                  value={sortBy}
                  onChange={(value) => setSortBy(value)}
                />
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          <FiltersWrapper>
            <ItemCategoriesCombobox
              value={category}
              onChange={(value) => setCategory(value)}
              type="filter"
              className="bg-surface hover:bg-surface-hover border-0"
            />
            <StockSelect value={stock} onChange={(value) => setStock(value)} />
            <TypeFilter value={type} onChange={(value) => setType(value)} />
          </FiltersWrapper>
        </div>
      </div>
      <ItemsCardList fetchNextPage={fetchNextPage} hasNextPage={hasNextPage}>
        {isLoading ? (
          <ItemsCardSkeleton />
        ) : allItems?.length > 0 ? (
          <>
            {allItems.map((item) => (
              <Item key={item.idx} {...item} />
            ))}
            {isFetchingNextPage && <ItemsCardSkeleton />}
          </>
        ) : (
          <div className="h-full grid place-content-center">
            <Empty>
              <figure className="w-[226px] aspect-square  mx-auto relative">
                <Image
                  fill
                  className="object-cover"
                  src="/img/empty-list.webp"
                  alt="Image for Empty List"
                />
              </figure>
              <EmptyHeader>
                <EmptyTitle>Item Not Found!</EmptyTitle>
                <EmptyDescription>
                  To add New Item, click on the &apos;Add Item&apos; button.
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          </div>
        )}
      </ItemsCardList>
    </>
  );
}

function ItemsCardSkeleton() {
  return [...Array(10).keys()].map((id) => (
    <div key={id} className="py-4 px-6">
      <div className="flex gap-3">
        <Skeleton className="rounded-3 w-12 h-12" />
        <div className="flex flex-col flex-grow gap-2.5">
          <Skeleton className="h-2.5 rounded-5 w-1/2" />
          <Skeleton className="h-2.5 rounded-5" />
          <Skeleton className="h-2.5 rounded-5" />
        </div>
      </div>
    </div>
  ));
}

function Item({ idx, name, category_title, image_1 }) {
  const router = useRouter();
  const active = router.query.id === idx;
  return (
    <li className="flex flex-col">
      <BrowseCard
        active={active}
        as="div"
        onClick={() => router.push(`/inventory/item-detail/${idx}`)}
      >
        <div className="flex gap-x-3">
          <ImagePreview src={[image_1]}>
            <Avatar
              size={2}
              src={image_1}
              alt={name}
              fallback={getFirstCharUpperCase(name)}
            />
          </ImagePreview>
          <div className="flex flex-col gap-1">
            <BodyMd className="capitalize">{name}</BodyMd>
            <BodySm>{category_title}</BodySm>
          </div>
        </div>
      </BrowseCard>
    </li>
  );
}

export function FiltersWrapper({ children, className }) {
  return (
    <div
      className={cn(
        "flex -m-2 p-2 justify-start flex-shrink-0 gap-2 overflow-x-auto scrollbar-none",
        className
      )}
    >
      {children}
    </div>
  );
}

import React, { useRef, useState } from "react";
import { FilterIcon } from "@/components/icons";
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
import { useInfiniteInventoryList } from "@/query-mutations/inventory";
import { useRouter } from "next/router";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty-state";
import Image from "next/image";
import { useDebounce } from "@/hooks/use-debounce";
import {
  cn,
  getInitialsOfFirstTwoWords,
  isCurrentBusinessArchived,
} from "@/utils";
import { ImagePreview } from "@/components/image-preview";
import Avatar from "@/components/avatar";
import { useVirtualizer } from "@tanstack/react-virtual";
import { useFetchNextDataOnLastVirtualizedItem } from "@/hooks/use-fetch-next-data-on-last-virtualized-item";
import { VirtualizedBrowseList } from "@/components/virtualized-browse-list";
import { useTranslation } from "next-i18next";

export function BrowseItems() {
  const router = useRouter();
  const { t } = useTranslation();
  const [searchTerm, setSearchTerm] = useState("");
  const [category, setCategory] = useState("all");
  const [type, setType] = useState(typeOptions[0].value);
  const [stock, setStock] = useState(stockOptions[0].value);
  const [sortBy, setSortBy] = useState(sortByOptions[0].value);
  const debouncedSearch = useDebounce(searchTerm);

  const scrollableContainerRef = useRef();

  const { data, hasNextPage, isLoading, fetchNextPage, isFetchingNextPage } =
    useInfiniteInventoryList({
      search: debouncedSearch,
      category: category === "all" ? "" : category,
      item_type: type === "all" ? "" : type,
      stock_type: stock === "all" ? "" : stock,
      ordering: sortBy,
    });

  const itemsCount = data?.pages?.[0]?.count ?? 0;
  const allItems = data?.pages.flatMap((page) => page.results) ?? [];

  const virtualizer = useVirtualizer({
    count: hasNextPage ? allItems.length + 1 : allItems.length,
    getScrollElement: () => scrollableContainerRef.current,
    estimateSize: () => 80,
  });

  const items = virtualizer.getVirtualItems();

  useFetchNextDataOnLastVirtualizedItem({
    items,
    fetchNextPage,
    totalFetchedCount: allItems.length,
    hasNextPage,
    isFetchingNextPage,
  });

  return (
    <>
      <div className="p-6">
        <div className="flex gap-x-2 items-center">
          <IconButton
            label="Go Back"
            size="2"
            onClick={() => router.back()}
            intent="neutralSoft"
            className="bg-transparent"
          >
            <svg
              className="text-icon-icon"
              xmlns="http://www.w3.org/2000/svg"
              width="20"
              height="20"
              fill="none"
              viewBox="0 0 20 20"
            >
              <path
                fill="currentColor"
                fillRule="evenodd"
                d="M16.75 10a.75.75 0 01-.75.75H6.31l2.72 2.72a.75.75 0 01-1.06 1.06l-4-4a.75.75 0 010-1.06l4-4a.75.75 0 011.06 1.06L6.31 9.25H16a.75.75 0 01.75.75z"
                clipRule="evenodd"
              ></path>
            </svg>
          </IconButton>{" "}
          <HeadingLg>
            {t("items")} ({itemsCount})
          </HeadingLg>
          {!isCurrentBusinessArchived() && <AddItemBtnGroup />}
        </div>
        <div className="flex flex-col gap-y-3">
          <div className="flex items-center gap-2 mt-6">
            <SearchInput
              size="slim"
              value={searchTerm}
              onValueChange={setSearchTerm}
              placeholder={`${t("searchItems")}...`}
            />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <IconButton intent="neutralOutline" size="2" label="Filter">
                  <FilterIcon />
                </IconButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuLabel>{t("sortBy")}</DropdownMenuLabel>
                <SortByOptions
                  value={sortBy}
                  onChange={(value) => setSortBy(value)}
                />
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          <FiltersWrapper>
            <CategorySelect
              value={category}
              placeholder="allCategories"
              onChange={(value) => setCategory(value)}
              className="bg-surface hover:bg-surface-hover border-0"
            />
            <StockSelect value={stock} onChange={(value) => setStock(value)} />
            <TypeFilter value={type} onChange={(value) => setType(value)} />
          </FiltersWrapper>
        </div>
      </div>

      <VirtualizedBrowseList
        ref={scrollableContainerRef}
        empty={<ItemDetailEmptySection />}
        isLoading={isLoading}
        loader={<ItemsCardSkeleton />}
        virtualizer={virtualizer}
      >
        {items.map((virtualRow) => {
          const isLoaderRow = virtualRow.index > allItems.length - 1;
          const item = allItems[virtualRow.index];
          return (
            <div
              key={isLoaderRow ? virtualRow.index : virtualRow.key}
              data-index={virtualRow.index}
              ref={virtualizer.measureElement}
            >
              {isLoaderRow ? <Item n={1} /> : <Item {...item} />}
            </div>
          );
        })}
      </VirtualizedBrowseList>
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

function Item({ idx, name, category_title, item_image }) {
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
          <ImagePreview src={[item_image]}>
            <Avatar
              size={2}
              src={item_image}
              alt={name}
              fallback={getInitialsOfFirstTwoWords(name)}
            />
          </ImagePreview>
          <div className="flex flex-col gap-1">
            <BodyMd className="line-clamp-2 break-all">{name}</BodyMd>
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
        className,
      )}
    >
      {children}
    </div>
  );
}

const ItemDetailEmptySection = () => {
  const { t } = useTranslation();
  return (
    <Empty className="max-w-[356px]">
      <figure className="w-full max-w-[226px] aspect-square  mx-auto relative">
        <Image
          fill
          className="object-cover"
          src="/img/empty-list.webp"
          alt="Image for Empty List"
        />
      </figure>
      <EmptyHeader>
        <EmptyTitle>{t("itemNotFound")}</EmptyTitle>
        <EmptyDescription>{t("clickToAddNewItem")}</EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
};

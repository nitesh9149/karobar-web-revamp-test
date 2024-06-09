"use client";
import { SearchInput } from "@/components/ui/input";
import { HeadingLg } from "@/components/ui/typography";
import { CategoryCard, CategoryList } from "./category-card";
import { AddCategoryDialog } from "./add-category-dialog";
import { usePaginatedInventoryCategories } from "@/query-mutations/inventory-categories";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty-state";
import Image from "next/image";
import { useState } from "react";
import { useDebounce } from "@uidotdev/usehooks";

export function BrowseCategories() {
  const [searchValue, setSearchValue] = useState("");
  const debouncedSearchValue = useDebounce(searchValue, 200);
  const {
    data: inventoryCategories,
    hasNextPage,
    isLoading,
    fetchNextPage,
  } = usePaginatedInventoryCategories({
    params: {
      search: debouncedSearchValue,
      page_size: 15,
    },
  });
  const filteredInventoryCategories =
    inventoryCategories?.pages.flatMap((page) => page.results) || [];
  return (
    <>
      <div className="px-6 pb-6 pt-7">
        <div className="flex items-center justify-between">
          <HeadingLg>
            Item Categories{" "}
            {inventoryCategories?.pages[0].count > 0
              ? `(${inventoryCategories?.pages[0].count})`
              : ""}
          </HeadingLg>
          <AddCategoryDialog />
        </div>
        <div className="mt-7">
          <SearchInput
            value={searchValue}
            onValueChange={setSearchValue}
            size="slim"
            placeholder="Search category..."
          />
        </div>
      </div>
      <CategoryList fetchNextPage={fetchNextPage} hasNextPage={hasNextPage}>
        <>
          {!isLoading ? (
            filteredInventoryCategories.length ? (
              filteredInventoryCategories?.map(({ idx, name, total_items }) => (
                <CategoryCard
                  key={idx}
                  idx={idx}
                  name={name}
                  totalItems={total_items}
                />
              ))
            ) : (
              <NoCategoriesEmptyView />
            )
          ) : (
            <CategoryCardSkeleton />
          )}
        </>
      </CategoryList>
    </>
  );
}
function CategoryCardSkeleton() {
  return [...Array(15).keys()].map((id) => (
    <div key={id} className="py-4 px-6">
      <div className="flex gap-3">
        <div className="flex flex-col flex-grow gap-2.5">
          <Skeleton className="h-2.5 rounded-5 w-1/5" />
          <Skeleton className="h-2.5 rounded-5 w-1/2" />
        </div>
      </div>
    </div>
  ));
}
function NoCategoriesEmptyView() {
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
        <EmptyTitle>No Categories Data Found</EmptyTitle>
        <EmptyDescription>
          Please search different category name or create new category.
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}

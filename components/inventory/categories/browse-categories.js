"use client";
import { SearchInput } from "@/components/ui/input";
import { HeadingLg } from "@/components/ui/typography";
import { CategoryCard, CategoryList } from "./category-card";
import { AddCategoryDialog } from "./add-category-dialog";

export function BrowseCategories() {
  return (
    <>
      <div className="px-6 pb-6 pt-7">
        <div className="flex items-center justify-between">
          <HeadingLg>Item Categories (20)</HeadingLg>
          <AddCategoryDialog />
        </div>
        <div className="mt-7">
          <SearchInput size="slim" placeholder="Search category..." />
        </div>
      </div>
      <CategoryList>
        {[...Array(20).keys()].map((id) => (
          <CategoryCard key={id + 1} id={id + 1} />
        ))}
      </CategoryList>
    </>
  );
}

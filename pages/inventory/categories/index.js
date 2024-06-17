import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty-state";
import { CategoriesLayoutWrapper } from "@/layouts/inventory/categories";
import { NextSeo } from "next-seo";
import Image from "next/image";

export default function CategoryListPage() {
  return (
    <>
      <NextSeo title="Item Categories" />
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
          <EmptyHeader className="max-w-[400px] px-3">
            <EmptyTitle>Item Category Not Selected!</EmptyTitle>
            <EmptyDescription>
              Click any category to view details.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      </div>
    </>
  );
}

CategoriesLayoutWrapper(CategoryListPage);

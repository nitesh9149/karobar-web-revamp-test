import React, { Fragment } from "react";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty-state";
import Image from "next/image";
import { NextSeo } from "next-seo";
import { ItemsLayoutWrapper } from "@/layouts/inventory/items";

function ItemsDetailPage() {
  return (
    <Fragment>
      <NextSeo title="Items Detail" />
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
            <EmptyTitle>Item Not Selected!</EmptyTitle>
            <EmptyDescription>
              Click any item to view their transactions.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      </div>
    </Fragment>
  );
}

ItemsLayoutWrapper(ItemsDetailPage);
export default ItemsDetailPage;

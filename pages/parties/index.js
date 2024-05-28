import React, { Fragment } from "react";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty-state";
import Image from "next/image";
import { PartiesLayoutWrapper } from "@/layouts/parties";
import { NextSeo } from "next-seo";

function PartiesPage() {
  return (
    <Fragment>
      <NextSeo title="Parties" />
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
            <EmptyTitle>Party Not Selected!</EmptyTitle>
            <EmptyDescription>
              Click any party to view their transactions.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      </div>
    </Fragment>
  );
}

PartiesLayoutWrapper(PartiesPage);
export default PartiesPage;

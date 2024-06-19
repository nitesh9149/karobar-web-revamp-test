import React from "react";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty-state";
import Image from "next/image";
import { NextSeo } from "next-seo";
import { IncomeLayoutWrapper } from "@/layouts/income";

export default function IncomePage() {
  return (
    <>
      <NextSeo title="Income" />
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
            <EmptyTitle>Income Category Not Selected!</EmptyTitle>
            <EmptyDescription>
              Click any category to view details.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      </div>
    </>
  );
}

IncomeLayoutWrapper(IncomePage);

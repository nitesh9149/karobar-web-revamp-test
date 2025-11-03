import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty-state";
import { useTranslation } from "@/lib/next-i18next";
import Image from "next/image";
import React from "react";

export const TableEmptySection = ({
  title = "Serial",
  hideDescription = false,
}) => {
  return (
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
          <EmptyTitle>No {title} Found</EmptyTitle>
          {!hideDescription && (
            <EmptyDescription>
              Please search different item name or create a new item.
            </EmptyDescription>
          )}
        </EmptyHeader>
      </Empty>
    </div>
  );
};

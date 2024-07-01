import Image from "next/image";
import React from "react";
import { Empty, EmptyHeader, EmptyTitle } from "../ui/empty-state";

export const ImportEmptySection = ({ isError = false }) => {
  return (
    <div className="h-full grid place-content-center">
      <Empty>
        <figure className="w-[226px] aspect-square mx-auto relative">
          <Image
            fill
            className="object-cover"
            src="/img/empty-list.webp"
            alt="Image for Empty List"
          />
        </figure>
        <EmptyHeader>
          <EmptyTitle>
            No {isError ? "Error" : "Valid"} Data While Importing
          </EmptyTitle>
        </EmptyHeader>
      </Empty>
    </div>
  );
};

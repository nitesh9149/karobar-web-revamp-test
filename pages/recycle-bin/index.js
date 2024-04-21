import React from "react";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty-state";
import Image from "next/image";
import { RecycleBinLayoutWrapper } from "@/layouts/recycle-bin";
import RecycleTypePage from "./[type]";

export const metadata = {
  title: "Recyle Bin",
};

export default function RecycleBinPage() {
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
          <EmptyTitle>Nothing is Selected Yet!</EmptyTitle>
          <EmptyDescription>
            Click any category to view details.{" "}
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    </div>
  );
}

RecycleBinLayoutWrapper(RecycleBinPage);

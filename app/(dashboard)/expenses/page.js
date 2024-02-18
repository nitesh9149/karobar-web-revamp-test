import React from "react";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty-state";
import Image from "next/image";

export const metadata = {
  title: "Expenses",
};

export default function ExpensesPage() {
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
        <EmptyHeader>
          <EmptyTitle>No Expense Found</EmptyTitle>
          <EmptyDescription>
            To add expense to this category, clik on &apos;Add new Expense
            Button&apos;
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    </div>
  );
}

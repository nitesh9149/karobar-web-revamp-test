import React from "react";
import {
  Empty,
  EmptyDescription,
  EmptyFooter,
  EmptyHeader,
  EmptyTitle,
} from "../ui/empty-state";
import Image from "next/image";
import { Button, ButtonLink } from "../ui/button";
import { PlusIcon } from "../icons";

export const PageNotSelectedState = ({ title, description }) => {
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
          <EmptyTitle>{title}</EmptyTitle>
          <EmptyDescription>{description} </EmptyDescription>
        </EmptyHeader>
        <EmptyFooter>
          <ButtonLink
            href="/sales-invoices/create-sales"
            size="3"
            iconStart={PlusIcon}
          >
            Create Sales Invoice
          </ButtonLink>
        </EmptyFooter>
      </Empty>
    </div>
  );
};

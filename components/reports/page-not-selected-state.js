import React from "react";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "../ui/empty-state";
import Image from "next/image";
import { useTranslation } from "@/lib/next-i18next";

export const PageNotSelectedState = ({ title, description }) => {
  const { t } = useTranslation();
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
          <EmptyTitle>{t(title)}</EmptyTitle>
          <EmptyDescription>{t(description)} </EmptyDescription>
        </EmptyHeader>
      </Empty>
    </div>
  );
};

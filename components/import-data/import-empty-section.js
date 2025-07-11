import React from "react";
import Image from "next/image";
import { Empty, EmptyHeader, EmptyTitle } from "../ui/empty-state";
import { useTranslation } from "@/lib/next-i18next";

export const ImportEmptySection = ({ isError = false }) => {
  const { t } = useTranslation();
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
            {t(
              isError
                ? "noErrorDataWhileImporting"
                : "noValidDataWhileImporting",
            )}
          </EmptyTitle>
        </EmptyHeader>
      </Empty>
    </div>
  );
};

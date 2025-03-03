import React from "react";
import Image from "next/image";
import { useTranslation } from "next-i18next";
import { Empty, EmptyTitle } from "../ui/empty-state";

const NotFoundSection = ({ title, type = "" }) => {
  const { t } = useTranslation();
  const translatedTitle = title ?? t("noTransactionsFound");
  return (
    <Empty className="w-full pt-[40px] flex flex-col items-center justify-center gap-6">
      <figure className="relative size-[226px] overflow-hidden">
        <Image
          fill
          alt="not-found"
          src={`/img/${
            type === "items"
              ? "no-content.png"
              : type === "parties"
                ? "empty-list.webp"
                : "empty-transaction.png"
          }`}
        />
      </figure>
      <div className="max-w-96">
        <EmptyTitle>{translatedTitle}</EmptyTitle>
      </div>
    </Empty>
  );
};

export { NotFoundSection };

import React, { Fragment } from "react";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty-state";
import Image from "next/image";
import { ItemsLayoutWrapper } from "@/layouts/inventory/items";

import { NextSeo } from "@/lib/next-seo";
import { useTranslation } from "@/lib/next-i18next";

function ItemsDetailPage() {
  const { t } = useTranslation();
  return (
    <Fragment>
      <NextSeo title="itemsDetail" />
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
            <EmptyTitle>{t("itemNotSelected")}!</EmptyTitle>
            <EmptyDescription>
              {t("clickToViewTheirTransactions")}.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      </div>
    </Fragment>
  );
}

ItemsLayoutWrapper(ItemsDetailPage);
export default ItemsDetailPage;

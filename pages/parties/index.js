import { NextSeo } from "next-seo";
import React, { Fragment } from "react";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty-state";
import Image from "next/image";
import { PartiesLayoutWrapper } from "@/layouts/parties";
import { useTranslation } from "next-i18next";

function PartiesPage() {
  const { t } = useTranslation();
  return (
    <Fragment>
      <NextSeo title={t("parties")} />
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
            <EmptyTitle>{t("partyNotSelected")}</EmptyTitle>
            <EmptyDescription>
              {t("clickPartyToViewTransactions")}
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      </div>
    </Fragment>
  );
}

PartiesLayoutWrapper(PartiesPage);
export default PartiesPage;

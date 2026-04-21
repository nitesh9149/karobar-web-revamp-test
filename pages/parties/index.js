import React, { Fragment } from "react";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty-state";
import Image from "next/image";
import { PartiesLayoutWrapper } from "@/layouts/parties";
import { NextSeo } from "@/lib/next-seo";
import { useTranslation } from "@/lib/next-i18next";
import BannerAdSection from "@/features/banner-and-ads/componentss/banner-ad-section";

function PartiesPage() {
  const { t } = useTranslation();
  return (
    <Fragment>
      <NextSeo title="parties" />
      <div className="p-6 h-full">
        <BannerAdSection
          bannerSectionName="webPartiesPage"
          className="h-[64px] -mb-16"
        />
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
      </div>
    </Fragment>
  );
}

PartiesLayoutWrapper(PartiesPage);
export default PartiesPage;

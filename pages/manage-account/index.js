import React from "react";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty-state";
import Image from "next/image";
import { ManageAccountLayoutWrapper } from "@/layouts/manage-account";

import { NextSeo } from "@/lib/next-seo";
import { useTranslation } from "@/lib/next-i18next";

export default function ManageAccountPage() {
  const { t } = useTranslation();
  return (
    <>
      <NextSeo title="manageAccounts" />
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
            <EmptyTitle>{t("accountNotSelected")}</EmptyTitle>
            <EmptyDescription>
              {t("clickAccountToViewTransactions")}
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      </div>
    </>
  );
}

ManageAccountLayoutWrapper(ManageAccountPage);

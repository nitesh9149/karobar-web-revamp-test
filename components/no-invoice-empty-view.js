import Image from "next/image";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "./ui/empty-state";
import { useTranslation } from "@/lib/next-i18next";

function NoInvoiceEmptyView() {
  const { t } = useTranslation();
  return (
    <Empty className="max-w-[356px]">
      <figure className="w-full max-w-[226px] aspect-square  mx-auto relative">
        <Image
          fill
          className="object-cover"
          src="/img/empty-list.webp"
          alt="Image for Empty List"
        />
      </figure>
      <EmptyHeader>
        <EmptyTitle>{t("noInvoiceDataFound")}</EmptyTitle>
        <EmptyDescription>
          {t("searchWithDiffKeywordsOrCreateNewInvoice")}
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}
export { NoInvoiceEmptyView };

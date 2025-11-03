import Image from "next/image";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "./ui/empty-state";
import { useTranslation } from "@/lib/next-i18next";

function NoInvoiceEmptyView({ type }) {
  const { t } = useTranslation();
  const isQuotation = type === "estimate";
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
        <EmptyTitle>
          {t(isQuotation ? "noTransactionsFound" : "noInvoiceDataFound")}
        </EmptyTitle>
        <EmptyDescription>
          {t(
            isQuotation
              ? "trySearchingForOtherKeywords"
              : "searchWithDiffKeywordsOrCreateNewInvoice",
          )}
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}

export { NoInvoiceEmptyView };

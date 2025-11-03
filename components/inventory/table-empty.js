import Image from "next/image";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "../ui/empty-state";
import { useTranslation } from "next-i18next";

function TableEmptySection() {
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
        <EmptyHeader className="max-w-[400px] px-3">
          <EmptyTitle>{t("noItemsFound")}</EmptyTitle>
          <EmptyDescription>{t("addItemsToCategory")}</EmptyDescription>
        </EmptyHeader>
      </Empty>
    </div>
  );
}

export { TableEmptySection };

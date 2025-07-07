import { ImportIcon, PlusIcon } from "@/components/icons";
import { ButtonLink } from "@/components/ui/button";
import {
  Empty,
  EmptyDescription,
  EmptyFooter,
  EmptyTitle,
} from "@/components/ui/empty-state";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import { isCurrentBusinessArchived } from "@/utils";
import Image from "next/image";
import { useTranslation } from "next-i18next";

function ItemsEmptySection() {
  const { t } = useTranslation();
  const isPermissionCreateItem = useStaffPermissionCheck("create_item");
  const isPermissionImportBulk = useStaffPermissionCheck("import_bulk");
  return (
    <Empty className="max-w-[400px] h-full flex flex-col items-center justify-center">
      <figure className="relative w-[226px] h-[226px]">
        <Image
          fill
          alt="No Items"
          src="/img/no-content.png"
          className="w-full h-full object-contain"
        />
      </figure>
      <EmptyTitle>{t("addYourFirstItem")}</EmptyTitle>
      <EmptyDescription>
        {t("clickToAddNewItemAndStartManaging")}
      </EmptyDescription>

      {!isCurrentBusinessArchived() && (
        <EmptyFooter>
          {isPermissionCreateItem && (
            <ButtonLink size="2" iconStart={PlusIcon} href="/inventory/add">
              {t("addNewItem")}
            </ButtonLink>
          )}
          {isPermissionImportBulk && (
            <ButtonLink
              size="2"
              intent="outline"
              iconStart={ImportIcon}
              href="/import-data/items"
            >
              {t("importItems")}
            </ButtonLink>
          )}
        </EmptyFooter>
      )}
    </Empty>
  );
}

export { ItemsEmptySection };

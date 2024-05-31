import { ImportIcon, PlusIcon } from "@/components/icons";
import { ButtonLink } from "@/components/ui/button";
import {
  Empty,
  EmptyDescription,
  EmptyFooter,
  EmptyTitle,
} from "@/components/ui/empty-state";
import Image from "next/image";

function ItemsEmptySection() {
  return (
    <Empty className="max-w-[400px] h-full flex flex-col items-center justify-center">
      <figure className="relative w-[226px] h-[226px]">
        <Image
          fill
          alt="No Parties"
          src="/img/no-parties.png"
          className="w-full h-full object-contain"
        />
      </figure>
      <EmptyTitle>Let&apos;s add your First Item</EmptyTitle>
      <EmptyDescription>
        Click on the add new item button and start managing your items.
      </EmptyDescription>
      <EmptyFooter>
        <ButtonLink size="2" iconStart={PlusIcon} href="/inventory/add">
          Add New Item
        </ButtonLink>
        <ButtonLink
          size="2"
          intent="outline"
          iconStart={ImportIcon}
          href="/import-data/items"
        >
          Import Items
        </ButtonLink>
      </EmptyFooter>
    </Empty>
  );
}

export { ItemsEmptySection };

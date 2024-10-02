import { PlusIcon } from "@/components/icons";
import { Button, ButtonLink } from "@/components/ui/button";
import {
  Empty,
  EmptyDescription,
  EmptyFooter,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty-state";
import Image from "next/image";

function EmptyTransactionState({ title, description, linkTitle, link }) {
  return (
    <section className="h-full grid place-items-center">
      <Empty className="max-w-[400px]">
        <div className="m-auto pb-6 flex justify-center">
          <Image
            className="w-[200px] h-[222px] object-contain"
            src="/img/empty-transaction.png"
            width={200}
            height={222}
            alt="empty transaction image"
          />
        </div>
        <EmptyHeader>
          <EmptyTitle className="font-semibold">{title}</EmptyTitle>
          <EmptyDescription>{description}</EmptyDescription>
        </EmptyHeader>
        {link && (
          <EmptyFooter>
            <ButtonLink iconStart={PlusIcon} href={link}>
              {linkTitle}
            </ButtonLink>
          </EmptyFooter>
        )}
      </Empty>
    </section>
  );
}
export { EmptyTransactionState };

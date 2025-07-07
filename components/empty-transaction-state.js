import { PlusIcon } from "@/components/icons";
import { ButtonLink } from "@/components/ui/button";
import {
  Empty,
  EmptyDescription,
  EmptyFooter,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty-state";
import mixpanel from "@/lib/mixpanel";
import Image from "next/image";
import { TRANSACTION_TYPE } from "@/features/transaction/constants";
import { useTranslation } from "@/lib/next-i18next";
import { isCurrentBusinessArchived } from "@/utils";

function EmptyTransactionState({
  // type that will get sent to mixpanel events
  type,
  title,
  description,
  linkTitle,
  link,
}) {
  const { t } = useTranslation();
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
          <EmptyTitle className="font-semibold">{t(title)}</EmptyTitle>
          <EmptyDescription>{t(description)}</EmptyDescription>
        </EmptyHeader>
        {link && !isCurrentBusinessArchived() && (
          <EmptyFooter>
            <ButtonLink
              iconStart={PlusIcon}
              href={link}
              onClick={() => {
                mixpanel.trackTransactionCTA({
                  // Mobile is sending quotation for estimate transaction type So for
                  // consistency we are also sending quotation text rather than estimate
                  type:
                    type === TRANSACTION_TYPE.quotation ? "quotation" : type,
                  isBtn: true,
                });
              }}
            >
              {t(linkTitle)}
            </ButtonLink>
          </EmptyFooter>
        )}
      </Empty>
    </section>
  );
}
export { EmptyTransactionState };

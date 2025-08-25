import * as Accordion from "@radix-ui/react-accordion";
import { usePaymentAccounts } from "@/features/payment-accounts/queries-mutations";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { BodySm, BodyXs } from "@/components/ui/typography";
import { UnfoldIcon } from "@/components/icons";
import { cn } from "@/utils";
import { PAYMENT_ACCOUNT_TYPE_ICON_CLASSNAME_MAPPINGS } from "@/data/constants";
import { usePrivacyMode } from "@/hooks/use-privacy-mode";
import { useTranslation } from "@/lib/next-i18next";

function TotalBalanceSection() {
  const { t } = useTranslation();
  const privacyMode = usePrivacyMode();
  const { data } = usePaymentAccounts();

  const currencyPositionFormatter = useCurrencyPositionFormatter({
    privacyMode,
  });

  const totalBalance =
    data?.reduce((acc, account) => acc + account.net_amount, 0) ?? 0;

  return (
    <Accordion.Root className="space-y-6" type="multiple">
      <Accordion.Item
        value="item-1"
        className="p-4 rounded-5 border border-border bg-background"
      >
        <Accordion.Trigger className="w-full flex items-center justify-between">
          <div className="flex text-left flex-col gap-1">
            <BodySm as="h3">{`${t("totalBalance")} (${t("cashAndBank")})`}</BodySm>
            <BodySm className="text-default text-18 font-semibold">
              {currencyPositionFormatter(totalBalance)}
            </BodySm>
          </div>
          <UnfoldIcon />
        </Accordion.Trigger>
        <Accordion.Content className="mt-3 pt-3 border-t border-soft">
          <ul>
            {data?.map((paymentAccount) => {
              const iconAndClassName =
                PAYMENT_ACCOUNT_TYPE_ICON_CLASSNAME_MAPPINGS[
                  paymentAccount.account_type
                ];

              return (
                <li
                  className="flex  gap-x-3 items-center py-3"
                  key={paymentAccount.idx}
                >
                  <div
                    className={cn(
                      "size-10 rounded-4 flex items-center justify-center",
                      iconAndClassName.className,
                    )}
                  >
                    {iconAndClassName.icon}
                  </div>
                  <div className="space-y-1">
                    <BodyXs as="h3" className="text-default-tertiary">
                      {paymentAccount.account_name}
                    </BodyXs>
                    <BodyXs className="text-14 font-medium text-default">
                      {currencyPositionFormatter(paymentAccount.net_amount)}
                    </BodyXs>
                  </div>
                </li>
              );
            })}
          </ul>
        </Accordion.Content>
      </Accordion.Item>
    </Accordion.Root>
  );
}

export { TotalBalanceSection };

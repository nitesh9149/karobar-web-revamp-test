import * as Accordion from "@radix-ui/react-accordion";
import { usePaymentAccounts } from "@/features/payment-accounts/queries-mutations";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { BodySm, BodyXs } from "@/components/ui/typography";
import { UnfoldIcon } from "@/components/icons";
import { cn } from "@/utils";

const PAYMENT_ACCOUNT_TYPE_ICON_CLASSNAME_MAPPINGS = {
  bank: {
    className: "bg-surface-info",
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="20"
        height="20"
        fill="none"
        viewBox="0 0 20 20"
      >
        <path
          fill="#3E63DD"
          d="M4.167 14.167V8.334h1.666v5.833H4.167zm5 0V8.334h1.666v5.833H9.167zm-7.5 3.333v-1.666h16.666V17.5H1.667zm12.5-3.333V8.334h1.666v5.833h-1.666zm-12.5-7.5V5L10 .833 18.333 5v1.667H1.667z"
        ></path>
      </svg>
    ),
  },

  cash: {
    className: "bg-surface-primary",
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="20"
        height="20"
        fill="none"
        viewBox="0 0 20 20"
      >
        <path
          fill="#3AB98D"
          d="M2.5 16.667c-.458 0-.85-.163-1.177-.49A1.605 1.605 0 01.833 15V5.834H2.5V15h14.167v1.667H2.5zm3.333-3.334c-.458 0-.85-.163-1.177-.49a1.605 1.605 0 01-.49-1.176V5c0-.458.164-.85.49-1.177.327-.326.719-.49 1.177-.49H17.5c.458 0 .85.164 1.177.49.326.326.49.719.49 1.177v6.667c0 .458-.164.85-.49 1.177-.326.326-.719.49-1.177.49H5.833zM7.5 11.668c0-.458-.163-.85-.49-1.177A1.605 1.605 0 005.833 10v1.667H7.5zm8.333 0H17.5V10c-.458 0-.85.163-1.177.49-.327.326-.49.719-.49 1.177zm-4.166-.833c.694 0 1.284-.244 1.77-.73a2.41 2.41 0 00.73-1.77c0-.695-.243-1.285-.73-1.771a2.41 2.41 0 00-1.77-.73 2.41 2.41 0 00-1.771.73 2.41 2.41 0 00-.73 1.77c0 .695.244 1.285.73 1.771s1.076.73 1.77.73zM5.833 6.667c.459 0 .851-.163 1.177-.49.327-.326.49-.718.49-1.177H5.833v1.667zm11.667 0V5h-1.667c0 .458.163.85.49 1.177.326.327.719.49 1.177.49z"
        ></path>
      </svg>
    ),
  },

  wallet: {
    className: "bg-surface-secondary",
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="20"
        height="20"
        fill="none"
        viewBox="0 0 20 20"
      >
        <path
          fill="#E54666"
          d="M4.167 17.5c-.459 0-.851-.163-1.177-.49a1.605 1.605 0 01-.49-1.177V4.167c0-.459.163-.851.49-1.177.326-.327.718-.49 1.177-.49h11.666c.459 0 .851.163 1.177.49.327.326.49.718.49 1.177h-6.667c-.986 0-1.788.309-2.406.927C7.81 5.712 7.5 6.514 7.5 7.5v5c0 .986.309 1.788.927 2.406.618.618 1.42.927 2.406.927H17.5c0 .459-.163.851-.49 1.177-.326.327-.718.49-1.177.49H4.167zm6.666-3.333c-.458 0-.85-.163-1.177-.49a1.605 1.605 0 01-.49-1.177v-5c0-.458.164-.85.49-1.177.327-.326.719-.49 1.177-.49h5.834c.458 0 .85.164 1.177.49.326.326.49.719.49 1.177v5c0 .458-.164.85-.49 1.177-.327.327-.719.49-1.177.49h-5.834zm2.5-2.917c.361 0 .66-.118.896-.354s.354-.535.354-.896-.118-.66-.354-.896a1.214 1.214 0 00-.896-.354c-.36 0-.66.118-.896.354a1.214 1.214 0 00-.354.896c0 .361.118.66.354.896.237.236.535.354.896.354z"
        ></path>
      </svg>
    ),
  },
};

function TotalBalanceSection() {
  const { data } = usePaymentAccounts();
  const currencyPositionFormatter = useCurrencyPositionFormatter();

  const totalBalance =
    data?.reduce((acc, account) => acc + account.net_amount, 0) ?? 0;

  return (
    <Accordion.Root className="space-y-6" type="multiple">
      <Accordion.Item
        className="p-4 rounded-5 border border-border bg-background"
        value="item-1"
      >
        <Accordion.Trigger className="w-full flex items-center justify-between">
          <div className="flex text-left flex-col gap-1">
            <BodySm as="h3">Total Balance (Cash + Bank)</BodySm>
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
                      iconAndClassName.className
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

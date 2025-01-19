import { CaretRight, InfoIcon } from "@/components/icons";
import { Card, CardBody, CardSeparator } from "@/components/ui/card";
import { IconButton } from "@/components/ui/icon-button";
import { Switch } from "@/components/ui/switch";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { BodyMd, BodySm } from "@/components/ui/typography";
import { debounce } from "lodash";
import React from "react";
import { DecimalPlacesSection } from "../inventory/manage-inventory-section";
import { useShallow } from "zustand/react/shallow";
import { useUpdateTransactionSettings } from "@/query-mutations/transaction-settings";
import Link from "next/link";
import { useBusinessStore } from "@/stores/business";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import mixpanel from "@/lib/mixpanel";

export const ManageTransactionsSection = () => {
  const { mutate } = useUpdateTransactionSettings();
  const { isPersonalFinance, transactionSettings, updateTransactionSettings } =
    useBusinessStore(
      useShallow((state) => ({
        isPersonalFinance: state.business.isPersonalFinance,
        transactionSettings: state.settings.transactionSettings,
        updateTransactionSettings: state.updateTransactionSettings,
      }))
    );

  const isPermissionViewIncomeExpense = useStaffPermissionCheck(
    "view_income_expense"
  );

  return (
    <div className="space-y-8 w-full">
      <div className="space-y-4">
        {getTransactionSettingCards(isPersonalFinance)
          .filter(Boolean)
          .map(({ title, description, value, mutateValue, trackingName }) => (
            <Card key={value} className="flex-row items-center">
              <CardBody>
                <BodyMd className="font-semibold">{title}</BodyMd>
                <BodySm>{description}</BodySm>
              </CardBody>
              <Switch
                defaultChecked={transactionSettings?.[value] ?? false}
                onCheckedChange={debounce((checked) => {
                  mixpanel.trackTransactionSettings({
                    [trackingName]: checked,
                  });
                  updateTransactionSettings({ [value]: checked });
                  mutate({ meta: { [mutateValue]: checked } });
                }, 300)}
              />
            </Card>
          ))}
        {transactionSettings.enableIncomeTransaction &&
          isPermissionViewIncomeExpense && (
            <Card
              href="/settings/feature-settings/transactions/manage-income-categories"
              className="flex-row items-center"
            >
              <CardBody>
                <BodyMd className="font-semibold">
                  Manage Income Categories
                </BodyMd>
              </CardBody>

              <IconButton label="Manage Invoice Styles" intent="ghost">
                <CaretRight />
              </IconButton>
            </Card>
          )}
        {isPermissionViewIncomeExpense && (
          <Card
            href="/settings/feature-settings/transactions/manage-expense-categories"
            className="flex-row items-center"
          >
            <CardBody>
              <BodyMd className="font-semibold">
                Manage Expense Categories
              </BodyMd>
            </CardBody>
            <IconButton label="Manage Invoice Styles" intent="ghost">
              <CaretRight />
            </IconButton>
          </Card>
        )}
      </div>
      {!isPersonalFinance && (
        <div>
          <Card className="md:flex-col gap-4">
            <div className="w-full flex justify-between items-center">
              <div className="flex flex-col gap-1 justify-center">
                <BodyMd className="font-semibold">
                  Enable Transaction Prefixes
                </BodyMd>
                <BodySm>
                  By enabling prefix, you can manage invoice with multiple
                  number.
                </BodySm>
              </div>
              <Switch
                defaultChecked={
                  transactionSettings?.enableTransactionPrefixes || false
                }
                onCheckedChange={debounce((checked) => {
                  mixpanel.trackTransactionSettings({
                    transactionPrefix: checked,
                  });
                  updateTransactionSettings({
                    enableTransactionPrefixes: checked,
                  });
                  mutate({ meta: { enable_transaction_prefixes: checked } });
                }, 300)}
              />
            </div>
            {transactionSettings?.enableTransactionPrefixes && (
              <>
                <CardSeparator />
                {prefixLinks.map(({ title, href }) => {
                  return (
                    <Link
                      key={href}
                      href={href}
                      className="w-full flex items-center justify-between cursor-pointer"
                    >
                      <BodyMd className="font-normal">{title}</BodyMd>
                      <IconButton
                        label={`Manage ${title} Prefix`}
                        intent="ghost"
                      >
                        <CaretRight />
                      </IconButton>
                    </Link>
                  );
                })}
              </>
            )}
          </Card>
        </div>
      )}

      {isPersonalFinance ? null : (
        <div className="space-y-2">
          <BodyMd className="font-medium text-default-tertiary">
            Others Settings
          </BodyMd>
          <div className="bg-background overflow-hidden rounded-4 px-4 border border-soft divide-y divide-soft">
            {getOtherSettings(isPersonalFinance)
              .filter(Boolean)
              .map(({ title, info, value, mutateValue, trackingName }) => (
                <div
                  key={value}
                  className="flex items-center justify-between py-4 space-y-4"
                >
                  <div className="flex gap-2 items-center">
                    <BodyMd className="font-normal">{title}</BodyMd>
                    {/* <Tooltip>
                      <TooltipTrigger asChild>
                        <IconButton intent="ghost" size="1" className="p-1.5">
                          <InfoIcon />
                        </IconButton>
                      </TooltipTrigger>
                      <TooltipContent className="max-w-40" title={info} />
                    </Tooltip> */}
                  </div>
                  {value === "decimalPlaces" ? (
                    <DecimalPlacesSection
                      value={transactionSettings.decimalPlaces}
                      onChange={debounce((value) => {
                        updateTransactionSettings({ decimalPlaces: value });
                        mutate({ meta: { decimal_places: value } });
                      }, 300)}
                    />
                  ) : (
                    <Switch
                      defaultChecked={transactionSettings?.[value] ?? false}
                      onCheckedChange={debounce((checked) => {
                        mixpanel.trackTransactionSettings({
                          [trackingName]: checked,
                        });
                        updateTransactionSettings({ [value]: checked });
                        mutate({ meta: { [mutateValue]: checked } });
                      }, 300)}
                    />
                  )}
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
};

const getTransactionSettingCards = (isPersonalFinance) => {
  return [
    isPersonalFinance
      ? null
      : {
          title: "Set Cash Sale by Default",
          description:
            "By enabling this setting, every transaction will be recorded as cash transaction.",
          value: "setCashSaleByDefault",
          mutateValue: "set_cash_sale_by_default",
          trackingName: "defaultCashSale",
        },
    // {
    //   title: "Transaction Link Sharing",
    //   description: "You can share transaction link to your parties.",
    //   value: "transactionLinkSharing",
    //   mutateValue: "transaction_link_sharing",
    // },
    isPersonalFinance
      ? null
      : {
          title: "Enable Due Date Reminder",
          description:
            "You can record the due collection date for unpaid invoices.",
          value: "enableDueDateRemainder",
          mutateValue: "enable_due_date_remainder",
          trackingName: "enableDueDate",
        },

    isPersonalFinance
      ? null
      : {
          title: "Enable Other Income Transaction",
          description:
            "By enabling this you can enable other income transaction.",
          value: "enableIncomeTransaction",
          mutateValue: "enable_income_transaction",
          trackingName: "incomeTransaction",
        },
  ];
};

function getOtherSettings(isPersonalFinance) {
  return [
    isPersonalFinance
      ? null
      : {
          title: "Enable Additional Charges",
          info: "info",
          value: "enableAdditionalCharges",
          mutateValue: "enable_additional_charges",
          trackingName: "additionalCharges",
        },
    isPersonalFinance
      ? null
      : {
          title: "Enable Round Off",
          info: "info",
          value: "enableRoundOff",
          mutateValue: "enable_round_off",
          trackingName: "roundOff",
        },
    // {
    //   title: "Amount (Upto Decimal Places)",
    //   info: "info",
    //   value: "decimalPlaces",
    //   mutateValue: "decimal_places",
    // },
  ];
}

const prefixLinks = [
  {
    title: "Sales Prefix",
    href: "/settings/feature-settings/transactions/prefix/sale",
  },
  {
    title: "Sales Return Prefix",
    href: "/settings/feature-settings/transactions/prefix/sale-return",
  },
  {
    title: "Payment In Prefix",
    href: "/settings/feature-settings/transactions/prefix/payment-in",
  },
  {
    title: "Quotation Prefix",
    href: "/settings/feature-settings/transactions/prefix/estimate",
  },
];

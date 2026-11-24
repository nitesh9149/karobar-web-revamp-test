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
import { useRemoteFeatureEnabled } from "@/hooks/use-remote-feature-flag";
import { useDeliveryNoteEnabled } from "@/hooks/use-delivery-note-enabled";
import { useSalesPurchaseOrderEnabled } from "@/hooks/use-sales-purchase-order-enabled";
import mixpanel from "@/lib/mixpanel";
import { useTranslation } from "next-i18next";

export const ManageTransactionsSection = () => {
  const { t } = useTranslation();
  const { mutate } = useUpdateTransactionSettings();
  const { isPersonalFinance, transactionSettings, updateTransactionSettings } =
    useBusinessStore(
      useShallow((state) => ({
        isPersonalFinance: state.business.isPersonalFinance,
        transactionSettings: state.settings.transactionSettings,
        updateTransactionSettings: state.updateTransactionSettings,
      })),
    );

  const isPermissionViewIncomeExpense = useStaffPermissionCheck(
    "view_income_expense",
  );
  const isPermissionViewSale = useStaffPermissionCheck("view_sale");
  const isPermissionViewPurchase = useStaffPermissionCheck("view_purchase");

  const isPermissionCreateSale = useStaffPermissionCheck("create_sale");
  const isPermissionCreatePurchase = useStaffPermissionCheck("create_purchase");
  const isPermissionCreateIncomeExpense = useStaffPermissionCheck(
    "create_income_expense",
  );

  const isPermissionEditSale = useStaffPermissionCheck("edit_sale");
  const isPermissionEditPurchase = useStaffPermissionCheck("edit_purchase");
  const isPermissionEditIncomeExpense = useStaffPermissionCheck(
    "edit_income_expense",
  );

  const canCreateOrEditTransactionPrefixes =
    isPermissionCreateSale || isPermissionEditSale;

  const canResetTransactionSerialNumber =
    isPermissionCreateSale ||
    isPermissionCreatePurchase ||
    isPermissionCreateIncomeExpense ||
    isPermissionEditSale ||
    isPermissionEditPurchase ||
    isPermissionEditIncomeExpense;

  const canEnableOtherIncomeTransaction =
    isPermissionCreateIncomeExpense ||
    isPermissionEditIncomeExpense ||
    isPermissionViewIncomeExpense;

  const canEnableDeliveryNote =
    isPermissionCreateSale || isPermissionEditSale || isPermissionViewSale;

  // sales orders sit under sale permissions, purchase orders under purchase
  const canEnableSalesPurchaseOrder =
    canEnableDeliveryNote ||
    isPermissionCreatePurchase ||
    isPermissionEditPurchase ||
    isPermissionViewPurchase;

  // a feature switched off in the remote config can't be turned on here
  const isDeliveryNoteRemoteEnabled = useRemoteFeatureEnabled("delivery_note");
  const isSalesPurchaseOrderRemoteEnabled = useRemoteFeatureEnabled(
    "sales_purchase_order",
  );

  // prefixes of a transaction type that is switched off (remotely or in the
  // business settings) aren't listed either
  const isDeliveryNoteEnabled = useDeliveryNoteEnabled();
  const isSalesPurchaseOrderEnabled = useSalesPurchaseOrderEnabled();
  const featureEnabled = {
    delivery_note: isDeliveryNoteEnabled,
    sales_purchase_order: isSalesPurchaseOrderEnabled,
  };
  const visiblePrefixLinks = prefixLinks.filter(
    ({ feature }) => !feature || featureEnabled[feature],
  );

  const hasPermissionForTransactions =
    isPermissionCreateSale ||
    isPermissionEditSale ||
    isPermissionCreatePurchase ||
    isPermissionEditPurchase;

  return (
    <div className="space-y-8 w-full">
      <div className="space-y-4">
        {getTransactionSettingCards(
          isPersonalFinance,
          canEnableOtherIncomeTransaction,
          hasPermissionForTransactions,
        )
          .filter(Boolean)
          .map(({ title, description, value, mutateValue, trackingName }) => (
            <Card key={value} className="flex-row items-center">
              <CardBody>
                <BodyMd className="font-semibold">{t(title)}</BodyMd>
                <BodySm>{t(description)}</BodySm>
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
              className="flex-row items-center"
              href="/settings/feature-settings/transactions/manage-income-categories"
            >
              <CardBody>
                <BodyMd className="font-semibold">
                  {t("manageIncomeCategories")}
                </BodyMd>
              </CardBody>

              <IconButton label="Manage Invoice Styles" intent="ghost">
                <CaretRight />
              </IconButton>
            </Card>
          )}
        {isPermissionViewIncomeExpense && (
          <Card
            className="flex-row items-center"
            href="/settings/feature-settings/transactions/manage-expense-categories"
          >
            <CardBody>
              <BodyMd className="font-semibold">
                {t("manageExpenseCategories")}
              </BodyMd>
            </CardBody>
            <IconButton label="Manage Invoice Styles" intent="ghost">
              <CaretRight />
            </IconButton>
          </Card>
        )}
      </div>
      {!isPersonalFinance && canCreateOrEditTransactionPrefixes && (
        <div>
          <Card className="md:flex-col gap-4">
            <div className="w-full flex justify-between items-center">
              <div className="flex flex-col gap-1 justify-center">
                <BodyMd className="font-semibold">
                  {t("enableTransactionPrefixes")}
                </BodyMd>
                <BodySm>{t("manageInvoiceWithMultipleNumber")}</BodySm>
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
                {visiblePrefixLinks.map(({ title, href }) => {
                  return (
                    <Link
                      key={href}
                      href={href}
                      className="w-full flex items-center justify-between cursor-pointer"
                    >
                      <BodyMd className="font-normal">{t(title)}</BodyMd>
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

      {!isPersonalFinance && (
        <div className="space-y-2">
          <BodyMd className="font-medium text-default-tertiary">
            {t("transactionOptions")}
          </BodyMd>
          <div className="bg-background overflow-hidden rounded-4 px-4 border border-soft divide-y divide-soft">
            {getTransactionOptions(
              canEnableOtherIncomeTransaction,
              isDeliveryNoteRemoteEnabled && canEnableDeliveryNote,
              isSalesPurchaseOrderRemoteEnabled && canEnableSalesPurchaseOrder,
            )
              .filter(Boolean)
              .map(({ title, value, mutateValue, trackingName }) => (
                <div
                  key={value}
                  className="flex items-center justify-between py-4 space-y-4"
                >
                  <div className="flex gap-2 items-center">
                    <BodyMd className="font-normal">{t(title)}</BodyMd>
                    {/* {info && (
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <IconButton intent="ghost" size="1">
                            <InfoIcon />
                          </IconButton>
                        </TooltipTrigger>
                        <TooltipContent className="max-w-64" title={info} />
                      </Tooltip>
                    )} */}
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

      {isPersonalFinance || !hasPermissionForTransactions ? null : (
        <div className="space-y-2">
          <BodyMd className="font-medium text-default-tertiary">
            {t("othersSettings")}
          </BodyMd>
          <div className="bg-background overflow-hidden rounded-4 px-4 border border-soft divide-y divide-soft">
            {getOtherSettings(isPersonalFinance)
              .filter(Boolean)
              .map(({ title, value, mutateValue, trackingName }) => (
                <div
                  key={value}
                  className="flex items-center justify-between py-4 space-y-4"
                >
                  <div className="flex gap-2 items-center">
                    <BodyMd className="font-normal">{t(title)}</BodyMd>
                    {/* {info && (
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <IconButton intent="ghost" size="1">
                            <InfoIcon />
                          </IconButton>
                        </TooltipTrigger>
                        <TooltipContent className="max-w-64" title={info} />
                      </Tooltip>
                    )} */}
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

            {canResetTransactionSerialNumber && (
              <Link
                href="/settings/feature-settings/transactions/reset-serial-number"
                className="w-full flex items-center justify-between cursor-pointer py-4 space-y-4"
              >
                <div className="flex gap-2 items-center">
                  <BodyMd className="font-normal">
                    {t("resetTransactionSerialNumber")}
                  </BodyMd>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <IconButton intent="ghost" size="1">
                        <InfoIcon />
                      </IconButton>
                    </TooltipTrigger>
                    <TooltipContent
                      className="max-w-64"
                      title="resetTransactionSerialNumberInfo"
                    />
                  </Tooltip>
                </div>

                <IconButton label="resetTransactionSerialNumber" intent="ghost">
                  <CaretRight />
                </IconButton>
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

const getTransactionSettingCards = (
  isPersonalFinance,
  canEnableOtherIncomeTransaction,
  hasPermissionForTransactions,
) => {
  return [
    isPersonalFinance || !hasPermissionForTransactions
      ? null
      : {
          title: "setCashSaleByDefault",
          description: "setCashSaleByDefaultDesc",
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
    isPersonalFinance || !hasPermissionForTransactions
      ? null
      : {
          title: "enableDueDateReminder",
          description: "enableDueDateReminderDesc",
          value: "enableDueDateReminder",
          mutateValue: "enable_due_date_reminder",
          trackingName: "enableDueDate",
        },

    // isPersonalFinance || !canEnableOtherIncomeTransaction
    //   ? null
    //   : {
    //       title: "enableOtherIncomeTransaction",
    //       description: "enableOtherIncomeTransactionDesc",
    //       value: "enableIncomeTransaction",
    //       mutateValue: "enable_income_transaction",
    //       trackingName: "incomeTransaction",
    //     },
  ];
};

function getOtherSettings(isPersonalFinance) {
  return [
    isPersonalFinance
      ? null
      : {
          title: "enableAdditionalCharges",
          value: "enableAdditionalCharges",
          mutateValue: "enable_additional_charges",
          trackingName: "additionalCharges",
        },
    isPersonalFinance
      ? null
      : {
          title: "enableRoundOff",
          value: "enableRoundOff",
          mutateValue: "enable_round_off",
          trackingName: "roundOff",
        },
    // isPersonalFinance
    //   ? null
    //   : {
    //       title: "resetTransactionSerialNumber",
    //       value: "resetTransactionSerialNumber",
    //       mutateValue: "reset_transaction_serial_number",
    //       trackingName: "resetTransactionSerialNumber",
    //       info: "resetTransactionSerialNumberInfo",
    //     },
    // {
    //   title: "Amount (Upto Decimal Places)",
    //   info: "info",
    //   value: "decimalPlaces",
    //   mutateValue: "decimal_places",
    // },
  ];
}

function getTransactionOptions(
  canEnableOtherIncomeTransaction,
  canEnableDeliveryNote,
  canEnableSalesPurchaseOrder,
) {
  return [
    canEnableOtherIncomeTransaction && {
      title: "otherIncome",
      value: "enableIncomeTransaction",
      mutateValue: "enable_income_transaction",
      trackingName: "incomeTransaction",
    },
    canEnableDeliveryNote && {
      title: "deliveryNote",
      value: "enableDeliveryNote",
      mutateValue: "enable_delivery_note",
      trackingName: "deliveryNote",
    },
    canEnableSalesPurchaseOrder && {
      title: "salesPurchaseOrder",
      value: "enableSalesPurchaseOrder",
      mutateValue: "enable_sales_purchase_order",
      trackingName: "salesPurchaseOrder",
    },
  ];
}

const prefixLinks = [
  {
    title: "salesPrefix",
    href: "/settings/feature-settings/transactions/prefix/sale",
  },
  {
    title: "salesReturnPrefix",
    href: "/settings/feature-settings/transactions/prefix/sale-return",
  },
  {
    title: "paymentInPrefix",
    href: "/settings/feature-settings/transactions/prefix/payment-in",
  },
  {
    title: "quotationPrefix",
    href: "/settings/feature-settings/transactions/prefix/estimate",
  },
  {
    title: "salesOrderPrefix",
    href: "/settings/feature-settings/transactions/prefix/sales-order",
    feature: "sales_purchase_order",
  },
  {
    title: "purchaseOrderPrefix",
    href: "/settings/feature-settings/transactions/prefix/purchase-order",
    feature: "sales_purchase_order",
  },
  {
    title: "deliveryNotePrefix",
    href: "/settings/feature-settings/transactions/prefix/delivery-note",
    feature: "delivery_note",
  },
];

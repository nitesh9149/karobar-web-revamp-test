import { InfoIcon } from "@/components/icons";
import { Card, CardBody } from "@/components/ui/card";
import { IconButton } from "@/components/ui/icon-button";
import { Switch } from "@/components/ui/switch";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { BodyMd, BodySm } from "@/components/ui/typography";
import { useTransactionSettings } from "@/context/transaction-settings";
import { useUpdateTransactionSettings } from "@/query-mutations/transaction-settings";
import { debounce } from "lodash";
import React from "react";
import { DecimalPlacesSection } from "../inventory/manage-inventory-section";

export const ManageTransactionsSection = ({ settings }) => {
  const { mutate } = useUpdateTransactionSettings();
  const { updateTransactionSettings } = useTransactionSettings();

  return (
    <div className="space-y-8 w-full">
      <div className="space-y-4">
        {transactionSettings.map(({ title, description, value }) => (
          <Card key={value} className="flex-row items-center">
            <CardBody>
              <BodyMd className="font-semibold">{title}</BodyMd>
              <BodySm>{description}</BodySm>
            </CardBody>
            <Switch
              defaultChecked={settings?.[value] ?? false}
              onCheckedChange={debounce((checked) => {
                const mutateData = { [value]: checked };
                updateTransactionSettings(mutateData);
                mutate({ meta: mutateData });
              }, 300)}
            />
          </Card>
        ))}
      </div>
      <div className="space-y-2">
        <BodyMd className="font-medium text-default-tertiary">
          Others Settings
        </BodyMd>
        <div className="bg-background overflow-hidden rounded-4 px-4 border border-soft divide-y divide-soft">
          {otherSettings.map(({ title, info, value }) => (
            <div
              key={value}
              className="flex items-center justify-between py-4 space-y-4"
            >
              <div className="flex gap-2 items-center">
                <BodyMd className="font-normal">{title}</BodyMd>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <IconButton intent="ghost" size="1" className="p-1.5">
                      <InfoIcon />
                    </IconButton>
                  </TooltipTrigger>
                  <TooltipContent className="max-w-40" title={info} />
                </Tooltip>
              </div>
              {value === "decimal_places" ? (
                <DecimalPlacesSection
                  value={1}
                  onChange={debounce((value) => {
                    const mutateData = { decimal_places: value };
                    updateTransactionSettings(mutateData);
                    mutate({ meta: mutateData });
                  }, 300)}
                />
              ) : (
                <Switch
                  defaultChecked={settings?.[value] ?? false}
                  onCheckedChange={debounce((checked) => {
                    const mutateData = { [value]: checked };
                    updateTransactionSettings(mutateData);
                    mutate({ meta: mutateData });
                  }, 300)}
                />
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const transactionSettings = [
  {
    title: "Set Cash Sale by Default",
    description:
      "By enabling this setting, every transaction will be recorded as cash transaction.",
    value: "set_cash_sale_by_default",
  },
  {
    title: "Transaction Link Sharing",
    description: "You can share transaction link to your parties.",
    value: "transaction_link_sharing",
  },
  {
    title: "Enable Income Transaction",
    description: "By enabling this you can add income transaction.",
    value: "enable_income_transaction",
  },
];

const otherSettings = [
  {
    title: "Enable Additional Charges",
    info: "info",
    value: "enable_additional_charges",
  },
  {
    title: "Enable Round Off",
    info: "info",
    value: "enable_round_off",
  },
  {
    title: "Amount (Upto Decimal Places)",
    info: "info",
    value: "decimal_places",
  },
];

"use client";
import React, { useState } from "react";
import { BodyMd, BodySm } from "../../ui/typography";
import { CaretRight, InfoIcon, MinusIcon, PlusIcon } from "../../icons";
import { Switch } from "../../ui/switch";
import {
  Card,
  CardBody,
  CardBodyWrapper,
  CardSeparator,
  CardWrapper,
} from "@/components/ui/card";
import { IconButton } from "@/components/ui/icon-button";
import Link from "next/link";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DefaultUnitDialogContent,
  DefaultUnitForm,
} from "../../default-unit-form";
import {
  ButtonRadioGroup,
  ButtonRadioItem,
} from "@/components/ui/button-radio-group";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Select,
  SelectContent,
  SelectItemWithItemText,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SerialNumberForm } from "./serial-number-form";
import { useUpdateInventorySettings } from "@/query-mutations/inventory-settings";
import { debounce } from "lodash";
import { useInventorySettings } from "@/context/inventory-settings";

export const ManageInventorySections = ({ settings }) => {
  const [stockCalculatedBy, setStockCalcultedBy] = useState(
    settings?.stock_value_calculation_by || "sales_price"
  );
  const [quantity, setQuantity] = useState(settings?.decimal_places || 1);
  const { mutate } = useUpdateInventorySettings();
  const { updateInventorySettings } = useInventorySettings();

  const updateBackendValue = debounce(() => {
    mutate({ meta: { stock_value_calculation_by: value } });
  }, 300);

  return (
    <>
      <div className="space-y-4 w-full">
        {/* custom field card */}
        {/* <Card
          href="/settings/feature-settings/inventory/custom-fields"
          className="flex-row items-center"
        >
          <CardBody>
            <BodyMd weight="500">Manage Custom Fields</BodyMd>{" "}
            <BodySm id="manageCustomFields" className="text-12 font-medium">
              Manage Custom Fields for inventory-related information
            </BodySm>
          </CardBody>
          <IconButton
            label="Manage Custom Fields"
            aria-describedby="manageCustomFields"
            intent="ghost"
          >
            <CaretRight />
          </IconButton>
        </Card> */}
        <Card className="flex-row items-center">
          <CardBody>
            <BodyMd id="inventoryImageLabel" weight="500" className="text-left">
              Upload Item Image
            </BodyMd>
            <BodySm id="inventoryImageDesc" className="text-12 font-medium">
              Enable item image uploads to recognize item easily
            </BodySm>
          </CardBody>
          <Switch
            aria-labelledby="inventoryImageLabel"
            aria-describedby="inventoryImageDesc"
            defaultChecked={settings?.upload_image_item || false}
            onCheckedChange={debounce((checked) => {
              mutate({ meta: { upload_image_item: checked } });
            }, 300)}
          />
        </Card>
      </div>
      <div className="space-y-2">
        <BodyMd weight="500" className="text-default-tertiary">
          Pricing & Inventory Management
        </BodyMd>
        <div className="p-4 space-y-5 bg-background rounded-4 border border-soft">
          <InventorySettingsCard
            title="Wholesale Price"
            info="Turn on this setting to enable wholesale pricing for items. Item will be billed at wholesale price if the quantity is greater than or equal to the minimum wholesale quantity."
            checked={settings?.wholesale_price || false}
            onChange={(checked) =>
              mutate({ meta: { wholesale_price: checked } })
            }
          />
          <CardSeparator />
          <InventorySettingsCard
            title="Item Wise Tax"
            info="It enables you to apply tax separately for each item in your sales & purchase transactions. You can use it if you are charging different tax on each item."
            checked={settings?.item_wise_tax || false}
            onChange={(checked) => mutate({ meta: { item_wise_tax: checked } })}
          />
          <CardSeparator />
          <InventorySettingsCard
            title="Market Price (MRP)"
            info="Turn on this setting to store the market price of the item too. You can use it to send the quotation of the items to the customers."
            checked={settings?.mrp || false}
            onChange={(checked) => mutate({ meta: { mrp: checked } })}
          />
          <CardSeparator />
          <InventorySettingsCard
            title="Item Location"
            info="You can enable this feature if you want to store the location of the item too. Later you can use this information to find the item in your store."
            checked={settings?.item_location || false}
            onChange={(checked) => mutate({ meta: { item_location: checked } })}
          />
          <CardSeparator />
          {/* <InventorySettingsCard
            title="Party Wise Item Rate"
            info="If you want to sell items at different prices to different parties then you can enable this feature. With it, the app will remember different sales & purchase price of the same item for different parties and it will show you the last sale/purchase price of the item to the selected party while doing transactions with that party."
            checked={settings?.party_wise_item_rate || false}
            onChange={(checked) =>
              mutate({ meta: { party_wise_item_rate: checked } })
            }
          />
          <CardSeparator /> */}
          {/* <InventorySettingsCard
            title="Item Wise Discount"
            info="It enables you to apply discount separately for ach item in your sales and purchase transactions. You can use it if you are giving discount on each item separately."
            checked={settings?.item_wise_discount || false}
            onChange={(checked) =>
              mutate({ meta: { item_wise_discount: checked } })
            }
          />
          <CardSeparator /> */}
          <div className="space-y-3">
            <InventorySettingsCard
              title="Default Unit"
              info="If your inventory items majorly have the same unit, you can enable it to set the default primary & secondary unit for all new items so that you don't have to add the item unit again. You also can change the unit of the items which doesn't need to have this default unit too."
              aria-label="Show Set Default Unit Section"
              checked={settings?.default_unit?.is_selected || false}
              onChange={(checked) =>
                mutate({
                  meta: {
                    default_unit: {
                      is_selected: checked,
                      primary_unit: "",
                      secondary_unit: "",
                      conversion_rate: "",
                    },
                  },
                })
              }
            />
            {settings?.default_unit?.is_selected && (
              <DefaultUnitDialog units={settings?.default_unit} />
            )}
          </div>
          <CardSeparator />
          <div className="flex flex-col md:flex-row items-start justify-between gap-y-2 md:items-center">
            <div className="flex items-center gap-2">
              <BodyMd weight="400" id="quantityDesc">
                Quantity (Upto Decimal Places)
              </BodyMd>
              <Tooltip>
                <TooltipTrigger asChild>
                  <IconButton intent="ghost" size="1">
                    <InfoIcon />
                  </IconButton>
                </TooltipTrigger>
                <TooltipContent
                  className="max-w-40"
                  title=" Set the number of digits to show after the decimal for the item quantity."
                />
              </Tooltip>
            </div>
            <div className="flex items-center gap-2">
              <IconButton
                onClick={() => {
                  const value = quantity > 0 ? quantity - 1 : quantity;
                  setQuantity(value);
                  mutate({ meta: { decimal_places: value } });
                }}
                disabled={quantity < 1}
                intent="ghost"
                size="2"
                label="Decrease Quantity"
                aria-describedby="quantityDesc"
              >
                <MinusIcon />
              </IconButton>
              <Input
                value={quantity}
                readOnly
                aria-label="Current Quantity"
                className="size-9 text-default"
                onChange={(e) => {
                  setQuantity(e.target.value);
                }}
              />
              <IconButton
                onClick={() => {
                  const value = quantity < 4 ? quantity + 1 : quantity;
                  setQuantity(value);
                  mutate({ meta: { decimal_places: value } });
                }}
                size="2"
                intent="ghost"
                disabled={quantity > 3}
                label="Increase Quantity"
                aria-describedby="quantityDesc"
              >
                <PlusIcon />
              </IconButton>
            </div>
          </div>
        </div>
      </div>
      <div className="space-y-2">
        <BodyMd weight="500" className="text-default-tertiary">
          Others
        </BodyMd>
        <Card className="lg:flex-col lg:items-start">
          <div className="flex items-center gap-2">
            <BodyMd weight="500">Stock Value Calculation Using</BodyMd>
            <Tooltip>
              <TooltipTrigger asChild>
                <IconButton intent="ghost" size="1">
                  <InfoIcon />
                </IconButton>
              </TooltipTrigger>
              <TooltipContent className="max-w-40" title="Stock info" />
            </Tooltip>
          </div>
          <ButtonRadioGroup
            value={stockCalculatedBy}
            onValueChange={(value) => {
              setStockCalcultedBy(value);
              // updateBackendValue();
              debounce(() => {
                console.log("mutate called");
                return mutate({ meta: { stock_value_calculation_by: value } });
              }, 300);
            }}
          >
            {stockCalculationTypes.map(({ label, value }) => (
              <ButtonRadioItem
                key={value}
                value={value}
                intent={
                  value === stockCalculatedBy
                    ? "primaryAccentBordered"
                    : "neutralAccent"
                }
                size="2"
              >
                {label}
              </ButtonRadioItem>
            ))}
          </ButtonRadioGroup>
        </Card>
      </div>
    </>
  );
};

//will be used later
export const TrackingSection = () => {
  const [isBatchTrackingOpen, setBatchTrackingOpen] = useState(false);
  const [alertDays, setAlertDays] = useState(alertTypes[0].value);
  const [isSerialNumberTrackingOpen, setSerialNumberTrackingOpen] =
    useState(false);
  const [serialNumber, setSerialNumber] = useState("");
  return (
    <div className="space-y-2">
      <BodyMd weight="500" className="text-default-tertiary">
        Inventory Tracking By
      </BodyMd>
      <div className="space-y-4">
        <CardWrapper className="md:flex-col">
          <InventorySettingsCard
            title="Batch Tracking"
            info="Track each item unit by assigning a unique number to it, like a IMEI number. This feature is useful if you want to track each individual item transactions of certain products."
            description="Organize items by batches, each with its own pricing and details."
            checked={isBatchTrackingOpen}
            onChange={() => setBatchTrackingOpen(!isBatchTrackingOpen)}
          />
          {isBatchTrackingOpen && (
            <>
              <CardSeparator />
              <CardBodyWrapper className="w-full justify-between">
                <BodySm id="alertLabel" className="font-medium text-default">
                  Alert On Expiry
                </BodySm>
                <Select value={alertDays} onValueChange={setAlertDays}>
                  <SelectTrigger aria-labelledby="alertLabel" intent="ghost">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent align="end">
                    {alertTypes.map(({ label, value }) => (
                      <SelectItemWithItemText key={value} value={value}>
                        {label}
                      </SelectItemWithItemText>
                    ))}
                  </SelectContent>
                </Select>
              </CardBodyWrapper>
            </>
          )}
        </CardWrapper>
        <CardWrapper>
          <InventorySettingsCard
            title="Serial Number Tracking"
            info="Track each item unit by assigning a unique number to it, like a IMEI number. This feature is useful if you want to track each individual item transactions of certain products."
            description="Manage your inventory with serial and IMEI tracking."
            checked={isSerialNumberTrackingOpen}
            onChange={() =>
              setSerialNumberTrackingOpen(!isSerialNumberTrackingOpen)
            }
          />
          {isSerialNumberTrackingOpen && (
            <>
              <CardSeparator />
              <CardBodyWrapper className="w-full justify-between">
                <BodySm id="serialNumDesc" className="font-medium text-default">
                  Rename Serial Number As
                </BodySm>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button
                      iconEnd={CaretRight}
                      intent="outline"
                      size="2"
                      className="font-normal border-none"
                      aria-describedby="serialNumDesc"
                    >
                      Serial Number
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="p-0 max-w-md">
                    <DialogHeader className="border-b-2 border-soft px-6 pt-6 pb-4">
                      <DialogTitle>Rename Serial Number As</DialogTitle>
                    </DialogHeader>
                    <SerialNumberForm
                      number={serialNumber}
                      onChange={(value) => setSerialNumber(value)}
                    />
                  </DialogContent>
                </Dialog>
              </CardBodyWrapper>
            </>
          )}
        </CardWrapper>
      </div>
    </div>
  );
};

const InventorySettingsCard = ({
  title,
  description,
  info = "This is info",
  checked,
  onChange,
  ...props
}) => {
  return (
    <div className="w-full flex justify-between items-center">
      <div className="flex flex-col gap-1 justify-center">
        <div className="flex items-center gap-2">
          <BodyMd weight={description ? "600" : "400"}>{title}</BodyMd>
          {info && (
            <Tooltip>
              <TooltipTrigger asChild>
                <IconButton intent="ghost" size="1">
                  <InfoIcon />
                </IconButton>
              </TooltipTrigger>
              <TooltipContent className="max-w-64" title={info} />
            </Tooltip>
          )}
        </div>
        {description && <BodySm>{description}</BodySm>}
      </div>
      <Switch
        aria-label={title}
        aria-description={description || ""}
        defaultChecked={checked}
        onCheckedChange={debounce(onChange, 300)}
        {...props}
      />
    </div>
  );
};

const DefaultUnitDialog = ({ units }) => {
  const [dialogOpen, setDialogOpen] = useState(false);
  const unitsMutation = useUpdateInventorySettings({
    onSuccess: () => {
      setDialogOpen(false);
    },
    onError: () => {
      console.log("error");
    },
  });

  const onSubmit = (values) => {
    const { primaryUnit, secondaryUnit, conversionRate } = values;
    unitsMutation.mutate({
      meta: {
        default_unit: {
          is_selected: true,
          primary_unit: primaryUnit || "",
          secondary_unit: secondaryUnit || "",
          conversion_rate: conversionRate || 1,
        },
      },
    });
  };

  return (
    <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
      <DialogTrigger asChild>
        <Button intent="plain" className="px-0">
          Set Default Unit
        </Button>
      </DialogTrigger>
      <DefaultUnitDialogContent title="Set Default Unit">
        <DefaultUnitForm
          initialvalues={{
            primaryUnit: units?.primary_unit,
            secondaryUnit: units?.secondary_unit,
            conversionRate: units?.conversion_rate,
          }}
          isLoading={unitsMutation.isPending}
          action={onSubmit}
        />
      </DefaultUnitDialogContent>
    </Dialog>
  );
};

const stockCalculationTypes = [
  { label: "Sales Price", value: "sales_price" },
  { label: "Purchase Price", value: "purchase_price" },
];

const alertTypes = [
  { label: "No Alert", value: "0" },
  { label: "15 Days", value: "15" },
  { label: "35 Days", value: "35" },
  { label: "45 Days", value: "45" },
  { label: "60 Days", value: "60" },
  { label: "90 Days", value: "90" },
];

const pricingOptions = [
  {
    title: "Wholesale Price",
    value: "wholesale_price",
    info: "Turn on this setting to enable wholesale pricing for items. Item will be billed at wholesale price if the quantity is greater than or equal to the minimum wholesale quantity.",
  },
  {
    title: "Item Wise Tax",
    value: "item_wise_tax",
    info: "It enables you to apply tax separately for each item in your sales & purchase transactions. You can use it if you are charging different tax on each item.",
  },
  {
    title: "Market Price (MRP)",
    value: "market_price",
    info: "Turn on this setting to store the market price of the item too. You can use it to send the quotation of the items to the customers.",
  },
  {
    title: "Item Location",
    value: "item_location",
    info: "You can enable this feature if you want to store the location of the item too. Later you can use this information to find the item in your store.",
  },
];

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
import { useShallow } from "zustand/react/shallow";
import { useFeatureSetting } from "@/context/feature-setting";
import { snakeToCamelCase } from "@/utils";

export const ManageInventorySections = () => {
  const { mutate } = useUpdateInventorySettings();
  const { updateInventorySetting, inventorySettings } = useFeatureSetting(
    useShallow((state) => ({
      inventorySettings: state.inventorySettings,
      updateInventorySetting: state.updateInventorySetting,
    }))
  );

  const [stockCalculatedBy, setStockCalcultedBy] = useState();

  return (
    <>
      <div className="space-y-4 w-full">
        <Card
          href="/settings/feature-settings/inventory/categories"
          className="flex-row items-center cursor-pointer"
        >
          <CardBody>
            <BodyMd className="font-semibold">Manage Item Categories</BodyMd>
            <BodySm id="manageItemCategory">
              Manage Item Categories for inventory-related information
            </BodySm>
          </CardBody>
          <IconButton
            label="Manage Item Categories"
            aria-describedby="manageItemCategory"
            intent="ghost"
          >
            <CaretRight />
          </IconButton>
        </Card>
        <Card
          href="/settings/feature-settings/inventory/units"
          className="flex-row items-center cursor-pointer"
        >
          <CardBody>
            <BodyMd className="font-semibold">Manage Item Units</BodyMd>
            <BodySm id="manageItemUnits">
              Manage Item Units for inventory-related information
            </BodySm>
          </CardBody>
          <IconButton
            label="Manage Item Units"
            aria-describedby="manageItemUnits"
            intent="ghost"
          >
            <CaretRight />
          </IconButton>
        </Card>
        <Card className="flex-row items-center">
          <CardBody>
            <BodyMd id="inventoryImageLabel" className="font-semibold">
              Upload Item Image
            </BodyMd>
            <BodySm id="inventoryImageDesc">
              Enable item image uploads to recognize item easily
            </BodySm>
          </CardBody>
          <Switch
            aria-labelledby="inventoryImageLabel"
            aria-describedby="inventoryImageDesc"
            defaultChecked={inventorySettings.uploadImageItem}
            onCheckedChange={debounce((checked) => {
              updateInventorySetting({ uploadImageItem: checked });
              mutate({ meta: { upload_image_item: checked } });
            }, 300)}
          />
        </Card>
      </div>
      <div className="space-y-2">
        <BodyMd className="text-default-tertiary font-medium">
          Pricing & Inventory Management
        </BodyMd>
        <div className="px-4 bg-background rounded-4 border border-soft divide-y divide-soft">
          {pricingOptions.map(({ title, info, value, mutateValue }) => {
            return (
              <div key={value} className="py-5">
                <InventorySettingsCard
                  title={title}
                  info={info}
                  checked={inventorySettings?.[value] || false}
                  onChange={(checked) => {
                    updateInventorySetting({ [value]: checked });
                    mutate({ meta: { [mutateValue]: checked } });
                  }}
                />
              </div>
            );
          })}
          <div className="space-y-3 py-5">
            <InventorySettingsCard
              title="Default Unit"
              info="If your inventory items majorly have the same unit, you can enable it to set the default primary & secondary unit for all new items so that you don't have to add the item unit again. You also can change the unit of the items which doesn't need to have this default unit too."
              aria-label="Show Set Default Unit Section"
              checked={inventorySettings?.defaultUnit?.isSelected || false}
              onChange={(checked) => {
                const mutateData = {
                  default_unit: {
                    is_selected: checked,
                    primary_unit:
                      inventorySettings?.default_unit?.primary_unit || "",
                    secondary_unit:
                      inventorySettings?.default_unit?.secondary_unit || "",
                    conversion_rate:
                      inventorySettings?.default_unit?.conversion_rate || "",
                  },
                };
                updateInventorySetting(snakeToCamelCase(mutateData));
                mutate({
                  meta: mutateData,
                });
              }}
            />
            {inventorySettings?.defaultUnit?.isSelected && (
              <DefaultUnitDialog
                units={inventorySettings.defaultUnit}
                mutate={mutate}
                updateSettings={updateInventorySetting}
              />
            )}
          </div>
          <div className="flex flex-col md:flex-row items-start justify-between gap-y-2 md:items-center py-5">
            <div className="flex items-center gap-2">
              <BodyMd id="quantityDesc">Quantity (Upto Decimal Places)</BodyMd>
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
            <DecimalPlacesSection
              value={inventorySettings.decimalPlaces}
              onChange={debounce((value) => {
                updateInventorySetting({ decimalPlaces: value });
                mutate({ meta: { decimal_places: value } });
              }, 300)}
            />
          </div>
        </div>
      </div>
      <div className="space-y-2">
        <BodyMd className="font-medium text-default-tertiary">Others</BodyMd>
        <Card className="lg:flex-col lg:items-start">
          <div className="flex items-center gap-2">
            <BodyMd className="font-medium">
              Stock Value Calculation Using
            </BodyMd>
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
            defaultValue={
              inventorySettings?.stockValueCalculationBy || "sales_price"
            }
            onValueChange={debounce((value) => {
              updateInventorySetting({ stockValueCalculationBy: value });
              mutate({ meta: { stock_value_calculation_by: value } });
            }, 300)}
          >
            <ButtonRadioItem
              size="2"
              intent={
                inventorySettings?.stockValueCalculationBy === "sales_price" ||
                inventorySettings?.stockValueCalculationBy == ""
                  ? "primaryAccentBordered"
                  : "neutralAccent"
              }
              value="sales_price"
            >
              Sales Price
            </ButtonRadioItem>
            <ButtonRadioItem
              size="2"
              intent={
                inventorySettings?.stockValueCalculationBy === "purchase_price"
                  ? "primaryAccentBordered"
                  : "neutralAccent"
              }
              value="purchase_price"
            >
              Purchase Price
            </ButtonRadioItem>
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
      <BodyMd className="text-default-tertiary font-medium">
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
          <BodyMd className="font-normal">{title}</BodyMd>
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

export const DecimalPlacesSection = ({ value, onChange }) => {
  const [quantity, setQuantity] = useState(value ?? 1);
  return (
    <div className="flex items-center gap-2">
      <IconButton
        onClick={() => {
          const value = quantity > 0 ? quantity - 1 : quantity;
          setQuantity(value);
          onChange(value);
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
          const value = quantity < 3 ? quantity + 1 : quantity;
          setQuantity(value);
          onChange(value);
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
  );
};

const DefaultUnitDialog = ({ units, mutate, updateSettings }) => {
  const [dialogOpen, setDialogOpen] = useState(false);

  const onSubmit = (values) => {
    const { primaryUnit, secondaryUnit, conversionRate } = values;
    const mutateData = {
      default_unit: {
        is_selected: true,
        primary_unit: primaryUnit || "",
        secondary_unit: secondaryUnit || "",
        conversion_rate: conversionRate || "",
      },
    };
    updateSettings(snakeToCamelCase(mutateData));
    mutate({
      meta: mutateData,
    });
    setDialogOpen(false);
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
            primaryUnit: units?.primaryUnit,
            secondaryUnit: units?.secondaryUnit,
            conversionRate: units?.conversionRate,
          }}
          action={onSubmit}
        />
      </DefaultUnitDialogContent>
    </Dialog>
  );
};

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
    value: "wholesalePrice",
    mutateValue: "wholesale_price",
    info: "Turn on this setting to enable wholesale pricing for items. Item will be billed at wholesale price if the quantity is greater than or equal to the minimum wholesale quantity.",
  },
  {
    title: "Item Wise Tax",
    value: "itemWiseTax",
    mutateValue: "item_wise_tax",
    info: "It enables you to apply tax separately for each item in your sales & purchase transactions. You can use it if you are charging different tax on each item.",
  },
  {
    title: "Market Price (MRP)",
    value: "mrp",
    mutateValue: "mrp",
    info: "Turn on this setting to store the market price of the item too. You can use it to send the quotation of the items to the customers.",
  },
  {
    title: "Item Location",
    value: "itemLocation",
    mutateValue: "item_location",
    info: "You can enable this feature if you want to store the location of the item too. Later you can use this information to find the item in your store.",
  },
  // {
  //   title: "Party Wise Item Rate Location",
  //   value: "party_wise_item_rate",
  //   info: "If you want to sell items at different prices to different parties then you can enable this feature. With it, the app will remember different sales & purchase price of the same item for different parties and it will show you the last sale/purchase price of the item to the selected party while doing transactions with that party.",
  // },
  // {
  //   title: "Item Wise Discount",
  //   value: "item_wise_discount",
  //   info: "It enables you to apply discount separately for ach item in your sales and purchase transactions. You can use it if you are giving discount on each item separately.",
  // },
];

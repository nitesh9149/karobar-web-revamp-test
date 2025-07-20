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
  DialogContentBase,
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
import { useShallow } from "zustand/react/shallow";
import { debounce, snakeToCamelCase } from "@/utils";
import { useBusinessStore } from "@/stores/business";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import mixpanel from "@/lib/mixpanel";

export const ManageInventorySections = () => {
  const { mutate } = useUpdateInventorySettings();

  const { updateInventorySettings, inventorySettings } = useBusinessStore(
    useShallow((state) => ({
      inventorySettings: state.settings.inventorySettings,
      updateInventorySettings: state.updateInventorySettings,
    })),
  );

  const isPermissionViewItemCategory =
    useStaffPermissionCheck("view_item_category");

  return (
    <>
      <div className="space-y-4 w-full">
        {isPermissionViewItemCategory && (
          <Card
            href="/settings/feature-settings/inventory/categories"
            className="flex-row items-center cursor-pointer"
          >
            <CardBody>
              <BodyMd className="font-semibold">Manage Item Categories</BodyMd>

              <BodySm>
                Manage Item Categories for inventory-related information
              </BodySm>
            </CardBody>
            <IconButton label="Manage Item Categories" intent="ghost">
              <CaretRight />
            </IconButton>
          </Card>
        )}
        <Card
          href="/settings/feature-settings/inventory/units"
          className="flex-row items-center cursor-pointer"
        >
          <CardBody>
            <BodyMd className="font-semibold">Manage Item Units</BodyMd>
            <BodySm>Manage Item Units for inventory-related information</BodySm>
          </CardBody>
          <IconButton intent="ghost" label="Manage Item Units">
            <CaretRight />
          </IconButton>
        </Card>
        <Card className="flex-row items-center">
          <CardBody>
            <BodyMd className="font-semibold">Upload Item Image</BodyMd>
            <BodySm>Enable item image uploads to recognize item easily</BodySm>
          </CardBody>
          <Switch
            defaultChecked={inventorySettings.uploadItemImage}
            onCheckedChange={debounce((checked) => {
              mixpanel.trackInventorySettings({ uploadImage: checked });
              updateInventorySettings({ uploadItemImage: checked });
              mutate({ meta: { upload_item_image: checked } });
            })}
          />
        </Card>
      </div>
      <div className="space-y-2">
        <BodyMd className="text-default-tertiary font-medium">
          Pricing & Inventory Management
        </BodyMd>
        <div className="px-4 bg-background rounded-4 border border-soft divide-y divide-soft">
          {pricingOptions.map(
            ({ title, info, value, mutateValue, trackingName }) => {
              return (
                <div key={value} className="py-5">
                  <InventorySettingsCard
                    title={title}
                    info={info}
                    checked={inventorySettings?.[value] || false}
                    onChange={(checked) => {
                      mixpanel.trackInventorySettings({
                        [trackingName]: checked,
                      });
                      updateInventorySettings({ [value]: checked });
                      mutate({ meta: { [mutateValue]: checked } });
                    }}
                  />
                </div>
              );
            },
          )}

          <DefaultUnitSection
            inventorySettings={inventorySettings}
            updateInventorySettings={updateInventorySettings}
            mutate={mutate}
          />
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
                updateInventorySettings({ decimalPlaces: value });
                mutate({ meta: { decimal_places: value } });
              })}
            />
          </div>
        </div>
      </div>
      {/* others section removed for now */}
      {/* <div className="space-y-2">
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
            })}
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
      </div> */}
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
                  <DialogContentBase className="p-0 max-w-md">
                    <DialogHeader className="border-b-2 border-soft px-6 pt-6 pb-4">
                      <DialogTitle>Rename Serial Number As</DialogTitle>
                    </DialogHeader>
                    <SerialNumberForm
                      number={serialNumber}
                      onChange={(value) => setSerialNumber(value)}
                    />
                  </DialogContentBase>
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
  controlled = false,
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
        {...(controlled ? { checked } : { defaultChecked: checked })}
        onCheckedChange={debounce(onChange)}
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
        disabled={quantity <= 1}
        size="2"
        intent="ghost"
        label="Decrease Quantity"
        aria-describedby="quantityDesc"
        onClick={() => {
          const value = quantity > 0 ? quantity - 1 : quantity;
          setQuantity(value);
          onChange(value);
          mixpanel.trackInventorySettings({ quantityDecimalPlaces: value });
        }}
      >
        <MinusIcon />
      </IconButton>
      <Input
        readOnly
        value={quantity}
        aria-label="Current Quantity"
        className="size-9 text-default"
        onChange={(e) => {
          const value = e.target.value;
          setQuantity(value);
          mixpanel.trackInventorySettings({ quantityDecimalPlaces: value });
        }}
      />
      <IconButton
        size="2"
        intent="ghost"
        disabled={quantity >= 3}
        label="Increase Quantity"
        aria-describedby="quantityDesc"
        onClick={() => {
          const value = quantity < 3 ? quantity + 1 : quantity;
          setQuantity(value);
          onChange(value);
          mixpanel.trackInventorySettings({ quantityDecimalPlaces: value });
        }}
      >
        <PlusIcon />
      </IconButton>
    </div>
  );
};

const DefaultUnitSection = ({
  updateInventorySettings,
  inventorySettings,
  mutate,
}) => {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [isDefaultUnitSelected, setIsDefaultUnitSelected] = useState(
    !!inventorySettings?.defaultUnit?.isSelected,
  );

  // we call this if user doesnot set default units when dialog is open
  const handleDefaultSelected = () => {
    setIsDefaultUnitSelected(false);
    handleMutate();
  };

  const handleMutate = () => {
    const mutateData = {
      default_unit: {
        is_selected: !isDefaultUnitSelected,
        primary_unit: "",
        secondary_unit: "",
        conversion_rate: "",
      },
    };
    updateInventorySettings(snakeToCamelCase(mutateData));
    mutate({
      meta: mutateData,
    });
  };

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
    updateInventorySettings(snakeToCamelCase(mutateData));
    mutate({
      meta: mutateData,
    });
    setIsDefaultUnitSelected(true);
    setDialogOpen(false);
  };

  return (
    <>
      <div className="space-y-3 py-5">
        <InventorySettingsCard
          controlled
          title="Default Unit"
          info="If your inventory items majorly have the same unit, you can enable it to set the default primary & secondary unit for all new items so that you don't have to add the item unit again. You also can change the unit of the items which doesn't need to have this default unit too."
          checked={isDefaultUnitSelected}
          onChange={(checked) => {
            mixpanel.trackInventorySettings({ defaultUnit: checked });
            if (checked) {
              setDialogOpen(true);
            } else {
              // clearing the unit data when turning off the setting
              setIsDefaultUnitSelected(checked);
              handleMutate();
            }
          }}
        />
      </div>
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogTrigger asChild>
          {isDefaultUnitSelected && (
            <Button intent="plain" className="px-0">
              Set Default Unit
            </Button>
          )}
        </DialogTrigger>
        <DefaultUnitDialogContent title="Set Default Unit">
          <DefaultUnitForm
            initialvalues={{
              primaryUnit: inventorySettings?.defaultUnit?.primaryUnit,
              secondaryUnit: inventorySettings?.defaultUnit?.secondaryUnit,
              conversionRate: inventorySettings?.defaultUnit?.conversionRate,
            }}
            action={onSubmit}
            closeSection={handleDefaultSelected}
          />
        </DefaultUnitDialogContent>
      </Dialog>
    </>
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
    trackingName: "wholesalePrice",
    info: "Turn on this setting to enable wholesale pricing for items. Item will be billed at wholesale price if the quantity is greater than or equal to the minimum wholesale quantity.",
  },

  // {
  //   title: "Item Wise Tax",
  //   value: "itemWiseTax",
  //   mutateValue: "item_wise_tax",
  //   info: "It enables you to apply tax separately for each item in your sales & purchase transactions. You can use it if you are charging different tax on each item.",
  // },
  {
    title: "MRP",
    value: "mrp",
    mutateValue: "mrp",
    trackingName: "mrp",
    info: "Turn on this setting to store the MRP of the item too. You can use it to send the quotation of the items to the customers.",
  },
  {
    title: "Item Location",
    value: "itemLocation",
    trackingName: "itemLocation",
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
  //   value: "itemWiseDiscount",
  //   mutateValue: "item_wise_discount",
  //   info: "It enables you to apply discount separately for each item in your sales and purchase transactions. You can use it if you are giving discount on each item separately.",
  // },
];

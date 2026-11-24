import React, { Fragment, useRef, useState } from "react";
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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContentBasic,
  AlertDialogFooter,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import {
  DefaultUnitDialogContent,
  DefaultUnitForm,
} from "../../default-unit-form";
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
import { useRemoteFeatureEnabled } from "@/hooks/use-remote-feature-flag";
import mixpanel from "@/lib/mixpanel";

import { useTranslation } from "@/lib/next-i18next";
import {
  ButtonRadioGroup,
  ButtonRadioItem,
} from "@/components/ui/button-radio-group";
import { useUpdateTransactionSettings } from "@/query-mutations/transaction-settings";

export const ManageInventorySections = () => {
  const { t } = useTranslation();
  const { mutate } = useUpdateInventorySettings();

  const { mutate: mutateTransactionSettings } = useUpdateTransactionSettings();

  const {
    updateInventorySettings,
    inventorySettings,
    updateTransactionSettings,
  } = useBusinessStore(
    useShallow((state) => ({
      inventorySettings: state.settings.inventorySettings,
      updateInventorySettings: state.updateInventorySettings,
      updateTransactionSettings: state.updateTransactionSettings,
    })),
  );

  const isPermissionViewItemCategory =
    useStaffPermissionCheck("view_item_category");

  // a feature switched off in the remote config can't be turned on here
  const isItemWiseTaxRemoteEnabled = useRemoteFeatureEnabled("item_wise_tax");

  return (
    <>
      <div className="space-y-4 w-full">
        {isPermissionViewItemCategory && (
          <Card
            href="/settings/feature-settings/inventory/categories"
            className="flex-row items-center cursor-pointer"
          >
            <CardBody>
              <BodyMd className="font-semibold">
                {t("manageItemCategories")}
              </BodyMd>
              <BodySm>{t("manageItemCategoriesForInventory")}</BodySm>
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
            <BodyMd className="font-semibold">{t("manageItemUnits")}</BodyMd>
            <BodySm>{t("manageItemUnitsForInventory")}</BodySm>
          </CardBody>
          <IconButton intent="ghost" label="Manage Item Units">
            <CaretRight />
          </IconButton>
        </Card>
        <div>
          <Card className="md:flex-col gap-4">
            <div className="w-full flex justify-between items-center">
              <div className="flex flex-col gap-1 justify-center">
                <BodyMd className="font-semibold">
                  {t("enableBarcodeScan")}
                </BodyMd>
                <BodySm>{t("enableBarcodeScanDescription")}</BodySm>
              </div>
              <Switch
                defaultChecked={inventorySettings.enableBarcodeScan}
                onCheckedChange={debounce((checked) => {
                  mixpanel.trackInventorySettings({
                    enableBarcodeScan: checked,
                  });
                  updateInventorySettings({ enableBarcodeScan: checked });
                  mutate({ meta: { enable_barcode_scan: checked } });
                  if (!checked) {
                    mixpanel.trackInventorySettings({
                      directBarcodeScan: false,
                    });
                    updateInventorySettings({
                      directBarcodeScan: false,
                    });
                    mutate({
                      meta: { enable_barcode_scan: false },
                    });
                  }
                })}
              />
            </div>
            {inventorySettings?.enableBarcodeScan && (
              <>
                <CardSeparator />
                <InventorySettingsCard
                  info="directBarcodeScanDescription"
                  title="directBarcodeScan"
                  checked={inventorySettings?.directBarcodeScan || false}
                  onChange={(checked) => {
                    mixpanel.trackInventorySettings({
                      directBarcodeScan: checked,
                    });
                    updateInventorySettings({ directBarcodeScan: checked });
                    mutate({ meta: { direct_barcode_scan: checked } });
                    // if direct barcode scan is enabled then cash sale by default should be enabled
                    if (checked) {
                      mixpanel.trackTransactionSettings({
                        ["defaultCashSale"]: true,
                      });
                      updateTransactionSettings({
                        ["setCashSaleByDefault"]: true,
                      });
                      mutateTransactionSettings({
                        meta: { ["set_cash_sale_by_default"]: true },
                      });
                    }
                  }}
                />
              </>
            )}
          </Card>
        </div>
        <Card className="flex-row items-center">
          <CardBody>
            <BodyMd className="font-semibold">{t("uploadItemImage")}</BodyMd>
            <BodySm>{t("enableItemImageToRecognize")}</BodySm>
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
          {t("pricingAndInventoryManagement")}
        </BodyMd>
        <div className="px-4 bg-background rounded-4 border border-soft divide-y divide-soft">
          {pricingOptions.map(
            ({ title, info, value, mutateValue, trackingName }) => {
              return (
                <Fragment key={value}>
                  <div className="py-5">
                    <InventorySettingsCard
                      info={info}
                      title={title}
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
                  {/* item wise tax sits right below the MRP setting */}
                  {value === "mrp" && isItemWiseTaxRemoteEnabled && (
                    <ItemWiseTaxCard
                      inventorySettings={inventorySettings}
                      updateInventorySettings={updateInventorySettings}
                      mutate={mutate}
                    />
                  )}
                </Fragment>
              );
            },
          )}

          <PreventOutOfStockSaleCard
            inventorySettings={inventorySettings}
            updateInventorySettings={updateInventorySettings}
            mutate={mutate}
          />

          <DefaultUnitSection
            inventorySettings={inventorySettings}
            updateInventorySettings={updateInventorySettings}
            mutate={mutate}
          />
          <div className="flex flex-col md:flex-row items-start justify-between gap-y-2 md:items-center py-5">
            <div className="flex items-center gap-2">
              <BodyMd id="quantityDesc">
                {t("quantityUpToDecimalPlaces")}
              </BodyMd>
              <Tooltip>
                <TooltipTrigger asChild>
                  <IconButton intent="ghost" size="1">
                    <InfoIcon />
                  </IconButton>
                </TooltipTrigger>
                <TooltipContent
                  className="max-w-40"
                  title="setNoOfDigitsToShowAfterDecimalForItemQty"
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
              {t("stockCalculationMethod")}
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
            defaultValue={inventorySettings?.stockCalculationMethod || "wacc"}
            onValueChange={debounce((value) => {
              updateInventorySettings({ stockCalculationMethod: value });
              mutate({ meta: { stock_calculation_method: value } });
            })}
          >
            <ButtonRadioItem
              size="2"
              intent={
                inventorySettings?.stockCalculationMethod === "wacc" ||
                inventorySettings?.stockCalculationMethod == undefined
                  ? "primaryAccentBordered"
                  : "neutralAccent"
              }
              value="wacc"
            >
              {t("weightedAverage")}
            </ButtonRadioItem>
            <ButtonRadioItem
              size="2"
              intent={
                inventorySettings?.stockCalculationMethod === "fifo"
                  ? "primaryAccentBordered"
                  : "neutralAccent"
              }
              value="fifo"
            >
              {t("fifo")}
            </ButtonRadioItem>
          </ButtonRadioGroup>
        </Card>
      </div> */}
    </>
  );
};

//will be used later
export const TrackingSection = () => {
  const { t } = useTranslation();
  const [isBatchTrackingOpen, setBatchTrackingOpen] = useState(false);
  const [alertDays, setAlertDays] = useState(alertTypes[0].value);
  const [isSerialNumberTrackingOpen, setSerialNumberTrackingOpen] =
    useState(false);
  const [serialNumber, setSerialNumber] = useState("");
  return (
    <div className="space-y-2">
      <BodyMd className="text-default-tertiary font-medium">
        {t("inventoryTrackingBy")}
      </BodyMd>
      <div className="space-y-4">
        <CardWrapper className="md:flex-col">
          <InventorySettingsCard
            title={t("batchTracking")}
            info={t("trackItemByUniqueNumber")}
            description={t("organizeItemsByBatches")}
            checked={isBatchTrackingOpen}
            onChange={() => setBatchTrackingOpen(!isBatchTrackingOpen)}
          />
          {isBatchTrackingOpen && (
            <>
              <CardSeparator />
              <CardBodyWrapper className="w-full justify-between">
                <BodySm id="alertLabel" className="font-medium text-default">
                  {t("alertOnExpiry")}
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
            title="serialNumberTracking"
            info="trackItemByUniqueNumber"
            description="manageInventoryWithSerialIMEITracking"
            checked={isSerialNumberTrackingOpen}
            onChange={() =>
              setSerialNumberTrackingOpen(!isSerialNumberTrackingOpen)
            }
          />

          {isSerialNumberTrackingOpen && (
            <Fragment>
              <CardSeparator />
              <CardBodyWrapper className="w-full justify-between">
                <BodySm id="serialNumDesc" className="font-medium text-default">
                  {t("renameSerialNumberAs")}
                </BodySm>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button
                      size="2"
                      intent="outline"
                      iconEnd={CaretRight}
                      className="font-normal border-none"
                      aria-describedby="serialNumDesc"
                    >
                      {t("serialNumber")}
                    </Button>
                  </DialogTrigger>
                  <DialogContentBase className="p-0 max-w-md">
                    <DialogHeader className="border-b-2 border-soft px-6 pt-6 pb-4">
                      <DialogTitle>{t("renamerSerialNumberAs")}</DialogTitle>
                    </DialogHeader>
                    <SerialNumberForm
                      number={serialNumber}
                      onChange={(value) => setSerialNumber(value)}
                    />
                  </DialogContentBase>
                </Dialog>
              </CardBodyWrapper>
            </Fragment>
          )}
        </CardWrapper>
      </div>
    </div>
  );
};

const InventorySettingsCard = ({
  title,
  description,
  info,
  checked,
  onChange,
  controlled = false,
  ...props
}) => {
  const { t } = useTranslation();
  return (
    <div className="w-full flex justify-between items-center">
      <div className="flex flex-col gap-1 justify-center">
        <div className="flex items-center gap-2">
          <BodyMd className="font-normal">{t(title)}</BodyMd>
          {info && (
            <Tooltip>
              <TooltipTrigger asChild>
                <IconButton intent="ghost" size="1">
                  <InfoIcon />
                </IconButton>
              </TooltipTrigger>
              <TooltipContent className="max-w-64" title={info} side="bottom" />
            </Tooltip>
          )}
        </div>
        {description && <BodySm>{t(description)}</BodySm>}
      </div>
      <Switch
        aria-label={t(title)}
        aria-description={t(description) || ""}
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

const PreventOutOfStockSaleCard = ({
  updateInventorySettings,
  inventorySettings,
  mutate,
}) => {
  const { t } = useTranslation();
  const [dialogOpen, setDialogOpen] = useState(false);
  const turnOnButtonRef = useRef(null);
  const [checked, setChecked] = useState(
    inventorySettings?.preventOutOfStockSale || false,
  );

  const applyChange = (value) => {
    mixpanel.trackInventorySettings({ preventOutOfStockSale: value });
    updateInventorySettings({ preventOutOfStockSale: value });
    mutate({ meta: { prevent_out_of_stock_sale: value } });
  };

  const handleConfirm = () => {
    setChecked(true);
    applyChange(true);
    setDialogOpen(false);
  };

  return (
    <div className="py-5">
      <InventorySettingsCard
        controlled
        title="preventOutOfStockSale"
        info="preventOutOfStockSaleDescription"
        checked={checked}
        onChange={(value) => {
          if (value) {
            setDialogOpen(true);
          } else {
            setChecked(false);
            applyChange(false);
          }
        }}
      />
      <AlertDialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <AlertDialogContentBasic
          className="lg:max-w-md"
          title={`${t("preventOutOfStockSale")}?`}
          description="preventOutOfStockSaleDescription"
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            turnOnButtonRef.current?.focus();
          }}
        >
          <AlertDialogFooter>
            <AlertDialogCancel asChild>
              <Button intent="outline" size="2">
                {t("cancel")}
              </Button>
            </AlertDialogCancel>
            <AlertDialogAction asChild>
              <Button
                ref={turnOnButtonRef}
                size="2"
                className="bg-fill-orange hover:bg-fill-orange-hover active:bg-fill-orange-active"
                onClick={handleConfirm}
              >
                {t("turnOn")}
              </Button>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContentBasic>
      </AlertDialog>
    </div>
  );
};

const ItemWiseTaxCard = ({
  updateInventorySettings,
  inventorySettings,
  mutate,
}) => {
  const { t } = useTranslation();
  const [dialogOpen, setDialogOpen] = useState(false);
  const enableAnywayButtonRef = useRef(null);
  const [checked, setChecked] = useState(
    inventorySettings?.itemWiseTax || false,
  );

  const applyChange = (value) => {
    mixpanel.trackInventorySettings({ itemWiseTax: value });
    updateInventorySettings({ itemWiseTax: value });
    mutate({ meta: { item_wise_tax: value } });
  };

  const handleConfirm = () => {
    setChecked(true);
    applyChange(true);
    setDialogOpen(false);
  };

  return (
    <div className="py-5">
      <InventorySettingsCard
        controlled
        title="itemWiseTax"
        info="itemWiseTaxDescription"
        checked={checked}
        onChange={(value) => {
          if (value) {
            setDialogOpen(true);
          } else {
            setChecked(false);
            applyChange(false);
          }
        }}
      />
      <AlertDialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <AlertDialogContentBasic
          className="lg:max-w-md"
          title={`${t("enableItemWiseTax")}?`}
          description="enableItemWiseTaxWarning"
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            enableAnywayButtonRef.current?.focus();
          }}
        >
          <AlertDialogFooter>
            <AlertDialogCancel asChild>
              <Button intent="outline" size="2">
                {t("cancel")}
              </Button>
            </AlertDialogCancel>
            <AlertDialogAction asChild>
              <Button
                ref={enableAnywayButtonRef}
                size="2"
                className="bg-fill-orange hover:bg-fill-orange-hover active:bg-fill-orange-active"
                onClick={handleConfirm}
              >
                {t("enableAnyway")}
              </Button>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContentBasic>
      </AlertDialog>
    </div>
  );
};

const DefaultUnitSection = ({
  updateInventorySettings,
  inventorySettings,
  mutate,
}) => {
  const { t } = useTranslation();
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
    mutate({ meta: mutateData });
    setIsDefaultUnitSelected(true);
    setDialogOpen(false);
  };

  return (
    <>
      <div className="space-y-3 py-5">
        <InventorySettingsCard
          controlled
          title="defaultUnit"
          info="itemsHaveMajorlySameUnit"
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
              {t("setDefaultUnit")}
            </Button>
          )}
        </DialogTrigger>

        <DefaultUnitDialogContent title="setDefaultUnit">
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
    title: "wholesalePrice",
    value: "wholesalePrice",
    mutateValue: "wholesale_price",
    trackingName: "wholesalePrice",
    info: "enableWholeSalePriceForItems",
  },

  {
    title: "mrp",
    value: "mrp",
    mutateValue: "mrp",
    trackingName: "mrp",
    info: "enableMRPOfTheItem",
  },
  {
    title: "itemLocation",
    value: "itemLocation",
    trackingName: "itemLocation",
    mutateValue: "item_location",
    info: "enableToStoreLocationOfItem",
  },
  {
    title: "partyWiseItemRate",
    value: "partyWiseItemRate",
    trackingName: "partyWiseItemRate",
    mutateValue: "party_wise_item_rate",
    info: "partyWiseItemRateDescription",
  },
  {
    title: "lowStockWarningDialog",
    value: "lowStockWarning",
    trackingName: "lowStockWarning",
    mutateValue: "low_stock_warning",
    info: "lowStockWarningDialogDescription",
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

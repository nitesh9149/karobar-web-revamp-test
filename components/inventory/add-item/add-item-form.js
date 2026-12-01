import { Button, ButtonWithLoader } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Input,
  InputwithIcons,
  PositiveDecimalInput,
} from "@/components/ui/input";
import { HSCodeInput, HS_CODE_MAX_LENGTH } from "@/components/hs-code-input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Textarea } from "@/components/ui/text-area";
import { MultiImageUploadOnDeletionOrder } from "@/components/multi-image-upload";
import { Label } from "@/components/ui/label";
import {
  ButtonRadioGroup,
  ButtonRadioItem,
} from "@/components/ui/button-radio-group";
import { z } from "zod";
import {
  cn,
  convertToFloat,
  parseTaxRateOptionValue,
  toTaxRateOptionValue,
} from "@/utils";
import { MeasuringUnitSection } from "./measuring-unit-section";
import { useEffect, useState } from "react";
import { useCreateOrUpdateInventoryItem } from "@/query-mutations/inventory";
import { getBarcodeData } from "@/services/inventory";
import { useRouter } from "next/router";
import { useToast } from "@/hooks/use-toast";
import {
  Select,
  SelectContent,
  SelectItemWithItemText,
  SelectItemWithTruncatedText,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import * as SelectPrimitive from "@radix-ui/react-select";
import { ChevronDown } from "@/components/icons";
import { useShallow } from "zustand/react/shallow";
import { ItemCategoriesCombobox } from "../item-categories-combobox";
import { LowStockSection } from "./low-stock-section";
import { useBusinessStore } from "@/stores/business";
import { InputWithCurrencyPrefix } from "@/components/input-with-currency-prefix";
import { useUserStore } from "@/stores/user";
import { useTranslation } from "next-i18next";
import { useUserCountry } from "@/hooks/use-user-country";
import { useQuantityFormatter } from "@/hooks/use-quantity-formatter";
import { useRemoteFeatureEnabled } from "@/hooks/use-remote-feature-flag";

export const AddItemForm = ({
  isEditMode = false,
  initialvalues,
  settings,
  units,
  taxOptions,
  selectedCategory,
}) => {
  const router = useRouter();
  const { toast } = useToast();
  const { t } = useTranslation();
  const country = useUserCountry();
  const user = useUserStore((state) => state.user);
  const [currentTab, setCurrentTab] = useState("stock");
  const [isSaveAndNewMode, setSaveAndNewMode] = useState(false);
  const [isGeneratingBarcode, setIsGeneratingBarcode] = useState(false);

  //for quantity related inputs, we access decimal places from inv settings
  const { inventorySettings } = useBusinessStore(
    useShallow((state) => ({
      inventorySettings: state.settings.inventorySettings,
    })),
  );
  const quantityFormatter = useQuantityFormatter();

  const isItemWiseTaxRemoteEnabled = useRemoteFeatureEnabled("item_wise_tax");
  const itemWiseTax = isItemWiseTaxRemoteEnabled && !!settings?.itemWiseTax;

  const createOrUpdateItemsMutation = useCreateOrUpdateInventoryItem({
    idx: isEditMode ? initialvalues?.idx : null,
    onSuccess: (data) => {
      toast({
        title: t(
          isEditMode ? "itemUpdatedSuccessfully" : "itemAddedSuccessfully",
        ),
      });

      form.reset();
      if (isSaveAndNewMode) {
        const itemImage = form.getValues()?.images?.[0];
        if (itemImage?.preview) {
          URL.revokeObjectURL(itemImage.preview);
        }
        return setSaveAndNewMode(false);
      }
      router.push(`/inventory/item-detail/${data.idx}`);
    },
    onError: ({ response }) => {
      const errorObj = response?.data?.detail;
      const backendToFrontEndMap = {
        name: "name",
        category: "category",
        code: "code",
        hs_code: "hsCode",
        description: "description",
        sales_price: "salesPrice",
        purchase_price: "purchasePrice",
        secondary_unit_sales_price: "secondaryUnitSalesPrice",
        secondary_sales_price_with_tax: "secondaryUnitSalesPrice",
        tax_rate: "taxRate",
        tax_code: "taxRate",
        market_price: "mrpPrice",
        as_of_date: "asOfDate",
        opening_stock: "openingStock",
        low_stock: "lowStockQuantity",
        wholesale_price: "wholesalePrice",
        wholesale_quantity: "wholesaleQuantity",
        location: "itemLocation",
      };
      for (let key of Object.keys(errorObj)) {
        let mappedErrorKey = backendToFrontEndMap[key];
        //if error is in others section, we set tab to others section else to stock detail section
        if (
          mappedErrorKey === "code" ||
          mappedErrorKey === "itemLocation" ||
          mappedErrorKey === "description"
        ) {
          setCurrentTab("others");
        } else {
          setCurrentTab("stock");
        }
        form.setError(
          mappedErrorKey,
          {
            type: "custom",
            message: errorObj[key][0],
          },
          { shouldFocus: true },
        );
      }
      const message =
        typeof errorObj === "string"
          ? errorObj
          : errorObj?.conversion_rate?.[0] ||
            errorObj?.primary_unit?.[0] ||
            errorObj?.secondary_unit?.[0] ||
            errorObj?.non_field_errors?.[0] ||
            errorObj?.field_errors?.[0];

      if (message) {
        toast({
          intent: "destructiveOutline",
          title: message || t("somethingWentWrong"),
        });
      }
    },
  });

  const addInventoryFormSchema = useAddInventoryFormSchema();

  const initialTaxRate = getInitialTaxRate(
    initialvalues?.tax_rate,
    initialvalues?.tax_code,
    taxOptions,
  );
  // a rate taken out of the tax settings (or renamed) since the item was
  // saved is still offered, under the name it was saved with, so the item
  // keeps showing it
  const itemTaxOptions =
    initialTaxRate !== NO_TAX_RATE &&
    !taxOptions?.some(({ value }) => value === initialTaxRate)
      ? [
          ...(taxOptions ?? []),
          {
            label:
              initialvalues?.tax_code || `${Number(initialvalues?.tax_rate)}%`,
            value: initialTaxRate,
          },
        ]
      : taxOptions;

  const form = useForm({
    resolver: zodResolver(addInventoryFormSchema),
    defaultValues: {
      name: initialvalues?.name || "",
      category: selectedCategory || "",
      itemLocation: initialvalues?.location || "",
      itemType: initialvalues?.item_type || itemTypes[0].value,
      measuringUnit: {
        primaryUnit: isEditMode
          ? initialvalues?.primary_unit
          : settings?.defaultUnit?.primaryUnit || "",
        secondaryUnit: isEditMode
          ? initialvalues?.secondary_unit
          : settings?.defaultUnit?.secondaryUnit || "",
        conversionRate: isEditMode
          ? initialvalues?.conversion_rate
          : settings?.defaultUnit?.conversionRate || "",
      },
      taxRate: initialTaxRate,
      salesPrice: {
        price: Number(initialvalues?.sales_price) || "",
        taxType:
          initialvalues?.sales_price_with_tax === true ? "with" : "without",
      },
      purchasePrice: {
        price: Number(initialvalues?.purchase_price) || "",
        taxType:
          initialvalues?.purchase_price_with_tax === true ? "with" : "without",
      },
      secondaryUnitSalesPrice: {
        price: Number(initialvalues?.secondary_unit_sales_price) || "",
        taxType:
          initialvalues?.secondary_sales_price_with_tax === true
            ? "with"
            : "without",
      },
      mrpPrice: Number(initialvalues?.market_price) || "",
      wholesaleQuantity: Number(initialvalues?.wholesale_quantity) || "",
      wholesalePrice: {
        price: Number(initialvalues?.wholesale_price) || "",
        taxType:
          initialvalues?.wholesale_price_with_tax === true ? "with" : "without",
      },
      code: initialvalues?.code || "",
      hsCode: initialvalues?.hs_code || "",
      asOfDate: new Date(),
      description: initialvalues?.description || "",
      images: initialvalues?.item_image
        ? [{ id: "item_image", preview: initialvalues.item_image }]
        : [null],
      openingStock: initialvalues?.opening_stock
        ? Number(initialvalues.opening_stock)
        : "",
      lowStockQuantity: initialvalues?.low_stock
        ? Number(initialvalues.low_stock)
        : "",
      lowStockAlert: false,
      lowStockPrice: "",
      batchName: "",
      hsn: "",
      gst: "",
      sac: "",
      serial: "",
    },
  });

  //if error is in others section, we set tab to others section else to stock detail section
  const errors = form.formState.errors;

  useEffect(() => {
    if (errors) {
      for (let key of Object.keys(errors)) {
        if (key === "code" || key === "itemLocation" || key === "description") {
          setCurrentTab("others");
        } else {
          setCurrentTab("stock");
        }
      }
    }
  }, [errors]);

  //revoke the image url only when parent unmounts
  useEffect(() => {
    return () => {
      const previewURL = form.getValues()?.images?.[0]?.preview;
      if (previewURL) {
        URL.revokeObjectURL(previewURL);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function generateCode() {
    setIsGeneratingBarcode(true);
    try {
      const data = await getBarcodeData();
      form.setValue("code", data.barcode);
    } catch (error) {
      toast({
        title: t("failedToGenerateBarcode"),
        intent: "destructiveOutline",
      });
    } finally {
      setIsGeneratingBarcode(false);
    }
  }

  const watchMeasuringUnit = form.watch("measuringUnit");
  const watchWholesaleQuantity = form.watch("wholesaleQuantity");
  const watchItemType = form.watch("itemType");
  const watchTaxRate = form.watch("taxRate");

  const isTaxRateApplied = itemWiseTax && watchTaxRate !== NO_TAX_RATE;

  function handleTaxRateChange(previousTaxRate, nextTaxRate) {
    const wasTaxRateApplied = previousTaxRate !== NO_TAX_RATE;
    const willTaxRateBeApplied = nextTaxRate !== NO_TAX_RATE;

    if (wasTaxRateApplied === willTaxRateBeApplied) return;

    const taxType = willTaxRateBeApplied ? "with" : "without";

    TAXABLE_PRICE_FIELDS.forEach((name) =>
      form.setValue(name, { ...form.getValues(name), taxType }),
    );
  }

  const selectedPrimaryUnit = watchMeasuringUnit?.primaryUnit
    ? units?.find(({ idx }) => idx === watchMeasuringUnit.primaryUnit)?.short
    : "";
  const selectedSecondaryUnit = watchMeasuringUnit?.secondaryUnit
    ? units?.find(({ idx }) => idx === watchMeasuringUnit.secondaryUnit)?.short
    : "";

  function onSubmit(values) {
    const {
      name,
      category,
      itemType,
      measuringUnit,
      salesPrice,
      purchasePrice,
      secondaryUnitSalesPrice,
      wholesalePrice,
      wholesaleQuantity,
      mrpPrice,
      openingStock,
      lowStockQuantity,
      asOfDate,
      hsCode,
      code,
      description,
      images,
      taxRate,
      itemLocation,
    } = values;
    const meta = { batch: null, serial: null };
    const formData = new FormData();
    formData.append("name", name);
    formData.append("category", category?.idx);
    formData.append("meta", JSON.stringify(meta));
    formData.append("as_of_date", asOfDate);
    formData.append("item_type", itemType);
    formData.append("sales_price", convertToFloat(salesPrice?.price));
    formData.append(
      "secondary_unit_sales_price",
      convertToFloat(secondaryUnitSalesPrice?.price),
    );

    const isTaxRateSelected = taxRate !== NO_TAX_RATE;

    formData.append(
      "sales_price_with_tax",
      isTaxRateSelected && salesPrice?.taxType === "with",
    );
    formData.append(
      "purchase_price_with_tax",
      isTaxRateSelected && purchasePrice?.taxType === "with",
    );
    formData.append(
      "secondary_sales_price_with_tax",
      isTaxRateSelected && secondaryUnitSalesPrice?.taxType === "with",
    );
    formData.append(
      "wholesale_price_with_tax",
      isTaxRateSelected && wholesalePrice?.taxType === "with",
    );
    formData.append("primary_unit", measuringUnit?.primaryUnit || "");
    formData.append("secondary_unit", measuringUnit?.secondaryUnit || "");
    formData.append("conversion_rate", measuringUnit?.conversionRate || "");
    // the select's value carries the rate and the name of the tax rate picked
    // (tax_code); a rate no longer listed keeps the name it was saved with
    const { taxPercent, taxName } = parseTaxRateOptionValue(taxRate);
    formData.append("tax_rate", isTaxRateSelected ? taxPercent : "");
    formData.append("tax_code", isTaxRateSelected ? taxName : "");
    formData.append("code", code);
    formData.append("hs_code", hsCode);

    formData.append("description", description);

    formData.append("purchase_price", convertToFloat(purchasePrice?.price));
    formData.append("market_price", mrpPrice);
    formData.append("location", itemLocation);
    formData.append("opening_stock", openingStock);
    formData.append("low_stock", lowStockQuantity);
    formData.append("wholesale_price", wholesalePrice?.price ?? "");
    formData.append("wholesale_quantity", wholesaleQuantity);

    const isItemImageUrl = typeof images?.[0] === "string";
    const deleteItemImage =
      !isItemImageUrl && showItemImageUpload && images[0] === null;

    !isItemImageUrl &&
      showItemImageUpload &&
      formData.append("image", images[0] ?? "");
    // if (images[0]?.type) {
    //   formData.append(`image_1`, images[0]);
    // } else if (!images[0]) {
    //   formData.append(`image_1`, "");
    // }
    createOrUpdateItemsMutation.mutate({
      formData,
      params: isEditMode
        ? {
            delete_image: deleteItemImage,
          }
        : {},
    });
  }

  const showItemImageUpload =
    (isEditMode && initialvalues?.item_image) || settings?.uploadItemImage;
  const showMRP =
    (isEditMode && Number(initialvalues?.market_price ?? 0)) || settings?.mrp;
  const showItemLocation =
    (isEditMode && initialvalues?.location) || settings?.itemLocation;
  const showItemWholesalePrice =
    (isEditMode && Number(initialvalues?.wholesale_price ?? 0)) ||
    settings?.wholesalePrice;

  // these two share a row below the sales and purchase price
  const showSecondaryUnitSalesPrice = !!watchMeasuringUnit?.secondaryUnit;
  const showMrpPrice = !!showMRP && watchItemType === "product";

  return (
    <Form {...form}>
      <form
        autoComplete="off"
        onSubmit={form.handleSubmit(onSubmit)}
        className="mb-16"
      >
        <div className="space-y-6">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("itemName")}</FormLabel>
                <FormControl>
                  <Input
                    autoFocus={!isEditMode}
                    maxLength="100"
                    placeholder="egNoodles"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormField
              control={form.control}
              name="category"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("itemCategory")}</FormLabel>
                  <FormControl>
                    <ItemCategoriesCombobox {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="itemType"
              render={({ field }) => (
                <FormItem>
                  <Label id="itemTypeDesc">{t("itemType")}</Label>
                  <ButtonRadioGroup
                    value={field.value}
                    aria-labelledby="itemTypeDesc"
                    onValueChange={field.onChange}
                  >
                    <ButtonRadioItem
                      intent={
                        field.value === "product"
                          ? "primaryAccentBordered"
                          : "neutralAccent"
                      }
                      size="2"
                      value="product"
                      className={isEditMode && "data-[state=unchecked]:hidden"}
                    >
                      {t("product")}
                    </ButtonRadioItem>
                    <ButtonRadioItem
                      intent={
                        field.value === "service"
                          ? "primaryAccentBordered"
                          : "neutralAccent"
                      }
                      size="2"
                      value="service"
                      className={isEditMode && "data-[state=unchecked]:hidden"}
                      onClick={() => {
                        form.setValue("openingStock", "");
                        form.setValue("lowStockQuantity", "");
                        form.setValue("mrpPrice", "");
                        form.setValue("wholesalePrice", {
                          ...form.getValues("wholesalePrice"),
                          price: "",
                        });
                        form.setValue("wholesaleQuantity", "");
                        form.setValue("purchasePrice", {
                          price: "",
                          taxType: "without",
                        });
                      }}
                    >
                      {t("service")}
                    </ButtonRadioItem>
                  </ButtonRadioGroup>
                </FormItem>
              )}
            />
          </div>
        </div>
        <Tabs
          value={currentTab}
          onValueChange={setCurrentTab}
          className="w-full"
        >
          <TabsList className="my-4">
            <TabsTrigger value="stock">{t("stockDetails")}</TabsTrigger>
            <TabsTrigger value="others">{t("others")}</TabsTrigger>
          </TabsList>
          <TabsContent value="stock" className="space-y-6">
            <div
              className={cn(
                "w-full grid content-stretch grid-cols-1 gap-6",
                watchItemType === "product" && !isEditMode && "md:grid-cols-2",
              )}
            >
              {watchItemType === "product" && !isEditMode && (
                <FormField
                  control={form.control}
                  name="openingStock"
                  render={({ field: { value, onChange, ...rest } }) => (
                    <FormItem>
                      <FormLabel>{t("openingStock")}</FormLabel>
                      <FormControl>
                        <PositiveDecimalInput
                          decimalPlace={inventorySettings.decimalPlaces}
                          value={value}
                          className={selectedPrimaryUnit && "pr-16"}
                          onChange={onChange}
                          endIcon={selectedPrimaryUnit}
                          {...rest}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}
              <FormField
                control={form.control}
                name="measuringUnit"
                render={({ field }) => (
                  <FormItem>
                    <Label>{t("measuringUnit")}</Label>
                    <MeasuringUnitSection
                      value={field.value}
                      type={watchItemType}
                      selectedPrimaryUnit={selectedPrimaryUnit}
                      selectedSecondaryUnit={selectedSecondaryUnit}
                      cantChange={
                        isEditMode &&
                        initialvalues?.secondary_unit &&
                        initialvalues?.total_transactions > 0
                      }
                      onChange={(value) => {
                        field.onChange(value);
                      }}
                      isEditMode={isEditMode}
                    />
                  </FormItem>
                )}
              />
            </div>
            {itemWiseTax && (
              <FormField
                control={form.control}
                name="taxRate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("taxRate")}</FormLabel>
                    <Select
                      value={field.value}
                      onValueChange={(value) => {
                        handleTaxRateChange(field.value, value);
                        field.onChange(value);
                      }}
                    >
                      <FormControl>
                        <SelectTrigger intent="form" size="2">
                          <SelectValue placeholder="Select Tax" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent sameAsTriggerWidth>
                        <SelectItemWithItemText value={NO_TAX_RATE}>
                          {t("none")}
                        </SelectItemWithItemText>
                        {itemTaxOptions?.map(({ label, value }) => (
                          <SelectItemWithTruncatedText
                            key={value}
                            value={value}
                          >
                            {label}
                          </SelectItemWithTruncatedText>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}
            <div
              className={cn(
                "w-full grid content-stretch grid-cols-1 gap-6",
                watchItemType === "product" ? "md:grid-cols-2" : "grid-cols-1",
              )}
            >
              <FormField
                control={form.control}
                name="salesPrice"
                render={({ field: { value, onChange, ...rest } }) => (
                  <FormItem>
                    <FormLabel>{t("salesPrice")}</FormLabel>
                    <TaxablePriceInput
                      value={value}
                      onChange={onChange}
                      unit={selectedPrimaryUnit}
                      isTaxRateApplied={isTaxRateApplied}
                      {...rest}
                    />
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="purchasePrice"
                render={({ field: { value, onChange, ...rest } }) => (
                  <FormItem>
                    <FormLabel>{t("purchasePrice")}</FormLabel>
                    <TaxablePriceInput
                      value={value}
                      onChange={onChange}
                      unit={selectedPrimaryUnit}
                      isTaxRateApplied={isTaxRateApplied}
                      {...rest}
                    />
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            {(showSecondaryUnitSalesPrice || showMrpPrice) && (
              <div
                className={cn(
                  "w-full grid content-stretch grid-cols-1 gap-6",
                  // mrp only pairs up with the secondary unit price, on its
                  // own it takes the whole row
                  showSecondaryUnitSalesPrice &&
                    showMrpPrice &&
                    "md:grid-cols-2",
                )}
              >
                {showSecondaryUnitSalesPrice && (
                  <FormField
                    control={form.control}
                    name="secondaryUnitSalesPrice"
                    render={({ field: { value, onChange, ...rest } }) => (
                      <FormItem>
                        <FormLabel>{t("salesPriceForSecondaryUnit")}</FormLabel>
                        <TaxablePriceInput
                          value={value}
                          onChange={onChange}
                          unit={selectedSecondaryUnit}
                          isTaxRateApplied={isTaxRateApplied}
                          {...rest}
                        />
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}
                {showMrpPrice && (
                  <FormField
                    control={form.control}
                    name="mrpPrice"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t("mrpPrice")}</FormLabel>
                        <FormControl>
                          <InputWithCurrencyPrefix
                            currencyCodeAtStart
                            className={selectedPrimaryUnit && "pr-16"}
                            endIcon={
                              selectedPrimaryUnit && `/${selectedPrimaryUnit}`
                            }
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}
              </div>
            )}
            {/* commented out for later use */}
            {/* <div className="grid grid-cols1 md:grid-cols-2 gap-6">
              {watchItemType === "product" ? (
                <FormField
                  control={form.control}
                  name="hsn"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>HSN</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          placeholder="eg. 4010"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                      <FindItemCodes
                        type="HSN"
                        onChange={(value) => field.onChange(value)}
                      />
                    </FormItem>
                  )}
                />
              ) : (
                <FormField
                  control={form.control}
                  name="sac"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>SAC</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          placeholder="eg. 4010"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                      <FindItemCodes
                        type="SAC"
                        onChange={(value) => field.onChange(value)}
                      />
                    </FormItem>
                  )}
                />
              )}
              <FormField
                control={form.control}
                name="gst"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>GST</FormLabel>
                    <SelectInput
                      value={field.value}
                      onChange={(value) => field.onChange(value)}
                      placeholder="Select GST"
                      options={gstTypes}
                    />
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div> */}

            {showItemWholesalePrice && watchItemType === "product" && (
              <div className="space-y-2">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="wholesalePrice"
                    render={({ field: { value, onChange, ...rest } }) => (
                      <FormItem>
                        <FormLabel>{t("wholesalePrice")}</FormLabel>
                        <TaxablePriceInput
                          value={value}
                          onChange={onChange}
                          unit={selectedPrimaryUnit}
                          isTaxRateApplied={isTaxRateApplied}
                          {...rest}
                        />
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="wholesaleQuantity"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t("minWholesaleQuantity")}</FormLabel>
                        <FormControl>
                          <PositiveDecimalInput
                            className={selectedPrimaryUnit && "pr-16"}
                            endIcon={selectedPrimaryUnit}
                            decimalPlace={inventorySettings.decimalPlaces}
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                {watchWholesaleQuantity ? (
                  <div className="flex gap-2 items-start text-16">
                    <span aria-hidden className="p-1">
                      <svg
                        width="18"
                        height="18"
                        viewBox="0 0 18 18"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          d="M9.0013 13.168C9.23741 13.168 9.43533 13.0881 9.59505 12.9284C9.75478 12.7687 9.83464 12.5707 9.83464 12.3346V9.0013C9.83464 8.76519 9.75478 8.56728 9.59505 8.40755C9.43533 8.24783 9.23741 8.16797 9.0013 8.16797C8.76519 8.16797 8.56728 8.24783 8.40755 8.40755C8.24783 8.56728 8.16797 8.76519 8.16797 9.0013V12.3346C8.16797 12.5707 8.24783 12.7687 8.40755 12.9284C8.56728 13.0881 8.76519 13.168 9.0013 13.168ZM9.0013 6.5013C9.23741 6.5013 9.43533 6.42144 9.59505 6.26172C9.75478 6.102 9.83464 5.90408 9.83464 5.66797C9.83464 5.43186 9.75478 5.23394 9.59505 5.07422C9.43533 4.9145 9.23741 4.83464 9.0013 4.83464C8.76519 4.83464 8.56728 4.9145 8.40755 5.07422C8.24783 5.23394 8.16797 5.43186 8.16797 5.66797C8.16797 5.90408 8.24783 6.102 8.40755 6.26172C8.56728 6.42144 8.76519 6.5013 9.0013 6.5013ZM9.0013 17.3346C7.84852 17.3346 6.76519 17.1159 5.7513 16.6784C4.73741 16.2409 3.85547 15.6471 3.10547 14.8971C2.35547 14.1471 1.76172 13.2652 1.32422 12.2513C0.886719 11.2374 0.667969 10.1541 0.667969 9.0013C0.667969 7.84852 0.886719 6.76519 1.32422 5.7513C1.76172 4.73741 2.35547 3.85547 3.10547 3.10547C3.85547 2.35547 4.73741 1.76172 5.7513 1.32422C6.76519 0.886719 7.84852 0.667969 9.0013 0.667969C10.1541 0.667969 11.2374 0.886719 12.2513 1.32422C13.2652 1.76172 14.1471 2.35547 14.8971 3.10547C15.6471 3.85547 16.2409 4.73741 16.6784 5.7513C17.1159 6.76519 17.3346 7.84852 17.3346 9.0013C17.3346 10.1541 17.1159 11.2374 16.6784 12.2513C16.2409 13.2652 15.6471 14.1471 14.8971 14.8971C14.1471 15.6471 13.2652 16.2409 12.2513 16.6784C11.2374 17.1159 10.1541 17.3346 9.0013 17.3346Z"
                          fill="#3AB98D"
                        />
                      </svg>
                    </span>
                    <span>
                      {t("itemsBilledAtWholesalePriceForUnits", {
                        quantity: quantityFormatter(watchWholesaleQuantity),
                      })}
                      .
                    </span>
                  </div>
                ) : null}
              </div>
            )}

            {watchItemType === "product" && (
              <LowStockSection
                isEditMode={isEditMode}
                form={form}
                decimalPlaces={inventorySettings.decimalPlaces}
                units={watchMeasuringUnit}
                selectedPrimaryUnit={selectedPrimaryUnit}
                selectedSecondaryUnit={selectedSecondaryUnit}
              />
            )}
          </TabsContent>
          <TabsContent value="others" className="space-y-6">
            <div
              className={cn(
                "grid grid-cols-1 gap-6",
                country.showHSCode && "md:grid-cols-2",
              )}
            >
              <FormField
                control={form.control}
                name="code"
                render={({ field }) => (
                  <FormItem className="relative">
                    <FormLabel>{t("itemCode")}</FormLabel>
                    <div className="relative">
                      <FormControl>
                        <InputwithIcons
                          placeholder={t("enterItemCode")}
                          endIconClassName={cn("pe-1 cursor-pointer")}
                          className={!field.value && "pe-24"}
                          {...field}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                            }
                          }}
                          maxLength={20}
                          endIcon={
                            field.value ? null : (
                              <ButtonWithLoader
                                onClick={() => {
                                  generateCode();
                                }}
                                disabledAndLoading={isGeneratingBarcode}
                                intent="neutralAccent"
                                size={2}
                                className="pointer-events-auto"
                              >
                                {t("generate")}
                              </ButtonWithLoader>
                            )
                          }
                        />
                      </FormControl>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
              {country.showHSCode && (
                <FormField
                  control={form.control}
                  name="hsCode"
                  render={({ field }) => (
                    <FormItem className="relative">
                      <FormLabel>{t("hsCode")}</FormLabel>
                      <FormControl>
                        <HSCodeInput
                          placeholder={t("enterHSCode")}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}
            </div>

            {showItemLocation && watchItemType === "product" && (
              <FormField
                control={form.control}
                name="itemLocation"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("location")}</FormLabel>
                    <FormControl>
                      <Input placeholder={t("enterItemLocation")} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("description")}</FormLabel>
                  <FormControl>
                    <Textarea
                      className="h-13"
                      placeholder={`${t("enterDescription")}...`}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {showItemImageUpload && (
              <FormField
                control={form.control}
                name="images"
                render={({ field: { value, onChange } }) => (
                  <FormItem>
                    <Label>{t("addImage")}</Label>
                    <MultiImageUploadOnDeletionOrder
                      shouldRevokeURL={false}
                      value={value}
                      imageCount={1}
                      onChange={(value) => onChange(value)}
                    />
                  </FormItem>
                )}
              />
            )}
          </TabsContent>
        </Tabs>
        <div className="w-full fixed bottom-0">
          <div className="space-y-4 bg-background w-full md:w-[600px]">
            <div className="border border-soft"></div>
            <div className="flex justify-end gap-2 pb-4">
              <ButtonWithLoader
                size="2"
                type="submit"
                className="order-last"
                disabledAndLoading={
                  !isSaveAndNewMode && createOrUpdateItemsMutation.isPending
                }
              >
                {t(isEditMode ? "updateItem" : "addItem")}
              </ButtonWithLoader>
              {!isEditMode && (
                <ButtonWithLoader
                  size="2"
                  type="submit"
                  intent="outline"
                  disabledAndLoading={
                    isSaveAndNewMode && createOrUpdateItemsMutation.isPending
                  }
                  onClick={() => setSaveAndNewMode(true)}
                >
                  {t("saveAndNew")}
                </ButtonWithLoader>
              )}
            </div>
          </div>
        </div>
      </form>
    </Form>
  );
};

// price input which gets a with / without tax dropdown once a tax rate is
// applied, value is of shape { price, taxType }
export const TaxablePriceInput = ({
  value,
  onChange,
  unit,
  isTaxRateApplied,
  ...props
}) => {
  if (isTaxRateApplied) {
    return (
      <PricesDropdownInput
        placeholder=""
        value={value}
        onChange={onChange}
        unit={unit}
        {...props}
      />
    );
  }

  return (
    <FormControl>
      <InputWithCurrencyPrefix
        currencyCodeAtStart
        value={value?.price}
        onChange={(val) => onChange({ ...value, price: val })}
        className={unit && "pr-16"}
        endIcon={unit && `/${unit}`}
        {...props}
      />
    </FormControl>
  );
};

export const PricesDropdownInput = ({
  value,
  onChange,
  placeholder,
  unit,
  disabled = false,
  ...props
}) => {
  const { t } = useTranslation();
  return (
    <div className="relative w-full">
      <FormControl>
        <InputWithCurrencyPrefix
          currencyCodeAtStart
          className={cn("w-full", unit ? "pr-40" : "pr-28")}
          value={value?.price}
          onChange={(val) => onChange({ ...value, price: val })}
          placeholder={placeholder}
          // the unit and tax dropdown take up the end of the input
          endIcon={null}
          disabled={disabled}
          {...props}
        />
      </FormControl>
      <div className="absolute inset-y-1 end-1 flex items-center gap-3">
        {unit && (
          <span aria-hidden className="text-14 text-icon-icon">
            {`/${unit}`}
          </span>
        )}
        <Select
          onValueChange={(val) => onChange({ ...value, taxType: val })}
          value={value?.taxType}
          disabled={disabled}
        >
          <SelectPrimitive.Trigger className="h-full bg-surface flex items-center justify-start gap-1 px-2 py-2 hover:bg-secondary text-default text-14 rounded-3 outline-none ring-offset-2 ring-offset-soft focus-visible:ring-2 focus-visible:ring-focus disabled:cursor-not-allowed disabled:hover:bg-surface">
            <SelectValue />
            <SelectPrimitive.Icon>
              <ChevronDown />
            </SelectPrimitive.Icon>
          </SelectPrimitive.Trigger>
          <SelectContent align="end">
            {taxOptionTypes?.map(({ value, label }) => (
              <SelectItemWithItemText
                key={value}
                value={value}
                className="text-default font-medium text-14"
              >
                {t(label)}
              </SelectItemWithItemText>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
};

function useAddInventoryFormSchema() {
  const { t } = useTranslation();
  return z
    .object({
      name: z
        .string()
        .min(1, { message: t("itemNameIsRequired") })
        .max(100, { message: t("itemNameLimit") }),
      category: z.any().optional(),
      // { invalid_type_error: "Category is Required" })
      // .min(1, { message: "Category is Required" }),
      itemType: z.string().optional(),
      itemLocation: z
        .string()
        .max(100, { message: t("itemLocationLimit") })
        .optional(),
      measuringUnit: z.any().optional(),
      taxRate: z.string().optional(),
      salesPrice: z.any().optional(),
      purchasePrice: z.any().optional(),
      secondaryUnitSalesPrice: z.any().optional(),
      mrpPrice: z.coerce.number().optional(),
      wholesalePrice: z.any().optional(),
      wholesaleQuantity: z.coerce.number().optional(),
      code: z
        .string()
        .max(20, { message: t("itemCodeLimit") })

        .optional(),
      hsCode: z
        .string()
        .max(HS_CODE_MAX_LENGTH, { message: t("hsCodeLimit") })
        .optional(),
      description: z
        .string()
        .max(300, { message: t("itemDescriptionLimit") })
        .optional(),
      images: z.array(z.any()).optional(),
      openingStock: z.any().optional(),
      lowStockAlert: z.boolean().default(false),
      lowStockQuantity: z.any().optional(),
      asOfDate: z.coerce
        .date()
        .optional()
        .default(() => new Date()),
      batchName: z.string().optional(),
      hsn: z.coerce.number().optional(),
      gst: z.string().optional(),
      sac: z.string().optional(),
      serial: z.any().optional(),
    })
    .superRefine((data, ctx) => {
      // Check category field
      if (!data.category) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: t("categoryIsRequired"),
          path: ["category"],
        });
      }

      // Check wholesaleQuantity and wholesalePrice fields
      const wholesalePrice = Number(data.wholesalePrice?.price || 0);

      if (
        data.wholesaleQuantity != null &&
        data.wholesaleQuantity > 0 &&
        wholesalePrice <= 0
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: t("enterWholesalePrice"),
          path: ["wholesalePrice"],
        });
      }

      if (
        wholesalePrice > 0 &&
        (data.wholesaleQuantity == null || data.wholesaleQuantity <= 0)
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: t("enterWholesaleQuantity"),
          path: ["wholesaleQuantity"],
        });
      }
    });
}

const itemTypes = [
  { label: "product", value: "product" },
  { label: "service", value: "service" },
];

const taxOptionTypes = [
  { label: "withoutTax", value: "without" },
  { label: "withTax", value: "with" },
];

export const NO_TAX_RATE = "none";

// price fields that carry a with / without tax type alongside the price
const TAXABLE_PRICE_FIELDS = [
  "salesPrice",
  "purchasePrice",
  "secondaryUnitSalesPrice",
  "wholesalePrice",
];

/**
 * The tax select value an item starts with. Rates can repeat ("VAT 100%" and
 * "GST 100%") while names are unique, so the option is the one at the item's
 * rate with its tax name (`tax_code`); an item saved without a name takes the
 * first option at its rate, and a rate no longer listed keeps the item's own
 * rate and name.
 */
const getInitialTaxRate = (taxRate, taxCode, taxOptions) => {
  if (taxRate === undefined || taxRate === null || taxRate === "") {
    return NO_TAX_RATE;
  }
  const optionsAtRate = (taxOptions ?? []).filter(
    ({ percent }) => Number(percent) === Number(taxRate),
  );
  const option = taxCode
    ? optionsAtRate.find(({ label }) => label === taxCode)
    : optionsAtRate[0];
  return option?.value ?? toTaxRateOptionValue(taxRate, taxCode ?? "");
};

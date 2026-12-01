import { useForm } from "react-hook-form";
import { Button, ButtonAsInput, ButtonWithLoader } from "../ui/button";
import {
  DialogClose,
  DialogContentBordered,
  DialogContentBorderedScrollableArea,
  DialogFooterBordered,
} from "../ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../ui/form";
import { Input, InputwithIcons, PositiveDecimalInput } from "../ui/input";
import { HSCodeInput, HS_CODE_MAX_LENGTH } from "@/components/hs-code-input";
import { Label } from "../ui/label";
import { ButtonRadioGroup, ButtonRadioItem } from "../ui/button-radio-group";
import {
  cn,
  convertToFloat,
  parseTaxRateOptionValue,
  transformTaxOptions,
} from "@/utils";
import {
  Select,
  SelectContent,
  SelectItemWithItemText,
  SelectItemWithTruncatedText,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import {
  NO_TAX_RATE,
  TaxablePriceInput,
} from "../inventory/add-item/add-item-form";
import {
  useAllInventoryUnits,
  useCreateOrUpdateInventoryItem,
} from "@/query-mutations/inventory";
import { ItemCategoriesCombobox } from "../inventory/item-categories-combobox";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandItemIndicator,
  CommandList,
} from "../ui/command";
import { forwardRef, useEffect, useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useBusinessStore } from "@/stores/business";
import { useShallow } from "zustand/react/shallow";
import { PlusIcon } from "../icons";
import { Textarea } from "../ui/text-area";
import { useTranslation } from "@/lib/next-i18next";
import { useUserCountry } from "@/hooks/use-user-country";
import { useItemWiseTaxEnabled } from "@/hooks/use-item-wise-tax-enabled";
import { getBarcodeData } from "@/services/inventory";

const AddNewItemDialogContent = ({ title, children, ...props }) => {
  const { t } = useTranslation();
  return (
    <DialogContentBordered
      className="max-w-[715px]"
      title={t(title)}
      {...props}
    >
      {children}
    </DialogContentBordered>
  );
};

const AddnewItemForm = ({
  initialvalues,
  isEditMode = false,
  onSuccessForm,
  ...props
}) => {
  const { toast } = useToast();
  const { t } = useTranslation();
  const itemTypes = useItemTypes();
  const [showSecondaryUnit, setShowSecondaryUnit] = useState(false);
  const [isGeneratingBarcode, setIsGeneratingBarcode] = useState(false);

  const country = useUserCountry();

  const { inventorySettings, taxRate } = useBusinessStore(
    useShallow((state) => ({
      inventorySettings: state.settings.inventorySettings,
      taxRate: state.settings?.taxRate,
    })),
  );
  const itemWiseTax = useItemWiseTaxEnabled();
  const taxOptions = transformTaxOptions(taxRate);

  const addInventoryFormSchema = useAddInventoryFormSchema();

  const form = useForm({
    resolver: zodResolver(addInventoryFormSchema),
    defaultValues: {
      name: initialvalues?.name || "",
      category: initialvalues?.category || "",
      itemType: itemTypes[0].value,
      primaryUnit: inventorySettings?.defaultUnit?.primaryUnit || "",
      secondaryUnit: inventorySettings?.defaultUnit?.secondaryUnit || "",
      conversionRate: inventorySettings?.defaultUnit?.conversionRate || "",
      taxRate: NO_TAX_RATE,
      salesPrice: {
        price: "",
        taxType: "without",
      },
      purchasePrice: {
        price: "",
        taxType: "without",
      },
      openingStock: "",
      code: "",
      hsCode: "",
      description: "",
    },
  });

  const [watchPrimaryUnit, watchSecondaryUnit] = form.watch([
    "primaryUnit",
    "secondaryUnit",
  ]);

  const { data: units } = useAllInventoryUnits();
  const primaryShort =
    units?.find((unit) => unit?.idx === watchPrimaryUnit)?.short || "";
  const secondaryShort =
    units?.find((unit) => unit?.idx === watchSecondaryUnit)?.short || "";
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

  useEffect(() => {
    if (watchSecondaryUnit) {
      setShowSecondaryUnit(true);
    }
  }, [watchSecondaryUnit]);

  const createOrUpdateItemsMutation = useCreateOrUpdateInventoryItem({
    onSuccess: (data) => {
      toast({ title: t("itemAddedSuccessfully") });
      form.reset();
      onSuccessForm(data);
    },
    onError: ({ response }) => {
      const errorObj = response?.data?.detail;
      const backendToFrontEndMap = {
        name: "name",
        category: "category",
        sales_price: "salesPrice",
        purchase_price: "purchasePrice",
        code: "code",
        hs_code: "hsCode",
        description: "description",
      };
      for (let key of Object.keys(errorObj)) {
        form.setError(
          backendToFrontEndMap[key],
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

  function onSubmit(values) {
    const {
      name,
      category,
      itemType,
      primaryUnit,
      secondaryUnit,
      conversionRate,
      salesPrice,
      purchasePrice,
      openingStock,
      hsCode,
      code,
      description,
      taxRate,
    } = values;
    const meta = { batch: null, serial: null };
    const formData = new FormData();
    formData.append("name", name);
    formData.append("category", category?.idx);
    formData.append("meta", JSON.stringify(meta));
    formData.append("item_type", itemType);
    formData.append("sales_price", convertToFloat(salesPrice?.price));
    formData.append("purchase_price", convertToFloat(purchasePrice?.price));

    const isTaxRateSelected = taxRate !== NO_TAX_RATE;

    // the select's value carries the rate and the name of the tax rate picked
    // (tax_code), as rates can repeat while names are unique
    const { taxPercent, taxName } = parseTaxRateOptionValue(taxRate);
    formData.append("tax_rate", isTaxRateSelected ? taxPercent : "");
    formData.append("tax_code", isTaxRateSelected ? taxName : "");
    formData.append(
      "sales_price_with_tax",
      isTaxRateSelected && salesPrice?.taxType === "with",
    );
    formData.append(
      "purchase_price_with_tax",
      isTaxRateSelected && purchasePrice?.taxType === "with",
    );
    formData.append("primary_unit", primaryUnit || "");
    formData.append("secondary_unit", secondaryUnit || "");
    formData.append("conversion_rate", conversionRate || "");
    formData.append("opening_stock", openingStock || "");
    formData.append("code", code);
    country.showHSCode && formData.append("hs_code", hsCode);
    formData.append("description", description);

    createOrUpdateItemsMutation.mutate({
      formData,
      params: isEditMode
        ? {
            delete_image: deleteItemImage,
          }
        : {},
    });
  }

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
  return (
    <>
      <Form {...form}>
        <form
          onSubmit={(e) => {
            e.stopPropagation();
            form.handleSubmit(onSubmit)(e);
          }}
          {...props}
        >
          <DialogContentBorderedScrollableArea>
            <div className="space-y-6">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("itemName")}</FormLabel>
                    <FormControl>
                      <Input
                        intent="transparent"
                        placeholder="enterItemName"
                        autoComplete="off"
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
                      <ItemCategoriesCombobox portal={false} {...field} />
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
                          size="2"
                          value="product"
                          intent={
                            field.value === "product"
                              ? "primaryAccentBordered"
                              : "neutralAccent"
                          }
                        >
                          {t("product")}
                        </ButtonRadioItem>
                        <ButtonRadioItem
                          size="2"
                          value="service"
                          intent={
                            field.value === "service"
                              ? "primaryAccentBordered"
                              : "neutralAccent"
                          }
                          onClick={() => form.setValue("openingStock", "")}
                        >
                          {t("service")}
                        </ButtonRadioItem>
                      </ButtonRadioGroup>
                    </FormItem>
                  )}
                />
              </div>

              <hr className="w-full border-soft" />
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
                          <SelectTrigger intent="transparent" size="2">
                            <SelectValue placeholder={t("selectTax")} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent sameAsTriggerWidth>
                          <SelectItemWithItemText value={NO_TAX_RATE}>
                            {t("none")}
                          </SelectItemWithItemText>
                          {taxOptions?.map(({ label, value }) => (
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
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="salesPrice"
                  render={({ field: { value, onChange, ...rest } }) => (
                    <FormItem>
                      <FormLabel>{t("salesPrice")}</FormLabel>
                      <TaxablePriceInput
                        value={value}
                        onChange={onChange}
                        unit={primaryShort}
                        isTaxRateApplied={isTaxRateApplied}
                        intent="transparent"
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
                        unit={primaryShort}
                        isTaxRateApplied={isTaxRateApplied}
                        intent="transparent"
                        {...rest}
                      />
                      <FormMessage />
                    </FormItem>
                  )}
                />
                {watchItemType === "product" && (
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
                            intent="transparent"
                            className={watchSecondaryUnit && "pr-16"}
                            onChange={onChange}
                            endIcon={primaryShort}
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
                  name="primaryUnit"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("primaryUnit")}</FormLabel>
                      <FormControl>
                        <UnitsComboBox
                          value={field.value}
                          onChange={(value) => {
                            field.onChange(value);
                            if (!value) {
                              form.setValue("secondaryUnit", "");
                              form.setValue("conversionRate", "");
                            }
                          }}
                          units={units}
                          disabledUnit={watchSecondaryUnit}
                          placeholder={
                            watchItemType === "product"
                              ? "eg. Kilogram"
                              : "eg. Days"
                          }
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {!showSecondaryUnit && (
                  <Button
                    size="2"
                    intent="plain"
                    iconStart={PlusIcon}
                    className="w-fit p-0 h-fit self-center"
                    onClick={() => setShowSecondaryUnit(true)}
                  >
                    {t("addSecondaryUnit")}
                  </Button>
                )}
                {showSecondaryUnit && (
                  <FormField
                    control={form.control}
                    name="secondaryUnit"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t("secondaryUnit")}</FormLabel>
                        <FormControl>
                          <UnitsComboBox
                            value={field.value}
                            onChange={(value) => {
                              if (!value) {
                                form.setValue("conversionRate", "");
                              }
                              field.onChange(value);
                            }}
                            units={units}
                            disabledUnit={watchPrimaryUnit}
                            placeholder={
                              watchItemType === "product"
                                ? "eg. Gram"
                                : "eg. Hours"
                            }
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                )}
                {watchPrimaryUnit && watchSecondaryUnit && (
                  <FormField
                    control={form.control}
                    name="conversionRate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t("conversionRate")}</FormLabel>
                        <FormControl>
                          <PositiveDecimalInput
                            decimalPlace={3}
                            intent="transparent"
                            placeholder="eg. 1"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                        <div className="flex gap-2 items-center text-16 pt-1">
                          <span aria-hidden className="text-primary">
                            <svg
                              width="18"
                              height="18"
                              viewBox="0 0 18 18"
                              fill="none"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <path
                                d="M9.0013 13.168C9.23741 13.168 9.43533 13.0881 9.59505 12.9284C9.75478 12.7687 9.83464 12.5707 9.83464 12.3346V9.0013C9.83464 8.76519 9.75478 8.56728 9.59505 8.40755C9.43533 8.24783 9.23741 8.16797 9.0013 8.16797C8.76519 8.16797 8.56728 8.24783 8.40755 8.40755C8.24783 8.56728 8.16797 8.76519 8.16797 9.0013V12.3346C8.16797 12.5707 8.24783 12.7687 8.40755 12.9284C8.56728 13.0881 8.76519 13.168 9.0013 13.168ZM9.0013 6.5013C9.23741 6.5013 9.43533 6.42144 9.59505 6.26172C9.75478 6.102 9.83464 5.90408 9.83464 5.66797C9.83464 5.43186 9.75478 5.23394 9.59505 5.07422C9.43533 4.9145 9.23741 4.83464 9.0013 4.83464C8.76519 4.83464 8.56728 4.9145 8.40755 5.07422C8.24783 5.23394 8.16797 5.43186 8.16797 5.66797C8.16797 5.90408 8.24783 6.102 8.40755 6.26172C8.56728 6.42144 8.76519 6.5013 9.0013 6.5013ZM9.0013 17.3346C7.84852 17.3346 6.76519 17.1159 5.7513 16.6784C4.73741 16.2409 3.85547 15.6471 3.10547 14.8971C2.35547 14.1471 1.76172 13.2652 1.32422 12.2513C0.886719 11.2374 0.667969 10.1541 0.667969 9.0013C0.667969 7.84852 0.886719 6.76519 1.32422 5.7513C1.76172 4.73741 2.35547 3.85547 3.10547 3.10547C3.85547 2.35547 4.73741 1.76172 5.7513 1.32422C6.76519 0.886719 7.84852 0.667969 9.0013 0.667969C10.1541 0.667969 11.2374 0.886719 12.2513 1.32422C13.2652 1.76172 14.1471 2.35547 14.8971 3.10547C15.6471 3.85547 16.2409 4.73741 16.6784 5.7513C17.1159 6.76519 17.3346 7.84852 17.3346 9.0013C17.3346 10.1541 17.1159 11.2374 16.6784 12.2513C16.2409 13.2652 15.6471 14.1471 14.8971 14.8971C14.1471 15.6471 13.2652 16.2409 12.2513 16.6784C11.2374 17.1159 10.1541 17.3346 9.0013 17.3346Z"
                                fill="currentColor"
                              />
                            </svg>
                          </span>
                          <span>
                            1 {primaryShort}{" "}
                            <span className="text-default-secondary">
                              = {field.value || "?"}{" "}
                              {watchSecondaryUnit ? secondaryShort : "?"}
                            </span>
                          </span>
                        </div>
                      </FormItem>
                    )}
                  />
                )}
              </div>
              <hr className="w-full border-soft" />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
                            intent="transparent"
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
                        <FormLabel>{t("HSCode")}</FormLabel>
                        <FormControl>
                          <HSCodeInput
                            intent="transparent"
                            placeholder="enterHSCode"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}
              </div>
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("description")}</FormLabel>
                    <FormControl>
                      <Textarea
                        intent="transparent"
                        className="h-13"
                        placeholder={`${t("writeDescriptionHere")}...`}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </DialogContentBorderedScrollableArea>
          <DialogFooterBordered>
            <DialogClose asChild>
              <Button intent="outline">{t("cancel")}</Button>
            </DialogClose>
            <ButtonWithLoader intent="primary" type="submit">
              {t("save")}
            </ButtonWithLoader>
          </DialogFooterBordered>
        </form>
      </Form>
    </>
  );
};
const UnitsComboBox = forwardRef(function (
  { value, onChange, units, placeholder, disabledUnit },
  ref,
) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const filteredUnits = units?.filter((unit) => unit.idx !== disabledUnit);
  const displayValue = filteredUnits?.find((unit) => unit.idx === value);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <FormControl>
          <ButtonAsInput
            intent="transparent"
            ref={ref}
            displayValue={displayValue}
            containerClassname="max-w-10/11 truncate"
          >
            {displayValue
              ? `${displayValue?.name} (${displayValue?.short})`
              : placeholder}
          </ButtonAsInput>
        </FormControl>
      </PopoverTrigger>
      <PopoverContent
        portal={false}
        sameAsTriggerWidth
        className="border border-border p-0"
      >
        <Command>
          <CommandInput placeholder="searchUnits" />
          <CommandEmpty>{t("noUnitFound")}</CommandEmpty>
          <CommandList>
            {filteredUnits?.map((unit) => {
              const isSelected = unit.idx === value;
              return (
                <CommandItem
                  key={unit.idx}
                  value={unit.name}
                  onSelect={() => {
                    onChange(isSelected ? "" : unit.idx);
                    setOpen(false);
                  }}
                >
                  <CommandItemIndicator isSelected={isSelected} />
                  <span className="break-all">
                    {unit?.name} ({unit?.short})
                  </span>
                </CommandItem>
              );
            })}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
});

UnitsComboBox.displayName = "UnitsComboBox";

const TAXABLE_PRICE_FIELDS = ["salesPrice", "purchasePrice"];

function useItemTypes() {
  const { t } = useTranslation();
  return [
    { label: t("product"), value: "product" },
    { label: t("service"), value: "service" },
  ];
}

function useAddInventoryFormSchema() {
  const { t } = useTranslation();
  return z
    .object({
      name: z.string().min(1, { message: t("itemNameIsRequired") }),
      category: z.any().optional(),
      itemType: z.string().optional(),
      taxRate: z.string().optional(),
      primaryUnit: z.any().optional(),
      secondaryUnit: z.any().optional(),
      conversionRate: z.coerce
        .number({ invalid_type_error: t("conversionRateMustBeAValidNumber") })
        .optional(),
      salesPrice: z.any().optional(),
      purchasePrice: z.any().optional(),
      openingStock: z.any().optional(),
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
        .max(300, { message: t("itemDescriptionCannotExceed300Chars") })
        .optional(),
    })
    .refine(
      (val) =>
        val.category !== "" &&
        val.category !== null &&
        val.category !== undefined,
      {
        message: t("categoryIsRequired"),
        path: ["category"],
      },
    )
    .refine(
      (val) =>
        //primaryUnit is required if secondary unit is selected
        val.secondaryUnit === "" || val.primaryUnit !== "",
      {
        message: t("primaryUnitIsRequired"),
        path: ["primaryUnit"],
      },
    )
    .refine(
      (val) =>
        // Check if both primaryUnit and secondaryUnit are selected
        val.primaryUnit === "" ||
        val.secondaryUnit === "" ||
        val.conversionRate > 0,
      {
        message: t("conversionRateIsRequired"),
        path: ["conversionRate"],
      },
    );
}

export { AddnewItemForm, AddNewItemDialogContent };

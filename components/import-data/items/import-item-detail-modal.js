import { Button, ButtonWithLoader } from "@/components/ui/button";
import {
  DialogClose,
  DialogContentBordered,
  DialogContentBorderedScrollableArea,
  DialogFooterBordered,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { PositiveDecimalInput, Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { getInitialValues } from "../parties/import-party-detail-modal";
import { useItemBulkCreate } from "@/query-mutations/items";
import { useShallow } from "zustand/react/shallow";
import { useState } from "react";
import { useBusinessStore } from "@/stores/business";
import { InputWithCurrencyPrefix } from "@/components/input-with-currency-prefix";
import { useTranslation } from "@/lib/next-i18next";
import { useUserCountry } from "@/hooks/use-user-country";
import { ImportUnitCombobox } from "./import-unit-combobox";
import { toItemBulkPayload } from "./item-import-payload";
import {
  CONVERSION_RATE_DECIMAL_PLACES,
  ITEM_CODE_MAX_LENGTH,
  translateItemImportError,
  validateItemRow,
} from "./item-import-validation";
import { HSCodeInput } from "@/components/hs-code-input";

function ImportItemDetailModal({ children, ...props }) {
  return (
    <DialogContentBordered
      className="max-w-2xl"
      title="editItemDetails"
      {...props}
    >
      {children}
    </DialogContentBordered>
  );
}

const backendToFrontEndItemsMap = {
  name: "name",
  category: "itemCategory",
  sales_price: "salesPrice",
  purchase_price: "purchasePrice",
  code: "itemCode",
  opening_stock: "openingStock",
  primary_unit: "primaryUnit",
  secondary_unit: "secondaryUnit",
  conversion_rate: "conversionRate",
  market_price: "mrpPrice",
  wholesale_price: "wholesalePrice",
  wholesale_quantity: "wholesaleQuantity",
  secondary_unit_sales_price: "secondaryUnitSalesPrice",
  low_stock: "lowStock",
  hs_code: "hsCode",
  description: "description",
};

//converts form values back to the row shape used by the import table
const formValuesToRow = (values) =>
  Object.entries(backendToFrontEndItemsMap).reduce((acc, [back, front]) => {
    acc[back] = values[front];
    return acc;
  }, {});

//error cells of the row carry the backend message to show in the form
const getFormErrors = (itemData) =>
  Object.entries(itemData).reduce((acc, [key, cell]) => {
    const formKey = backendToFrontEndItemsMap[key];
    if (formKey && cell && typeof cell === "object" && cell.type === "error") {
      acc[formKey] = { type: "custom", message: cell.formMessage };
    }
    return acc;
  }, {});

function ImportItemDetailForm({
  afterSubmit,
  className,
  rowId,
  updateRow,
  deleteRow,
  itemData,
}) {
  const { toast } = useToast();
  const { t } = useTranslation();
  const country = useUserCountry();

  //for quantity related inputs, we access decimal places from inv settings
  const { inventorySettings } = useBusinessStore(
    useShallow((state) => ({
      inventorySettings: state.settings.inventorySettings,
    })),
  );

  //kept in state so the reference stays stable while the dialog is open
  const [formErrors] = useState(() => getFormErrors(itemData));

  // Get initial values from itemData
  const initialValues = getInitialValues(itemData);
  //digit/decimal limits and unit/wholesale pairings are checked here, the
  //rest come from the item bulk create check
  const schema = useSchema({
    amountLength: country?.amountLength,
    quantityDecimalPlaces: inventorySettings?.decimalPlaces,
    showHSCode: country?.showHSCode,
  });
  const form = useForm({
    errors: formErrors,
    resolver: zodResolver(schema),
    defaultValues: {
      name: initialValues?.name?.toString() || "",
      itemCategory: initialValues?.category?.toString() || "",
      salesPrice: initialValues?.sales_price || 0,
      purchasePrice: initialValues?.purchase_price || 0,
      itemCode: initialValues?.code?.toString() || "",
      openingStock: initialValues?.opening_stock || 0,
      primaryUnit: initialValues?.primary_unit?.toString() || "",
      secondaryUnit: initialValues?.secondary_unit?.toString() || "",
      conversionRate: initialValues?.conversion_rate,
      mrpPrice: initialValues?.market_price,
      wholesalePrice: initialValues?.wholesale_price,
      wholesaleQuantity: initialValues?.wholesale_quantity,
      secondaryUnitSalesPrice: initialValues?.secondary_unit_sales_price,
      lowStock: initialValues?.low_stock || 0,
      hsCode: initialValues?.hs_code?.toString() || "",
      description: initialValues?.description?.toString() || "",
    },
  });

  function setBackendErrors(errorObj) {
    for (let key of Object.keys(errorObj ?? {})) {
      const formKey = backendToFrontEndItemsMap[key];
      if (!formKey) continue;
      form.setError(
        formKey,
        {
          type: "custom",
          message: errorObj[key][0],
        },
        { shouldFocus: true },
      );
    }
  }

  function getModifiedValues() {
    const row = formValuesToRow(form.getValues());
    return {
      ...row,
      sales_price: row.sales_price || 0,
      purchase_price: row.purchase_price || 0,
      opening_stock: row.opening_stock || 0,
      low_stock: row.low_stock || 0,
    };
  }

  const checkItemMutation = useItemBulkCreate({
    onSuccess: (response) => {
      //since error is provided in success status extracting error
      if (response?.detail?.errors?.length > 0) {
        setBackendErrors(response?.detail?.errors?.[0]?.[rowId]);
      } else {
        //since we have to set it to the table
        updateRow(rowId, getModifiedValues());
        afterSubmit();
      }
    },
    onError: ({ response }) => {
      const errorObj = response?.data?.detail;
      setBackendErrors(errorObj);
      const message =
        errorObj?.non_field_errors?.[0] ?? errorObj?.field_errors?.[0];
      if (message) {
        toast({
          intent: "destructiveOutline",
          title: message || t("somethingWentWrong"),
        });
      }

      return;
    },
  });

  async function onSubmit() {
    checkItemMutation.mutate(
      toItemBulkPayload([
        {
          meta: { serial: null, batch: null },
          local_id: rowId,
          ...getModifiedValues(),
        },
      ]),
    );
  }

  const clearUnitErrors = () =>
    form.clearErrors([
      "primaryUnit",
      "secondaryUnit",
      "conversionRate",
      "secondaryUnitSalesPrice",
    ]);

  const clearWholesaleErrors = () =>
    form.clearErrors(["wholesalePrice", "wholesaleQuantity"]);

  const textField = (name, label, placeholder, maxLength) => (
    <FormField
      name={name}
      control={form.control}
      render={({ field: { onChange, ...rest } }) => (
        <FormItem>
          <FormLabel>{t(label)}</FormLabel>
          <FormControl>
            <Input
              intent="transparent"
              placeholder={placeholder}
              maxLength={maxLength}
              onChange={(e) => {
                onChange(e.target.value);
                form.clearErrors(name);
              }}
              {...rest}
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );

  const priceField = (name, label, placeholder, clearErrors) => (
    <FormField
      name={name}
      control={form.control}
      render={({ field: { onChange, ...rest } }) => (
        <FormItem>
          <FormLabel>{t(label)}</FormLabel>
          <FormControl>
            <InputWithCurrencyPrefix
              intent="transparent"
              placeholder={placeholder}
              onChange={(value) => {
                onChange(value);
                clearErrors ? clearErrors() : form.clearErrors(name);
              }}
              {...rest}
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );

  const quantityField = (
    name,
    label,
    placeholder,
    clearErrors,
    decimalPlace = inventorySettings.decimalPlaces,
  ) => (
    <FormField
      name={name}
      control={form.control}
      render={({ field: { onChange, ...rest } }) => (
        <FormItem>
          <FormLabel>{t(label)}</FormLabel>
          <FormControl>
            <PositiveDecimalInput
              decimalPlace={decimalPlace}
              intent="transparent"
              placeholder={placeholder}
              onChange={(value) => {
                onChange(value);
                clearErrors ? clearErrors() : form.clearErrors(name);
              }}
              {...rest}
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );

  const hsCodeField = (
    <FormField
      name="hsCode"
      control={form.control}
      render={({ field: { onChange, ...rest } }) => (
        <FormItem>
          <FormLabel>{t("hsCode")}</FormLabel>
          <FormControl>
            <HSCodeInput
              intent="transparent"
              placeholder="enterHSCode"
              onChange={(value) => {
                onChange(value);
                form.clearErrors("hsCode");
              }}
              {...rest}
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );

  const unitField = (name, label, placeholder) => (
    <FormField
      name={name}
      control={form.control}
      render={({ field: { onChange, value, ref } }) => (
        <FormItem>
          <FormLabel>{t(label)}</FormLabel>
          <ImportUnitCombobox
            ref={ref}
            value={value}
            placeholder={placeholder}
            onChange={(unit) => {
              onChange(unit);
              clearUnitErrors();
            }}
          />
          <FormMessage />
        </FormItem>
      )}
    />
  );

  return (
    <Form {...form}>
      <form
        autoComplete="off"
        onSubmit={form.handleSubmit(onSubmit)}
        className={className}
      >
        <DialogContentBorderedScrollableArea>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {textField("name", "itemName", "enterItemName")}
            {textField("itemCategory", "category", "enterCategoryName")}
            {priceField("salesPrice", "salesPrice", "enterSalesPrice")}
            {priceField("purchasePrice", "purchasePrice", "enterPurchasePrice")}
            {textField(
              "itemCode",
              "itemCode",
              "enterItemCode",
              ITEM_CODE_MAX_LENGTH,
            )}
            {quantityField("openingStock", "openingStock", "enterOpeningStock")}
            {unitField("primaryUnit", "primaryUnit", "selectPrimaryUnit")}
            {unitField("secondaryUnit", "secondaryUnit", "selectSecondaryUnit")}
            {quantityField(
              "conversionRate",
              "conversionRate",
              "enterConversionRate",
              clearUnitErrors,
              CONVERSION_RATE_DECIMAL_PLACES,
            )}
            {priceField("mrpPrice", "mrpPrice", "enterMrpPrice")}
            {priceField(
              "wholesalePrice",
              "wholesalePrice",
              "wholesalePricePlaceholder",
              clearWholesaleErrors,
            )}
            {quantityField(
              "wholesaleQuantity",
              "minWholesaleQuantity",
              "minWholesaleQtyPlaceholder",
              clearWholesaleErrors,
            )}
            {priceField(
              "secondaryUnitSalesPrice",
              "secondaryUnitSalePrice",
              "enterSecondaryUnitSalePrice",
              clearUnitErrors,
            )}
            {quantityField("lowStock", "lowStock", "enterLowStock")}
            {country.showHSCode && hsCodeField}
            {textField("description", "description", "enterDescription")}
          </div>
        </DialogContentBorderedScrollableArea>

        <DialogFooterBordered>
          <DialogClose className="mr-auto">
            <Button
              intent="secondaryAccentBordered"
              onClick={() => deleteRow(rowId)}
            >
              {t("delete")}
            </Button>
          </DialogClose>
          <DialogClose asChild>
            <Button intent="outline">{t("cancel")}</Button>
          </DialogClose>
          <ButtonWithLoader
            disabledAndLoading={checkItemMutation.isPending}
            type="submit"
          >
            {t("updateDetails")}
          </ButtonWithLoader>
        </DialogFooterBordered>
      </form>
    </Form>
  );
}

function useSchema(validationOptions) {
  const { t } = useTranslation();
  return z
    .object(
      Object.values(backendToFrontEndItemsMap).reduce((acc, key) => {
        acc[key] = z.any().optional();
        return acc;
      }, {}),
    )
    .superRefine((values, ctx) => {
      const rowErrors = validateItemRow(
        formValuesToRow(values),
        validationOptions,
      );
      Object.entries(rowErrors).forEach(([key, error]) => {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: translateItemImportError(t, error).formMessage,
          path: [backendToFrontEndItemsMap[key]],
        });
      });
    });
}

export { ImportItemDetailModal, ImportItemDetailForm };

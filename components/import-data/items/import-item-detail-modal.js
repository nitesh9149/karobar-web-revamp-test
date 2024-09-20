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
import {
  getInitialValues,
  transformErrors,
} from "../parties/import-party-detail-modal";
import { useItemBulkCreate } from "@/query-mutations/items";
import { useShallow } from "zustand/react/shallow";
import { useMemo } from "react";
import { useBusinessStore } from "@/stores/business";
import { InputWithCurrencyPrefix } from "@/components/input-with-currency-prefix";

function ImportItemDetailModal({ children, ...props }) {
  return (
    <DialogContentBordered
      className="max-w-2xl"
      title="Edit Item Details"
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
  opening_stock: "openingStock",
  low_stock: "lowStock",
  code: "itemCode",
};

function ImportItemDetailForm({
  afterSubmit,
  className,
  rowId,
  updateRow,
  deleteRow,
  itemData,
  errors = {},
}) {
  const { toast } = useToast();

  //for quantity related inputs, we access decimal places from inv settings
  const { inventorySettings } = useBusinessStore(
    useShallow((state) => ({
      inventorySettings: state.settings.inventorySettings,
    }))
  );

  const memoizedErrors = useMemo(() => {
    return transformErrors(errors, backendToFrontEndItemsMap);
  }, [errors]);

  // Get initial values from itemData
  const initialValues = getInitialValues(itemData);
  const form = useForm({
    errors: memoizedErrors,
    resolver: zodResolver(schema),
    defaultValues: {
      name: initialValues?.name?.toString() || "",
      salesPrice: initialValues?.sales_price || 0,
      purchasePrice: initialValues?.purchase_price || 0,
      itemCategory: initialValues?.category?.toString() || "",
      openingStock: initialValues?.opening_stock || 0,
      lowStock: initialValues?.low_stock || 0,
      description: initialValues?.description?.toString() || "",
      itemCode: initialValues?.code?.toString() || "",
    },
  });

  const checkItemMutation = useItemBulkCreate({
    onSuccess: (response) => {
      //since error is provided in success status extracting error
      if (response?.detail?.errors?.length > 0) {
        const errorObj = response?.detail?.errors?.[0]?.[rowId];
        for (let key of Object.keys(errorObj)) {
          form.setError(
            backendToFrontEndItemsMap[key],
            {
              type: "custom",
              message: errorObj[key][0],
            },
            { shouldFocus: true }
          );
        }
      } else {
        //since we have to set it to the table
        const modifiedValues = {
          name: form.getValues().name,
          category: form.getValues().itemCategory,
          sales_price: form.getValues().salesPrice || 0,
          purchase_price: form.getValues().purchasePrice || 0,
          low_stock: form.getValues().lowStock || 0,
          opening_stock: form.getValues().openingStock || 0,
          code: form.getValues().itemCode,
          description: form.getValues().description,
        };
        updateRow(rowId, modifiedValues);
        afterSubmit();
      }
    },
    onError: ({ response }) => {
      const errorObj = response?.data?.detail;
      const backendToFrontEndMap = {
        name: "name",
        category: "itemCategory",
        sales_price: "salesPrice",
        purchase_price: "purchasePrice",
        low_stock: "lowStock",
        opening_stock: "openingStock",
      };
      for (let key of Object.keys(errorObj)) {
        form.setError(
          backendToFrontEndMap[key],
          {
            type: "custom",
            message: errorObj[key][0],
          },
          { shouldFocus: true }
        );
      }
      const message =
        errorObj?.non_field_errors?.[0] ?? errorObj?.field_errors?.[0];
      if (message) {
        toast({
          intent: "destructiveOutline",
          title: message || "Something went wrong",
        });
      }
      return;
    },
  });
  async function onSubmit(values) {
    const {
      name,
      itemCategory,
      openingStock,
      lowStock,
      salesPrice,
      purchasePrice,
      itemCode,
    } = values;
    checkItemMutation.mutate([
      {
        meta: { serial: null, batch: null },
        local_id: rowId,
        name,
        opening_stock: openingStock,
        sales_price: salesPrice,
        purchase_price: purchasePrice,
        low_stock: lowStock,
        category: itemCategory,
        code: itemCode,
      },
    ]);
  }

  return (
    <Form {...form}>
      <form
        autoComplete="off"
        onSubmit={form.handleSubmit(onSubmit)}
        className={className}
      >
        <DialogContentBorderedScrollableArea>
          <div className="grid md:grid-cols-2 grid-cols-1 gap-6">
            <FormField
              name="name"
              control={form.control}
              render={({ field: { onChange, ...rest } }) => (
                <FormItem>
                  <FormLabel>Item Name</FormLabel>
                  <FormControl>
                    <Input
                      intent="transparent"
                      placeholder="Enter item name"
                      onChange={(e) => {
                        onChange(e.target.value);
                        form.clearErrors("name");
                      }}
                      {...rest}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              name="itemCategory"
              control={form.control}
              render={({ field: { onChange, ...rest } }) => (
                <FormItem>
                  <FormLabel>Item Category</FormLabel>
                  <FormControl>
                    <Input
                      intent="transparent"
                      placeholder="Enter item category name"
                      onChange={(e) => {
                        onChange(e.target.value);
                        form.clearErrors("itemCategory");
                      }}
                      {...rest}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              name="salesPrice"
              control={form.control}
              render={({ field: { onChange, ...rest } }) => (
                <FormItem>
                  <FormLabel>Sales Price</FormLabel>
                  <FormControl>
                    <InputWithCurrencyPrefix
                      intent="transparent"
                      placeholder="Enter sales price"
                      onChange={(value) => {
                        onChange(value);
                        form.clearErrors("salesPrice");
                      }}
                      {...rest}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              name="purchasePrice"
              control={form.control}
              render={({ field: { onChange, ...rest } }) => (
                <FormItem>
                  <FormLabel>Purchase Price</FormLabel>
                  <FormControl>
                    <InputWithCurrencyPrefix
                      intent="transparent"
                      placeholder="Enter purchase price"
                      onChange={(value) => {
                        onChange(value);
                        form.clearErrors("purchasePrice");
                      }}
                      {...rest}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              name="openingStock"
              control={form.control}
              render={({ field: { onChange, ...rest } }) => (
                <FormItem>
                  <FormLabel>Opening Stock</FormLabel>
                  <FormControl>
                    <PositiveDecimalInput
                      decimalPlace={inventorySettings.decimalPlaces}
                      intent="transparent"
                      placeholder="Enter opening stock"
                      onChange={(value) => {
                        onChange(value);
                        form.clearErrors("openingStock");
                      }}
                      {...rest}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              name="lowStock"
              control={form.control}
              render={({ field: { onChange, ...rest } }) => (
                <FormItem>
                  <FormLabel>Low Stock</FormLabel>
                  <FormControl>
                    <PositiveDecimalInput
                      decimalPlace={inventorySettings.decimalPlaces}
                      intent="transparent"
                      placeholder="Enter low stock"
                      onChange={(value) => {
                        onChange(value);
                        form.clearErrors("lowStock");
                      }}
                      {...rest}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              name="itemCode"
              control={form.control}
              render={({ field: { onChange, ...rest } }) => (
                <FormItem>
                  <FormLabel>Item Code</FormLabel>
                  <FormControl>
                    <Input
                      intent="transparent"
                      placeholder="Enter Item Code"
                      onChange={(e) => {
                        onChange(e.target.value);
                        form.clearErrors("itemCode");
                      }}
                      {...rest}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              name="description"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Input
                      intent="transparent"
                      placeholder="Enter description"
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
          <DialogClose className="mr-auto">
            <Button
              intent="secondaryAccentBordered"
              onClick={() => deleteRow(rowId)}
            >
              Delete
            </Button>
          </DialogClose>
          <DialogClose asChild>
            <Button intent="outline">Cancel</Button>
          </DialogClose>
          <ButtonWithLoader
            disabledAndLoading={checkItemMutation.isPending}
            type="submit"
          >
            Update Details
          </ButtonWithLoader>
        </DialogFooterBordered>
      </form>
    </Form>
  );
}

const schema = z.object({
  name: z
    .string()
    .min(1, {
      message: "Item name is required",
    })
    .max(100, { message: "Item Name cannot exceed 100 characters" }),
  itemCategory: z.string().min(1, { message: "Item Category is required" }),
  itemCode: z.coerce.string().optional(),
  salesPrice: z.coerce
    .number({
      invalid_type_error: "Sales price must be a valid number",
    })
    .min(0, { message: "Sales price cannot be negative" })
    .optional(),
  openingStock: z.coerce
    .number({
      invalid_type_error: "Opening stock must be a valid number",
    })
    .min(0, { message: "Opening stock cannot be negative" })
    .optional(),
  lowStock: z.coerce
    .number({
      invalid_type_error: "Low stock must be a valid number",
    })
    .min(0, { message: "Low stock cannot be negative" })
    .optional(),
  purchasePrice: z.coerce
    .number({
      invalid_type_error: "Purchase price must be a valid number",
    })
    .min(0, { message: "Purchase price cannot be negative" })
    .optional(),
  description: z.string().optional(),
});

export { ImportItemDetailModal, ImportItemDetailForm };

import { EditIcon } from "@/components/icons";
import { Button, ButtonWithLoader } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContentBordered,
  DialogContentBorderedScrollableArea,
  DialogFooterBordered,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { IconButton } from "@/components/ui/icon-button";
import { PositiveDecimalInput, Input, InputwithIcons } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { getInitialValues } from "../parties/import-party-detail-modal";
import { useItemBulkCreate } from "@/query-mutations/items";

function ImportItemDetailModal({ rowId, itemData, updateRow }) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <IconButton
          label="Edit Item"
          intent="neutralSoft"
          className="bg-transparent"
        >
          <EditIcon />
        </IconButton>
      </DialogTrigger>
      <DialogContentBordered className="max-w-2xl" title="Edit Item Details">
        <ImportItemDetailForm
          afterSubmit={() => setOpen(false)}
          rowId={rowId}
          updateRow={updateRow}
          itemData={itemData}
        />
      </DialogContentBordered>
    </Dialog>
  );
}

const columnNamesMap = {
  name: "Item Name",
  itemCategory: "Category",
  salesPrice: "Sales Price",
  purchasePrice: "Purchase Price",
  openingStock: "Opening Stock",
  lowStock: "Low Stock",
  itemCode: "Item Code",
  remarks: "Remarks",
};

function ImportItemDetailForm({
  afterSubmit,
  className,
  rowId,
  updateRow,
  itemData,
}) {
  const { toast } = useToast();
  // Get initial values from itemData
  const initialValues = getInitialValues(itemData);
  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      name: initialValues?.[columnNamesMap.name] || "",
      salesPrice: initialValues?.[columnNamesMap.salesPrice] || 0,
      purchasePrice: initialValues?.[columnNamesMap.purchasePrice] || 0,
      itemCategory: initialValues?.[columnNamesMap.itemCategory] || "",
      openingStock: initialValues?.[columnNamesMap.openingStock] || 0,
      lowStock: initialValues?.[columnNamesMap.lowStock] || 0,
      remarks: initialValues?.[columnNamesMap.remarks] || "",
      itemCode: initialValues?.[columnNamesMap.itemCode] || "",
    },
  });

  const checkItemMutation = useItemBulkCreate({
    onSuccess: (response) => {
      //since error is provided in success status extracting error
      if (response?.detail?.errors?.length > 0) {
        const errorObj = response?.detail?.errors?.[0]?.[rowId];
        const backendToFrontEndMap = {
          name: "name",
          category: "itemCategory",
        };
        for (let key of Object.keys(errorObj)) {
          form.setError(backendToFrontEndMap[key], {
            type: "custom",
            message: errorObj[key][0],
          });
        }
      } else {
        //since we have to set it to the table
        const modifiedValues = {
          "Item Name": form.getValues().name,
          Category: form.getValues().itemCategory,
          "Sales Price": form.getValues().salesPrice,
          "Purchase Price": form.getValues().purchasePrice,
          "Low Stock": form.getValues().lowStock,
          "Opening Stock": form.getValues().openingStock,
          "Item Code": form.getValues().itemCode,
          Remarks: form.getValues().remarks,
        };
        updateRow(rowId, modifiedValues);
        afterSubmit();
      }
    },
    onError: ({ response }) => {
      const errorObj = response?.data?.detail;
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
    const { name, itemCategory } = values;
    checkItemMutation.mutate([
      {
        meta: { serial: null, batch: null },
        local_id: rowId,
        name,
        category: itemCategory,
      },
    ]);
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className={className}>
        <DialogContentBorderedScrollableArea>
          <div className="grid md:grid-cols-2 grid-cols-1 gap-6">
            <FormField
              name="name"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Item Name</FormLabel>
                  <FormControl>
                    <Input
                      intent="transparent"
                      placeholder="Enter item name"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              name="itemCategory"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Item Category</FormLabel>
                  <FormControl>
                    <Input
                      intent="transparent"
                      placeholder="Enter item category name"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              name="salesPrice"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Sales Price</FormLabel>
                  <FormControl>
                    <PositiveDecimalInput
                      startIcon="Rs."
                      intent="transparent"
                      placeholder="Enter sales price"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              name="purchasePrice"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Purchase Price</FormLabel>
                  <FormControl>
                    <PositiveDecimalInput
                      startIcon="Rs."
                      intent="transparent"
                      placeholder="Enter purchase price"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              name="openingStock"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Opening Stock</FormLabel>
                  <FormControl>
                    <PositiveDecimalInput
                      intent="transparent"
                      placeholder="Enter opening stock"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              name="lowStock"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Low Stock</FormLabel>
                  <FormControl>
                    <PositiveDecimalInput
                      intent="transparent"
                      placeholder="Enter low stock"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              name="itemCode"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Item Code</FormLabel>
                  <FormControl>
                    <Input
                      intent="transparent"
                      placeholder="Enter Item Code"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              name="remarks"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Remarks</FormLabel>
                  <FormControl>
                    <Input
                      intent="transparent"
                      placeholder="Enter remarks"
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
  name: z.string().min(1, {
    message: "Please enter item name",
  }),
  itemCategory: z.string().min(1, { message: "Item Category is required" }),
  itemCode: z.coerce.string().optional(),
  salesPrice: z.coerce
    .number({
      invalid_type_error: "Sales price must be a valid number",
    })
    .min(0, { message: "Price cannot be negative" })
    .optional(),
  openingStock: z.coerce
    .number({
      invalid_type_error: "opening stock must be a valid number",
    })
    .min(0, { message: "Stock cannot be negative" })
    .optional(),
  lowStock: z.coerce
    .number({
      invalid_type_error: "low stock must be a valid number",
    })
    .min(0, { message: "Stock cannot be negative" })
    .optional(),
  purchasePrice: z.coerce
    .number({
      invalid_type_error: "Purchase price must be a valid number",
    })
    .min(0, { message: "Price cannot be negative" })
    .optional(),
  remarks: z.string().optional(),
});

export { ImportItemDetailModal };

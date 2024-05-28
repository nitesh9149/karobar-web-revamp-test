import { EditIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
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
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { getInitialValues } from "../parties/import-party-detail-modal";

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
  openingStock: "Opening Stock Qty",
  lowStock: "Low Stock Qty",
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
      openingStock: initialValues?.[columnNamesMap.openingStock] || "",
      lowStock: initialValues?.[columnNamesMap.lowStock] || "",
      remarks: initialValues?.[columnNamesMap.remarks] || "",
      itemCode: initialValues?.[columnNamesMap.itemCode] || "",
    },
  });

  async function onSubmit(values) {
    const {
      name,
      itemCategory,
      salesPrice,
      purchasePrice,
      lowStock,
      openingStock,
      itemCode,
      remarks,
    } = values;
    const modifiedValues = {
      "Item Name": name,
      Category: itemCategory,
      "Sales Price": salesPrice,
      "Purchase Price": purchasePrice,
      "Low Stock Qty": lowStock,
      "Opening Stock Qty": openingStock,
      "Item Code": itemCode,
      Remarks: remarks,
    };
    updateRow(rowId, modifiedValues);
    afterSubmit();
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
                    <Input placeholder="Enter item name" {...field} />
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
                    <Input placeholder="Enter item category name" {...field} />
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
                    <Input placeholder="Enter sales price" {...field} />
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
                    <Input placeholder="Enter purchase price" {...field} />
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
                    <Input placeholder="Enter opening stock" {...field} />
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
                    <Input placeholder="Enter low stock" {...field} />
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
                    <Input placeholder="Enter Item Code" {...field} />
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
                    <Input placeholder="Enter remarks" {...field} />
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
          <Button disabled={form.formState.isSubmitting} type="submit">
            Update Details
          </Button>
        </DialogFooterBordered>
      </form>
    </Form>
  );
}

const schema = z.object({
  name: z.string().min(1, {
    message: "Please enter item name",
  }),
  itemCategory: z.string().min(1, {
    message: "Please enter item category",
  }),
  itemCode: z.coerce
    .number({
      invalid_type_error: "Item Code must be a valid number",
    })
    .optional(),
  salesPrice: z.coerce
    .number({
      invalid_type_error: "Sales price must be a valid number",
    })
    .optional(),
  openingStock: z.coerce
    .number({
      invalid_type_error: "opening stock must be a valid number",
    })
    .optional(),
  lowStock: z.coerce
    .number({
      invalid_type_error: "low stock must be a valid number",
    })
    .optional(),
  purchasePrice: z.coerce
    .number({
      invalid_type_error: "Purchase price must be a valid number",
    })
    .optional(),
  remarks: z.string().optional(),
});

export { ImportItemDetailModal };

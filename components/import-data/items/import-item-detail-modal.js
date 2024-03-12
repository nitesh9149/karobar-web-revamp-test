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
import { sleep } from "@/lib/utils";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

function ImportItemDetailModal() {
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
        <ImportItemDetailForm afterSubmit={() => setOpen(false)} />
      </DialogContentBordered>
    </Dialog>
  );
}

function ImportItemDetailForm({ afterSubmit, className }) {
  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      itemName: "",
      purchasePrice: "",
      itemCategory: "",
      openingStock: "",
      lowStock: "",
      remarks: "",
      itemCode: "",
    },
  });

  async function onSubmit(values) {
    await sleep(1000);
    afterSubmit();
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className={className}>
        <DialogContentBorderedScrollableArea>
          <div className="grid md:grid-cols-2 grid-cols-1 gap-6">
            <FormField
              name="itemName"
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
  itemName: z.string().min(1, {
    message: "Please enter item name",
  }),
  itemCategory: z.string().min(1, {
    message: "Please enter item category",
  }),
  itemCode: z.coerce
    .number({
      invalid_type_error: "Item Code must be a valid number",
    })
    .min(1, {
      message: "Please enter item code",
    }),
  salesPrice: z.coerce
    .number({
      invalid_type_error: "Sales price must be a valid number",
    })
    .min(1, {
      message: "Please enter sales price",
    }),
  openingStock: z.coerce
    .number({
      invalid_type_error: "opening stock must be a valid number",
    })
    .min(1, {
      message: "Please enter opening stock",
    }),
  lowStock: z.coerce
    .number({
      invalid_type_error: "low stock must be a valid number",
    })
    .min(1, {
      message: "Please enter low stock",
    }),
  purchasePrice: z.coerce
    .number({
      invalid_type_error: "Purchase price must be a valid number",
    })
    .min(1, {
      message: "Please enter purchase price",
    }),
  remarks: z.string().optional(),
});

export { ImportItemDetailModal };

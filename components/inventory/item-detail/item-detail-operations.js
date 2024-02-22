"use client";
import { z } from "zod";
import {
  AddStockIcon,
  CalendarIcon,
  ChevronDown,
  EditIcon,
  ReduceStockIcon,
  ShareIcon,
  TrashIcon,
  VerticalDotIcon,
} from "@/components/icons";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContentBordered,
  DialogContentBorderedScrollableArea,
  DialogFooterBordered,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuIcon,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { IconButton } from "@/components/ui/icon-button";
import { Input, InputWithSelect, InputwithIcons } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectTrigger,
  SelectValue,
  SelectItem,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/text-area";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";
import { BodySm } from "@/components/ui/typography";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Slot, Slottable } from "@radix-ui/react-slot";

export function AdjustStockDropdown() {
  const [openAddStock, setOpenAddStock] = useState(false);
  const [openReduceStock, setOpenReduceStock] = useState(false);

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button iconEnd={ChevronDown} intent="outline" size="2">
            Adjust Stock
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onSelect={() => setOpenAddStock(true)}>
            <DropdownMenuIcon>
              <AddStockIcon />
            </DropdownMenuIcon>
            Add Stock
          </DropdownMenuItem>

          <DropdownMenuItem
            intent="secondary"
            onSelect={() => setOpenReduceStock(true)}
          >
            <DropdownMenuIcon>
              <ReduceStockIcon />
            </DropdownMenuIcon>
            Reduce Stock
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={openAddStock} onOpenChange={setOpenAddStock}>
        <StockDialogContent title="Add Stock">
          <StockForm type="add" />
        </StockDialogContent>
      </Dialog>

      <Dialog open={openReduceStock} onOpenChange={setOpenReduceStock}>
        <StockDialogContent title="Reduce Stock">
          <StockForm type="reduce" />
        </StockDialogContent>
      </Dialog>
    </>
  );
}

function StockDialogContent({ title, children }) {
  return (
    <DialogContentBordered className="max-w-xl" title={title}>
      {children}
    </DialogContentBordered>
  );
}

export function AdditionalOption() {
  const [openEditModal, setOpenEditModal] = useState(false);
  const [openDeleteModal, setOpenDeleteModal] = useState(false);
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <IconButton intent="neutralOutline">
            <VerticalDotIcon />
          </IconButton>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onSelect={() => setOpenEditModal(true)}>
            <DropdownMenuIcon>
              <EditIcon />
            </DropdownMenuIcon>
            Edit Item
          </DropdownMenuItem>
          <DropdownMenuItem>
            <DropdownMenuIcon>
              <ShareIcon />
            </DropdownMenuIcon>
            Share Item
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            intent="error"
            onSelect={() => setOpenDeleteModal(true)}
          >
            <DropdownMenuIcon>
              <TrashIcon />
            </DropdownMenuIcon>
            Delete Item
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <AlertDialog open={openEditModal} onOpenChange={setOpenEditModal}>
        <AlertDialogContent className="max-w-[432px]">
          <AlertDialogHeader>
            <AlertDialogTitle>Stock Availability Alert</AlertDialogTitle>
            <AlertDialogDescription>
              This item cannot be deleted as there is still stock available.
              Please sell or reduce the stock to zero before attempting to
              delete the item.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>
              <Button size="2" intent="outline">
                Okay, Got It
              </Button>
            </AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={openDeleteModal} onOpenChange={setOpenDeleteModal}>
        <AlertDialogContent className="max-w-[432px]">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Item?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this item? There is no stock
              available for this item.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>
              <Button size="2" intent="outline">
                No, Keep
              </Button>
            </AlertDialogCancel>
            <Button size="2" intent="secondary">
              Yes, Delete
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

const stockSchema = z.object({
  quantityToAdd: z.coerce
    .number()
    .min(1, { message: "Please enter quantity to add" }),
  purchasePrice: z.coerce
    .number()
    .min(1, { message: "Please enter quantity to add" }),
  adjustedDate: z.coerce.date(),
  description: z.string().min(1, {
    message: "Please enter description",
  }),
});

function StockForm({ type, ...props }) {
  const form = useForm({
    resolver: zodResolver(stockSchema),
    defaultValues: {
      quantityToAdd: "0",
      purchasePrice: "",
      adjustedDate: new Date(),
      description: "",
    },
  });

  function onSubmit(values) {
    alert(JSON.stringify(values));
  }

  return (
    <Form {...form}>
      <form {...props} onSubmit={form.handleSubmit(onSubmit)}>
        <DialogContentBorderedScrollableArea>
          <div className="flex flex-col gap-y-6">
            <div className="space-y-2">
              <FormField
                control={form.control}
                name="quantityToAdd"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="capitalize">
                      Quantity to {type}
                    </FormLabel>

                    <FormControl>
                      <InputWithSelect className="pr-[94px]" {...field}>
                        <Select defaultValue={quantityTypes[0].value}>
                          <SelectTrigger>
                            <SelectValue placeholder="Box" />
                          </SelectTrigger>
                          <SelectContent
                            align="end"
                            className=" min-w-[8rem] data-[side=bottom]:translate-y-2"
                          >
                            {quantityTypes.map(({ label, value }) => (
                              <SelectItem key={value} value={value}>
                                {label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </InputWithSelect>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <p className="space-x-1">
                <BodySm as="span">Current Stock:</BodySm>
                <BodySm as="span" className="text-default font-medium">
                  10 Box
                </BodySm>
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="purchasePrice"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Purchase Price</FormLabel>
                    <FormControl>
                      <InputwithIcons type="number" startIcon="Rs" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                name="adjustedDate"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Adjusted Date</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <InputwithIcons
                            value={format(field.value, "PPP")}
                            endIcon={<CalendarIcon />}
                          />
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0">
                        <Calendar
                          mode="single"
                          selected={field.value}
                          onSelect={field.onChange}
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              name="description"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Write Description here..."
                      className="max-h-56"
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
          <Button
            type="submit"
            className="capitalize"
            intent={type === "reduce" ? "secondary" : "primary"}
          >
            {type} Stock
          </Button>
        </DialogFooterBordered>
      </form>
    </Form>
  );
}

const quantityTypes = [
  {
    label: "Box",
    value: "box",
  },
  {
    label: "Pcs",
    value: "pcs",
  },
];

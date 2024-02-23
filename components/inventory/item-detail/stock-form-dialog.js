import { CalendarIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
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
import { InputWithSelect, InputwithIcons } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/text-area";
import { BodySm } from "@/components/ui/typography";
import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import { useForm } from "react-hook-form";
import { z } from "zod";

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

function StockDialogContent({ title, children }) {
  return (
    <DialogContentBordered className="max-w-[34rem]" title={title}>
      {children}
    </DialogContentBordered>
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

function createBatchStockSchema(type) {
  return z.object({
    quantity: z.coerce
      .number({ invalid_type_error: "Quantity must be a valid number" })
      .min(1, { message: "Quantity is required" }),
    ...(type === "add"
      ? {
          purchasePrice: z.coerce
            .number({
              invalid_type_error: "Purchase Price must be a valid number",
            })
            .min(1, { message: "Purchase Price is required" }),
        }
      : {
          salesPrice: z.coerce
            .number({
              invalid_type_error: "Sales Price must be a valid number",
            })
            .min(1, { message: "Sales Price is required" }),
        }),
    description: z.string().min(1, { message: "Description is required" }),
  });
}

function BatchStockForm({ type, ...props }) {
  const form = useForm({
    resolver: zodResolver(createBatchStockSchema(type)),
    defaultValues: {
      quantity: "0",
      purchasePrice: "0",
      salesPrice: "0",
      description: "",
    },
  });

  function onSubmit(values) {
    console.log({ values });
  }

  console.log(form.formState.errors);

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} {...props}>
        <DialogContentBorderedScrollableArea>
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                name="quantity"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Quantity</FormLabel>
                    <FormControl>
                      <InputwithIcons endIcon="Box" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {type === "add" ? (
                <FormField
                  name="purchasePrice"
                  control={form.control}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Purchase Price</FormLabel>
                      <FormControl>
                        <InputwithIcons endIcon="Box" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              ) : (
                <FormField
                  name="salesPrice"
                  control={form.control}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Sales Price</FormLabel>
                      <FormControl>
                        <InputwithIcons endIcon="Box" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}
            </div>

            <FormField
              name="description"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Write Description here...."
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
            intent={type === "add" ? "primary" : "secondary"}
          >
            {type} Stock
          </Button>
        </DialogFooterBordered>
      </form>
    </Form>
  );
}

export { StockDialogContent, StockForm, BatchStockForm };

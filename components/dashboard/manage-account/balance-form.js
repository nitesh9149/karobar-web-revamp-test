"use client";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  DatePicker,
  Input,
  InputwithIcons,
  SelectInput,
} from "@/components/ui/input";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  ButtonRadioGroup,
  ButtonRadioItem,
} from "@/components/ui/button-radio-group";
import {
  DialogClose,
  DialogContentBordered,
  DialogContentBorderedScrollableArea,
  DialogFooterBordered,
} from "@/components/ui/dialog";
import { MinusIcon, PlusIcon } from "@/components/icons";

const BalanceDialogContent = ({ title, children }) => {
  return (
    <DialogContentBordered className="max-w-[500px]" title={title}>
      {children}
    </DialogContentBordered>
  );
};

const BalanceForm = ({ ...props }) => {
  const form = useForm({
    resolver: zodResolver(BalanceSchema),
    defaultValues: {
      type: adjustTypes[0].value,
      transferFrom: "",
      transferTo: "",
      totalAmount: "",
      date: new Date(),
      remarks: "",
    },
  });

  function onSubmit(values) {
    console.log("val", values);
  }

  return (
    <>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} {...props}>
          <DialogContentBorderedScrollableArea>
            <div className="space-y-6">
              <FormField
                control={form.control}
                name="type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel id="typeDesc">Select Type</FormLabel>
                    <ButtonRadioGroup
                      value={field.value}
                      aria-labelledby="typeDesc"
                      onValueChange={field.onChange}
                    >
                      {adjustTypes.map(({ label, value, icon }) => (
                        <ButtonRadioItem
                          intent={
                            field.value === value
                              ? "primaryAccentBordered"
                              : "neutralAccent"
                          }
                          startIcon={icon}
                          size="2"
                          key={value}
                          value={value}
                        >
                          {label}
                        </ButtonRadioItem>
                      ))}
                    </ButtonRadioGroup>
                  </FormItem>
                )}
              />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="transferFrom"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Transfer From</FormLabel>
                      <FormControl>
                        <SelectInput
                          placeholder="Select Account"
                          options={accountTypes}
                          value={field.value}
                          onChange={(value) => field.onChange(value)}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="transferTo"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Transfer To</FormLabel>
                      <FormControl>
                        <SelectInput
                          placeholder="Select Account"
                          options={accountTypes}
                          value={field.value}
                          onChange={(value) => field.onChange(value)}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="totalAmount"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Total Amount</FormLabel>
                      <FormControl>
                        <InputwithIcons
                          type="number"
                          startIcon="Rs."
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="date"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Date</FormLabel>
                      <FormControl>
                        <DatePicker
                          date={field.value}
                          setDate={field.onChange}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="remarks"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Remarks</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter remarks here..." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </DialogContentBorderedScrollableArea>
          <DialogFooterBordered>
            <DialogClose>
              <Button intent="outline">Cancel</Button>
            </DialogClose>
            <Button intent="primary" type="submit">
              Add Money
            </Button>
          </DialogFooterBordered>
        </form>
      </Form>
    </>
  );
};

const BalanceSchema = z.object({
  type: z.string().optional(),
  transferFrom: z.string().optional(),
  transferTo: z.string().min(1, { message: "Wallet Name is required" }),
  totalAmount: z.coerce.number().optional(),
  date: z.coerce.number().optional(),
  remarks: z.string().optional(),
});

const accountTypes = [
  { label: "Wallet", value: "wallet" },
  { label: "Bank", value: "bank" },
];

const bankTypes = [
  { label: "NIC Asia", value: "nic" },
  { label: "Sunrise Bank", value: "sunrise" },
];

const adjustTypes = [
  { label: "Add Money", value: "add", icon: PlusIcon },
  { label: "Reduce Money", value: "reduce", icon: MinusIcon },
];

export { BalanceDialogContent, BalanceForm };

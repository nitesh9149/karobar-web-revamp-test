"use client";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input, InputwithIcons, SelectInput } from "@/components/ui/input";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  DialogClose,
  DialogContentBordered,
  DialogContentBorderedScrollableArea,
  DialogFooterBordered,
} from "./ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import Image from "next/image";
import { findLabelByValue } from "@/lib/utils";

const AddAccountDialogContent = ({ title, children }) => {
  return (
    <DialogContentBordered className="max-w-[500px]" title={title}>
      {children}
    </DialogContentBordered>
  );
};

const AddAccountForm = ({ ...props }) => {
  const form = useForm({
    resolver: zodResolver(addAccountSchema),
    defaultValues: {
      accountType: accountTypes[0].value,
      walletName: "",
      walletId: "",
      currentWalletBalance: "",
      bankName: "",
      accountHolderName: "",
      accountNumber: "",
      currentBankBalance: "",
    },
  });

  function onSubmit(values) {
    console.log("val", values);
  }

  const watchAccountType = form.watch("accountType");

  return (
    <>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} {...props}>
          <DialogContentBorderedScrollableArea>
            <div className="space-y-6">
              <FormField
                control={form.control}
                name="accountType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Account Type</FormLabel>
                    <FormControl>
                      <SelectInput
                        placeholder="Select Account Type"
                        options={accountTypes}
                        value={field.value}
                        onChange={(value) => field.onChange(value)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              {watchAccountType === "wallet" ? (
                <>
                  <FormField
                    control={form.control}
                    name="walletName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Wallet Name</FormLabel>
                        <FormControl>
                          <Input placeholder="eg. Khalti" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="walletId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Wallet ID</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            placeholder="Enter Wallet ID"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="currentWalletBalance"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Current Wallet Balance</FormLabel>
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
                </>
              ) : (
                <>
                  <FormField
                    control={form.control}
                    name="bankName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Bank Name</FormLabel>
                        <Select
                          value={field.value}
                          onValueChange={field.onChange}
                        >
                          <FormControl>
                            <SelectTrigger intent="form" size="2">
                              <SelectValue placeholder="eg. NIC asia">
                                {findLabelByValue(bankTypes, field.value)}
                              </SelectValue>
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent className="p-0">
                            {bankTypes.map(({ label, value, logoSrc }) => (
                              <SelectItem key={value} value={value}>
                                <div className="flex items-center gap-2">
                                  <figure className="size-6 relative overflow-hidden">
                                    <Image
                                      src={logoSrc}
                                      alt={`logo of ${label}`}
                                      fill
                                    />
                                  </figure>
                                  {label}
                                </div>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="walletId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Account Holder Name</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Enter account holder name"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="accountNumber"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Account Number</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            placeholder="Enter account number"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="currentBankBalance"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Current Account Balance</FormLabel>
                        <FormControl>
                          <InputwithIcons
                            type="number"
                            startIcon="Rs. "
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </>
              )}
            </div>
          </DialogContentBorderedScrollableArea>
          <DialogFooterBordered>
            <DialogClose>
              <Button intent="outline">Cancel</Button>
            </DialogClose>
            <Button intent="primary" type="submit">
              Add Account
            </Button>
          </DialogFooterBordered>
        </form>
      </Form>
    </>
  );
};

const addAccountSchema = z.object({
  accountType: z.string().optional(),
  walletName: z.string().min(1, { message: "Wallet Name is required" }),
  walletId: z.coerce.number().optional(),
  currentWalletBalance: z.coerce.number().optional(),
  bankName: z.string().optional(),
  accountHolderName: z.string().min(1, { message: "Wallet Name is required" }),
  accountNumber: z.coerce.number().optional(),
  currentBankBalance: z.coerce.number().optional(),
});

const accountTypes = [
  { label: "Wallet", value: "wallet" },
  { label: "Bank Account", value: "bank" },
];

const bankTypes = [
  { label: "NIC Asia", value: "nic", logoSrc: "/img/bank-logos/nic-asia.png" },
  {
    label: "Sunrise Bank",
    value: "sunrise",
    logoSrc: "/img/bank-logos/nic-asia.png",
  },
];

export { AddAccountDialogContent, AddAccountForm };

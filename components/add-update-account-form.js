import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input, InputwithIcons } from "@/components/ui/input";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { Button, ButtonWithLoader } from "@/components/ui/button";
import {
  DialogClose,
  DialogContentBordered,
  DialogContentBorderedScrollableArea,
  DialogFooterBordered,
} from "./ui/dialog";
import {
  Select,
  SelectContent,
  SelectItemWithItemText,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useBusiness } from "@/context/business";
import { authAxios } from "@/lib/axios";
import { useAuth } from "@/context/auth";
import { Slot } from "@radix-ui/react-slot";
import { useRouter } from "next/router";
import { useState } from "react";

function updatePaymentAccount(accountId) {
  return async (payload) => {
    const response = await authAxios.patch(
      `/business-accounts/${accountId}/`,
      payload
    );
    return response.data;
  };
}

async function createPaymentAccount(payload) {
  const response = await authAxios.post("/business-accounts/", payload);
  return response.data;
}

function useAddOrUpdatePaymentAccount({ editMode, onSuccess, onError }) {
  const accountId = useRouter().query.id;
  const business = useBusiness();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: editMode
      ? updatePaymentAccount(accountId)
      : createPaymentAccount,
    onError(error) {
      onError?.(error);
    },

    onSuccess(data) {
      queryClient.invalidateQueries({
        queryKey: ["payment-account", "list", business.business.idx],
      });
      editMode &&
        queryClient.invalidateQueries({
          queryKey: ["payment-account", "detail", accountId],
        });

      onSuccess?.(data);
    },
  });
}

const AddUpdateAccountDialogContent = ({ mode = "add", children }) => {
  const editMode = mode === "edit";
  return (
    <DialogContentBordered
      className="max-w-[500px]"
      title={editMode ? "Edit Account" : "Add New Account"}
    >
      <Slot afterSuccess={() => setOpen(false)} editMode={editMode}>
        {children}
      </Slot>
    </DialogContentBordered>
  );
};

const AccountTypeEnum = z.enum(["wallet", "bank"]);

const AddUpdateAccountForm = ({
  editMode,
  type,
  detail,
  afterSuccess,
  ...props
}) => {
  const { user } = useAuth();
  const { mutate, isPending } = useAddOrUpdatePaymentAccount({
    editMode,
    onSuccess() {
      afterSuccess();
    },
  });

  const form = useForm({
    resolver: zodResolver(addAccountSchema),
    defaultValues: {
      accountType:
        detail?.account_type === AccountTypeEnum.Enum.bank
          ? AccountTypeEnum.Enum.bank
          : AccountTypeEnum.Enum.wallet,
      walletName: detail?.account_name ?? "",
      walletId: detail?.account_id ?? "",
      walletBalance: detail?.opening_balance ?? 0,
      bankName: detail?.account_name ?? "",
      accountHolderName: detail?.account_holder ?? "",
      accountNumber: detail?.account_id ?? "",
      bankBalance: detail?.opening_balance ?? 0,
    },
  });

  function onSubmit(values) {
    let payload = {};
    const { accountType } = values;

    if (accountType === AccountTypeEnum.Enum.wallet) {
      payload = {
        account_type: AccountTypeEnum.Enum.wallet,
        account_name: values.walletName,
        account_id: values.walletId,
        opening_balance: values.walletBalance,
        account_holder: user.fullName,
      };
    } else {
      payload = {
        account_type: AccountTypeEnum.Enum.bank,
        account_name: values.bankName,
        account_id: values.accountNumber,
        account_holder: values.accountHolderName,
        opening_balance: values.bankBalance,
      };
    }
    mutate(payload);
  }

  const accountType = form.watch("accountType");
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
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger size="2" intent="transparent">
                          <SelectValue placeholder="Select Account Type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent sameAsTriggerWidth>
                        {accountTypes.map(({ label, value }) => (
                          <SelectItemWithItemText key={value} value={value}>
                            {label}
                          </SelectItemWithItemText>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              {accountType === "wallet" ? (
                <>
                  <FormField
                    control={form.control}
                    name="walletName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Wallet Name</FormLabel>
                        <FormControl>
                          <Input
                            intent="transparent"
                            placeholder="eg. Khalti"
                            {...field}
                          />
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
                            intent="transparent"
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
                    name="walletBalance"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Current Wallet Balance</FormLabel>
                        <FormControl>
                          <InputwithIcons
                            type="number"
                            intent="transparent"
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
                        <Input
                          intent="transparent"
                          placeholder="eg. NIC asia"
                          {...field}
                        />
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="accountHolderName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Account Holder Name</FormLabel>
                        <FormControl>
                          <Input
                            intent="transparent"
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
                            intent="transparent"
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
                    name="bankBalance"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Current Account Balance</FormLabel>
                        <FormControl>
                          <InputwithIcons
                            type="number"
                            intent="transparent"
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
            <DialogClose asChild>
              <Button intent="outline">Cancel</Button>
            </DialogClose>
            <ButtonWithLoader
              type="submit"
              intent="primary"
              disabledAndLoading={isPending}
            >
              {editMode ? "Update" : "Add"} Account
            </ButtonWithLoader>
          </DialogFooterBordered>
        </form>
      </Form>
    </>
  );
};

const addAccountSchema = z.discriminatedUnion("accountType", [
  z.object({
    accountType: AccountTypeEnum.extract(["wallet"]),
    walletName: z.string().min(1, { message: "Wallet Name is required" }),
    walletId: z.string().min(1, { message: "Wallet Id is required" }),
    walletBalance: z.coerce.number().optional(),
    accountHolderName: z.string().optional(),
  }),
  z.object({
    accountType: AccountTypeEnum.extract(["bank"]),
    bankName: z.string().optional(),
    accountHolderName: z
      .string()
      .min(1, { message: "Account holder Name is required" }),
    accountNumber: z.coerce.number().optional(),
    bankBalance: z.coerce.number().optional(),
  }),
]);

const accountTypes = [
  { label: "Wallet", value: AccountTypeEnum.Enum.wallet },
  { label: "Bank Account", value: AccountTypeEnum.Enum.bank },
];

export { AddUpdateAccountDialogContent, AddUpdateAccountForm };

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input, PositiveDecimalInput } from "@/components/ui/input";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { Button, ButtonWithLoader } from "@/components/ui/button";
import {
  DialogClose,
  DialogContentBordered,
  DialogContentBorderedScrollableArea,
  DialogFooterBordered,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItemWithItemText,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slot } from "@radix-ui/react-slot";
import { useToast } from "@/hooks/use-toast";
import { useAddOrUpdatePaymentAccount } from "@/features/payment-accounts/queries-mutations";
import { useUserStore } from "@/stores/user";
import { useEffect } from "react";
import mixpanel from "@/lib/mixpanel";

const AccountType = z.enum(["cash", "wallet", "bank"]);

const AddUpdateAccountDialogContent = ({ editMode = false, children }) => {
  return (
    <DialogContentBordered
      className="max-w-[500px]"
      title={editMode ? "Edit Account" : "Add New Account"}
    >
      <Slot editMode={editMode}>{children}</Slot>
    </DialogContentBordered>
  );
};

const AddUpdateAccountForm = ({
  editMode = false,
  type,
  detail,
  afterSuccess,
  ...props
}) => {
  const { toast } = useToast();
  const user = useUserStore((state) => state.user);

  const { mutate, isPending } = useAddOrUpdatePaymentAccount({
    editMode,
    onSuccess() {
      form.reset();
      toast({
        title: `Account ${editMode ? "updated" : "added"} successfully`,
      });
      afterSuccess();
    },
    onError: (error) => {
      const errorObj = error?.response?.data?.detail;
      const backEndFrontendMap = {
        account_name: "accountName",
        account_id: "accountId",
        account_holder: "accountHolder",
        opening_balance: "opening_balance",
      };

      for (let key of Object.keys(errorObj)) {
        form.setError(backEndFrontendMap[key], {
          type: "server-error",
          message: errorObj[key][0],
        });
      }

      const nonFieldErrors = errorObj?.non_field_errors?.[0];
      if (nonFieldErrors) {
        toast({
          intent: "destructiveOutline",
          title: nonFieldErrors ?? "Something Went Wrong",
        });
      }
    },
  });

  const form = useForm({
    resolver: zodResolver(addOrUpdateAccountSchema),
    defaultValues: {
      accountType:
        detail?.account_type === AccountType.Enum.wallet
          ? AccountType.Enum.wallet
          : AccountType.Enum.bank,
      accountName: detail?.account_name ?? "",
      accountId: detail?.account_id ?? "",
      balance: detail?.opening_balance
        ? Math.abs(Number(detail?.opening_balance))
        : "",
      accountHolder: detail?.account_holder ?? "",
    },
  });

  function onSubmit(values) {
    const { accountType, accountName, accountId, balance, accountHolder } =
      values;

    mutate({
      account_type: accountType,
      account_name: accountName,
      account_id: accountId,
      account_holder: accountHolder || user.fullName,
      ...(editMode
        ? {}
        : {
            opening_balance: balance,
          }),
    });
  }

  useEffect(() => {
    if (!editMode) {
      mixpanel.trackPaymentAccountAddDialog();
    }
  }, [editMode]);

  const accountType = form.watch("accountType");
  const isAccountTypeWallet = accountType === AccountType.Enum.wallet;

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
                    <Select
                      value={field.value}
                      onValueChange={(value) => {
                        form.clearErrors();
                        form.setValue("accountId", "");
                        form.setValue("accountName", "");
                        form.setValue("balance", "");
                        form.setValue("accountHolder", "");
                        field.onChange(value);
                      }}
                    >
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

              <FormField
                control={form.control}
                name="accountName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      {isAccountTypeWallet ? "Wallet Name" : "Bank Name"}
                    </FormLabel>
                    <FormControl>
                      <Input
                        maxLength="300"
                        intent="transparent"
                        placeholder={
                          isAccountTypeWallet ? "eg. eSewa" : "eg. NIC asia"
                        }
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {!isAccountTypeWallet && (
                <FormField
                  control={form.control}
                  name="accountHolder"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Account Holder Name</FormLabel>
                      <FormControl>
                        <Input
                          intent="transparent"
                          maxLength="300"
                          placeholder="Enter account holder name"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              <FormField
                control={form.control}
                name="accountId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      {isAccountTypeWallet ? "Wallet ID" : "Account Number"}
                    </FormLabel>
                    <FormControl>
                      <Input
                        intent="transparent"
                        maxLength="300"
                        placeholder={
                          isAccountTypeWallet
                            ? "Enter Wallet ID"
                            : "Enter account number"
                        }
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              {!editMode && (
                <FormField
                  control={form.control}
                  name="balance"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        {isAccountTypeWallet
                          ? "Current Wallet Balance"
                          : "Current Account Balance"}
                      </FormLabel>
                      <FormControl>
                        <PositiveDecimalInput
                          intent="transparent"
                          startIcon="Rs."
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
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

const addOrUpdateAccountSchema = z
  .object({
    accountType: z.string(),
    accountName: z.string().optional(),
    accountId: z.string().optional(),
    balance: z.coerce.number().min(0, { message: "Please enter a balance" }),
    accountHolder: z.string().optional(),
  })
  .superRefine((val, ctx) => {
    const isAccountTypeWallet = val.accountType === "wallet";

    if (!val.accountName) {
      ctx.addIssue({
        path: ["accountName"],
        code: z.ZodIssueCode.custom,
        message: isAccountTypeWallet
          ? "Wallet Name is required"
          : "Bank Name is required",
      });
    }

    if (!val.accountId) {
      ctx.addIssue({
        path: ["accountId"],
        code: z.ZodIssueCode.custom,
        message: isAccountTypeWallet
          ? "Wallet Id is required"
          : "Account Number is required",
      });
    }

    if (val.accountType === "bank" && !val.accountHolder) {
      ctx.addIssue({
        path: ["accountHolder"],
        code: z.ZodIssueCode.custom,
        message: "Please enter an account holder name",
      });
    }
  });

const accountTypes = [
  { label: "Wallet", value: AccountType.Enum.wallet },
  { label: "Bank Account", value: AccountType.Enum.bank },
];

export { AccountType, AddUpdateAccountDialogContent, AddUpdateAccountForm };

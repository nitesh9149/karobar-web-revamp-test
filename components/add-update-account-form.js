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
import { useAuth } from "@/context/auth";
import { Slot } from "@radix-ui/react-slot";
import { useAddOrUpdatePaymentAccount } from "@/query-mutations/payment";
import { useToast } from "@/hooks/use-toast";

const AddUpdateAccountDialogContent = ({ mode = "add", children }) => {
  const editMode = mode === "edit";
  return (
    <DialogContentBordered
      className="max-w-[500px]"
      title={editMode ? "Edit Account" : "Add New Account"}
    >
      <Slot editMode={editMode}>{children}</Slot>
    </DialogContentBordered>
  );
};

const AccountType = z.enum(["cash", "wallet", "bank"]);

const AddUpdateAccountForm = ({
  editMode,
  type,
  detail,
  afterSuccess,
  ...props
}) => {
  const { user } = useAuth();
  const { toast } = useToast();

  const { mutate, isPending } = useAddOrUpdatePaymentAccount({
    editMode,
    onSuccess() {
      afterSuccess();
    },
    onError: (error) => {
      const errorObj = error?.response?.data?.detail;

      let backEndFrontendMap;
      if (accountType === AccountType.Enum.bank) {
        backEndFrontendMap = {
          account_name: "bankName",
          account_id: "accountNumber",
          account_holder: "accountHolderName",
          opening_balance: "bankBalance",
        };
      } else if (accountType === AccountType.Enum.wallet) {
        backEndFrontendMap = {
          account_name: "walletName",
          account_id: "walletId",
          opening_balance: "walletBalance",
          account_holder: "fullName",
        };
      }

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
    resolver: zodResolver(addAccountSchema),
    defaultValues: {
      accountType:
        detail?.account_type === AccountType.Enum.bank
          ? AccountType.Enum.bank
          : AccountType.Enum.wallet,

      walletName: detail?.account_name ?? "",
      bankName: detail?.account_name ?? "",

      walletId: detail?.account_id ?? "",
      accountNumber: detail?.account_id ?? "",

      bankBalance: detail?.opening_balance ?? 0,
      walletBalance: detail?.opening_balance ?? 0,

      accountHolderName: detail?.account_holder ?? "",
    },
  });

  function onSubmit(values) {
    let payload = {};
    const { accountType } = values;

    if (accountType === AccountType.Enum.wallet) {
      payload = {
        account_type: AccountType.Enum.wallet,
        account_name: values.walletName,
        account_id: values.walletId,
        opening_balance: values.walletBalance,
        account_holder: user.fullName,
      };
    } else {
      payload = {
        account_type: AccountType.Enum.bank,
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

              {accountType === AccountType.Enum.wallet ? (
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
                        <FormControl>
                          <Input
                            intent="transparent"
                            placeholder="eg. NIC asia"
                            {...field}
                          />
                        </FormControl>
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
    accountType: AccountType.extract(["wallet"]),
    walletName: z.string().min(1, { message: "Wallet Name is required" }),
    walletId: z.string().min(1, { message: "Wallet Id is required" }),
    walletBalance: z.coerce.number().optional(),
    accountHolderName: z.string().optional(),
  }),
  z.object({
    accountType: AccountType.extract(["bank"]),
    bankName: z.string().min(1, { message: "Bank Name is required" }),
    accountNumber: z.string().min(1, { message: "Account Number is required" }),
    bankBalance: z.coerce.number().optional(),
    accountHolderName: z
      .string()
      .min(1, { message: "Account holder Name is required" }),
  }),
]);

const accountTypes = [
  { label: "Wallet", value: AccountType.Enum.wallet },
  { label: "Bank Account", value: AccountType.Enum.bank },
];

export { AccountType, AddUpdateAccountDialogContent, AddUpdateAccountForm };

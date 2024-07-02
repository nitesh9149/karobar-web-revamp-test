import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { DatePicker, Input, InputwithIcons } from "@/components/ui/input";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { Button, ButtonWithLoader } from "@/components/ui/button";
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
import { cn } from "@/utils";
import {
  Select,
  SelectContent,
  SelectItemWithItemText,
  SelectValue,
  SelectTrigger,
} from "../ui/select";
import { format } from "date-fns";
import { useRouter } from "next/router";
import {
  useAdjustBalance,
  usePaymentAccounts,
  useTransferBalance,
} from "@/query-mutations/payment";
import { toast } from "@/hooks/use-toast";

const BalanceDialogContent = ({ title, children }) => {
  return (
    <DialogContentBordered className="max-w-[500px]" title={title}>
      {children}
    </DialogContentBordered>
  );
};

const transferBalanceSchema = z.object({
  transferFrom: z.string().min(1, { message: "Please choose an account" }),
  transferTo: z.string().min(1, { message: "Please choose an account" }),
  totalAmount: z.coerce
    .number()
    .gt(0, { message: "Total amount must be greater than 0" }),
  date: z.coerce.date().optional(),
  remarks: z.string().optional(),
});

function TransferBalanceForm({ afterSuccess, ...props }) {
  const router = useRouter();
  const accountId = router.query.id;

  const transferBalanceMutation = useTransferBalance({
    onSuccess: () => {
      afterSuccess();
      toast({
        title: "Balance Transfered Successfully",
      });
    },
    onError: (error) => {
      const errorObj = error?.response?.data?.detail;
      const backEndFrontendMap = {
        from_account: "transferFrom",
        to_account: "transferTo",
        total_amount: "totalAmount",
        date: "date",
        remarks: "note",
      };

      const errorAssociatedToField = Object.keys(errorObj).includes(
        Object.keys(backEndFrontendMap)
      );

      if (errorAssociatedToField) {
        for (let key of Object.keys(errorObj)) {
          form.setError(backEndFrontendMap[key], {
            type: "server-validations",
            message: errorObj[key][0],
          });
        }
      } else {
        toast({ intent: "destructiveOutline", title: "Something went wrong" });
      }
    },
  });

  const form = useForm({
    resolver: zodResolver(transferBalanceSchema),
    defaultValues: {
      transferFrom: accountId,
      transferTo: "",
      totalAmount: 0,
      date: new Date(),
      remarks: "",
    },
  });

  function onSubmit(values) {
    transferBalanceMutation.mutate({
      to_account: values.transferTo,
      from_account: values.transferFrom,
      total_amount: values.totalAmount,
      date: values.date ? format(new Date(values.date), "yyyy-MM-dd") : null,
      note: values.remarks,
    });
  }

  return (
    <>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} {...props}>
          <DialogContentBorderedScrollableArea>
            <div className="space-y-6">
              <div className={cn("grid grid-cols-1 md:grid-cols-2 gap-6")}>
                <FormField
                  control={form.control}
                  name="transferFrom"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Transfer From</FormLabel>
                      <AccountSelect
                        value={field.value}
                        onChange={field.onChange}
                      />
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
                      <AccountSelect
                        value={field.value}
                        onChange={field.onChange}
                        excludedAccountId={[accountId]}
                      />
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
                          autoComplete="off"
                          intent="transparent"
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
                      <Input
                        intent="transparent"
                        placeholder="Enter remarks here..."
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
              type="submit"
              intent="primary"
              disabledAndLoading={transferBalanceMutation.isPending}
            >
              Transfer Money
            </ButtonWithLoader>
          </DialogFooterBordered>
        </form>
      </Form>
    </>
  );
}

const addReduceBalanceSchema = z.object({
  adjustBalanceType: z.string(),
  account: z.string().min(1, { message: "Please choose an account" }),
  totalAmount: z.coerce
    .number()
    .gt(0, { message: "Total amount must be greater than 0" }),
  date: z.coerce.date().optional(),
  remarks: z.string().optional(),
});

function AddOrReduceBalanceForm({ adjustBalanceType, afterSuccess, ...props }) {
  const router = useRouter();
  const accountId = router.query.id;

  const adjustBalanceMutation = useAdjustBalance({
    onSuccess: () => {
      afterSuccess();
      toast({ title: "Balance Adjusted Successfully" });
    },
    onError: (error) => {
      const errorObj = error?.response?.data?.detail;
      const backEndFrontendMap = {
        from_account: "account",
        total_amount: "totalAmount",
        date: "date",
        remarks: "note",
      };

      const errorAssociatedToField = Object.keys(errorObj).includes(
        Object.keys(backEndFrontendMap)
      );

      if (errorAssociatedToField) {
        for (let key of Object.keys(errorObj)) {
          form.setError(backEndFrontendMap[key], {
            type: "server-validations",
            message: errorObj[key][0],
          });
        }
      } else {
        toast({ intent: "destructiveOutline", title: "Something went wrong" });
      }
    },
  });

  const form = useForm({
    resolver: zodResolver(addReduceBalanceSchema),
    defaultValues: {
      adjustBalanceType: adjustBalanceType,
      account: accountId,
      transferTo: "",
      totalAmount: 0,
      date: new Date(),
      remarks: "",
    },
  });

  function onSubmit(values) {
    const adjustBalanceBackEndMap = {
      add: "add-money",
      reduce: "reduce-money",
    };

    adjustBalanceMutation.mutate({
      type: adjustBalanceBackEndMap[values.adjustBalanceType],
      from_account: values.account,
      total_amount: values.totalAmount,
      date: values.date ? format(new Date(values.date), "yyyy-MM-dd") : null,
      note: values.remarks,
    });
  }

  const watchSelectType = form.watch("adjustBalanceType");
  return (
    <>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} {...props}>
          <DialogContentBorderedScrollableArea>
            <div className="space-y-6">
              <FormField
                control={form.control}
                name="adjustBalanceType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Select Type</FormLabel>
                    <ButtonRadioGroup
                      value={field.value}
                      onValueChange={field.onChange}
                    >
                      <ButtonRadioItem
                        intent={
                          field.value === "add"
                            ? "primaryAccentBordered"
                            : "neutralAccent"
                        }
                        iconStart={PlusIcon}
                        size="2"
                        value="add"
                      >
                        <PlusIcon />
                        Add Money
                      </ButtonRadioItem>
                      <ButtonRadioItem
                        intent={
                          field.value === "reduce"
                            ? "secondaryAccentBordered"
                            : "neutralAccent"
                        }
                        iconStart={MinusIcon}
                        size="2"
                        value="reduce"
                      >
                        <MinusIcon />
                        Reduce Money
                      </ButtonRadioItem>
                    </ButtonRadioGroup>
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 md:grid-cols-1 gap-6">
                <FormField
                  control={form.control}
                  name="account"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Account</FormLabel>
                      <AccountSelect
                        value={field.value}
                        onChange={field.onChange}
                      />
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
                          autoComplete="off"
                          intent="transparent"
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
                      <Input
                        intent="transparent"
                        placeholder="Enter remarks here..."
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
              type="submit"
              disabledAndLoading={adjustBalanceMutation.isPending}
              intent={watchSelectType === "add" ? "primary" : "secondary"}
            >
              {watchSelectType === "add" ? "Add" : "Reduce"} Money
            </ButtonWithLoader>
          </DialogFooterBordered>
        </form>
      </Form>
    </>
  );
}

function AccountSelect({ value, onChange, excludedAccountId = [] }) {
  const { data } = usePaymentAccounts();
  return (
    <Select value={value} onValueChange={onChange}>
      <FormControl>
        <SelectTrigger intent="transparent" size="2">
          <SelectValue placeholder="Select Account" />
        </SelectTrigger>
      </FormControl>
      <SelectContent sameAsTriggerWidth>
        {data?.map((account) => {
          return excludedAccountId.includes(account.idx) ? null : (
            <SelectItemWithItemText key={account.idx} value={account.idx}>
              {account.account_name}
            </SelectItemWithItemText>
          );
        })}
      </SelectContent>
    </Select>
  );
}

export { BalanceDialogContent, AddOrReduceBalanceForm, TransferBalanceForm };

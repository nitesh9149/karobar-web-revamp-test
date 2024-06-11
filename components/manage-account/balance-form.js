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

const adjustBalanceBackEndMap = {
  add: "add-money",
  reduce: "reduce-money",
};

const BalanceForm = ({
  type = "adjust",
  adjustBalanceType = "add",
  afterSuccess,
  ...props
}) => {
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
        from_account: "transferFrom",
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

  const transferBalanceMutation = useTransferBalance({
    onSuccess: () => {
      afterSuccess();
      toast({
        title: "Balance Transfered Successfully",
      });
    },
    onError: (error) => {
      console.log({ error });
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
    resolver: zodResolver(BalanceSchema),
    defaultValues: {
      type: type,
      adjustBalanceType: adjustBalanceType,
      transferFrom: accountId,
      transferTo: "",
      totalAmount: 0,
      date: new Date(),
      remarks: "",
    },
  });

  function onSubmit(values) {
    let payload = {
      from_account: values.transferFrom,
      total_amount: values.totalAmount,
      date: values.date ? format(new Date(values.date), "yyyy-MM-dd") : null,
      remarks: values.note,
    };

    if (type === "transfer") {
      transferBalanceMutation.mutate({
        to_account: values.transferTo,
        ...payload,
      });
    } else {
      adjustBalanceMutation.mutate({
        type: adjustBalanceBackEndMap[values.adjustBalanceType],
        ...payload,
      });
    }
  }

  const [watchSelectType, transferFromAccount] = form.watch([
    "adjustBalanceType",
    "transferFrom",
  ]);

  console.log({ transferFromAccount });
  return (
    <>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} {...props}>
          <DialogContentBorderedScrollableArea>
            <div className="space-y-6">
              {type !== "transfer" && (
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
                          AddMoney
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
              )}
              <div
                className={cn(
                  "grid grid-cols-1 md:grid-cols-2 gap-6",
                  type === "adjust" && "md:grid-cols-1"
                )}
              >
                <FormField
                  control={form.control}
                  name="transferFrom"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Transfer From</FormLabel>
                      <AccountSelect
                        disabled
                        value={field.value}
                        onChange={field.onChange}
                      />
                      <FormMessage />
                    </FormItem>
                  )}
                />
                {type !== "adjust" && (
                  <FormField
                    control={form.control}
                    name="transferTo"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Transfer To</FormLabel>
                        <AccountSelect
                          value={field.value}
                          disabledAccount={transferFromAccount}
                          onChange={field.onChange}
                        />
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}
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
              disabledAndLoading={
                adjustBalanceMutation.isPending ||
                transferBalanceMutation.isPending
              }
              intent={watchSelectType === "add" ? "primary" : "secondary"}
            >
              {type === "transfer"
                ? "Transfer"
                : watchSelectType === "add"
                ? "Add"
                : "Reduce"}{" "}
              Money
            </ButtonWithLoader>
          </DialogFooterBordered>
        </form>
      </Form>
    </>
  );
};

const BalanceSchema = z
  .object({
    type: z.string(),
    adjustBalanceType: z.string(),
    transferFrom: z.string().min(1, { message: "Please choose an account" }),
    transferTo: z.string().optional(),
    totalAmount: z.coerce.number().optional(),
    date: z.coerce.date().optional(),
    remarks: z.string().optional(),
  })
  .refine(
    (val) => {
      if (val.type === "transfer" && val.transferTo === "") {
        return false;
      }
      return true;
    },
    { message: "Please select an account", path: ["transferTo"] }
  );

function AccountSelect({ value, onChange, disabled, disabledAccount }) {
  const { data } = usePaymentAccounts();
  return (
    <Select disabled={disabled} value={value} onValueChange={onChange}>
      <FormControl>
        <SelectTrigger intent="transparent" size="2">
          <SelectValue placeholder="Select Account" />
        </SelectTrigger>
      </FormControl>
      <SelectContent sameAsTriggerWidth>
        {data?.map((account) => {
          return (
            <SelectItemWithItemText
              disabled={disabledAccount === account.idx}
              key={account.idx}
              value={account.idx}
            >
              {account.account_name}
            </SelectItemWithItemText>
          );
        })}
      </SelectContent>
    </Select>
  );
}

export { BalanceDialogContent, BalanceForm };

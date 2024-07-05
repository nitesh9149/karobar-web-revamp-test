import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { DatePicker, Input, PositiveDecimalInput } from "@/components/ui/input";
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
import { formatISO } from "date-fns";
import { useRouter } from "next/router";
import {
  paymentAccountKeys,
  useAdjustBalance,
  usePaymentAccounts,
  useTransferBalance,
} from "@/query-mutations/payment";
import { toast } from "@/hooks/use-toast";
import { Fragment, useState } from "react";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContentBasic,
  AlertDialogFooter,
  AlertDialogTrigger,
} from "../ui/alert-dialog";
import {
  useDeleteTransaction,
  useUpdateTransaction,
} from "@/query-mutations/transactions";
import { useQueryClient } from "@tanstack/react-query";

const BalanceDialogContent = ({ title, children, ...props }) => {
  return (
    <DialogContentBordered className="max-w-[500px]" title={title} {...props}>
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

function TransferBalanceForm({
  defaultValues,
  editMode,
  afterSuccess,
  deleteConfirmationDialogOpen,
  setDeleteConfirmationDialogOpen,
  transactionIdx,
  ...props
}) {
  const router = useRouter();
  const accountId = router.query.id;
  const [disableField, setDisableField] = useState(editMode);
  const queryClient = useQueryClient();

  const deleteTransactionMutation = useDeleteTransaction({
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: paymentAccountKeys.detail(accountId),
      });
      queryClient.invalidateQueries({
        queryKey: paymentAccountKeys.lists(),
      });
      afterSuccess();
      toast({ title: "Transaction deleted successfully!!" });
    },
  });

  const updateTransactionMutation = useUpdateTransaction({
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: paymentAccountKeys.detail(accountId),
      });
      queryClient.invalidateQueries({
        queryKey: paymentAccountKeys.lists(),
      });
      afterSuccess();
      toast({ title: "Transaction detail updated successfully" });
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
      ...defaultValues,
    },
  });

  function onSubmit(values) {
    if (disableField) return;

    let payload = {
      to_account: values.transferTo,
      from_account: values.transferFrom,
      total_amount: values.totalAmount,
      date: values.date ? formatISO(new Date(values.date)) : null,
      note: values.remarks,
    };

    if (editMode) {
      updateTransactionMutation.mutate({ ...payload, idx: transactionIdx });
    } else {
      transferBalanceMutation.mutate(payload);
    }
  }

  function handleDeleteTransaction() {
    deleteTransactionMutation.mutate(transactionIdx);
  }

  const [transferFrom, transferTo] = form.watch(["transferFrom", "transferTo"]);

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
                        disabled={disableField}
                        value={field.value}
                        onChange={field.onChange}
                        excludedAccountId={[transferTo]}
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
                        disabled={disableField}
                        value={field.value}
                        onChange={field.onChange}
                        excludedAccountId={[transferFrom]}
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
                        <PositiveDecimalInput
                          disabled={disableField}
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
                          disabled={disableField}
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
                        disabled={disableField}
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
            {disableField ? (
              <Fragment>
                <AlertDialog
                  open={deleteConfirmationDialogOpen}
                  onOpenChange={setDeleteConfirmationDialogOpen}
                >
                  <AlertDialogTrigger asChild>
                    <Button iconStart={FilledTrashIcon} intent="outline">
                      Delete
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContentBasic
                    title="Delete Reduced Money?"
                    description="Are you sure you want to delete the reduced money from this Account?"
                  >
                    <AlertDialogFooter>
                      <AlertDialogCancel asChild>
                        <Button intent="outline" size="2">
                          No, Keep
                        </Button>
                      </AlertDialogCancel>
                      <ButtonWithLoader
                        size="2"
                        intent="danger"
                        onClick={handleDeleteTransaction}
                        disabledAndLoading={deleteTransactionMutation.isPending}
                      >
                        Yes, Delete
                      </ButtonWithLoader>
                    </AlertDialogFooter>
                  </AlertDialogContentBasic>
                </AlertDialog>

                <Button
                  iconStart={FilledEditIcon}
                  onClick={() => setDisableField(false)}
                >
                  Edit Details
                </Button>
              </Fragment>
            ) : (
              <Fragment>
                <DialogClose asChild>
                  <Button intent="outline">Cancel</Button>
                </DialogClose>

                <ButtonWithLoader
                  type="submit"
                  disabledAndLoading={
                    transferBalanceMutation.isPending ||
                    updateTransactionMutation.isPending
                  }
                >
                  Transfer Money
                </ButtonWithLoader>
              </Fragment>
            )}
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

function AddOrReduceBalanceForm({
  adjustBalanceType,
  editMode = false,
  afterSuccess,
  transactionIdx,
  defaultValues,
  deleteConfirmationDialogOpen = false,
  setDeleteConfirmationDialogOpen = () => {},
  ...props
}) {
  const router = useRouter();
  const accountId = router.query.id;
  const [disableField, setDisableField] = useState(editMode);
  const queryClient = useQueryClient();

  const deleteTransactionMutation = useDeleteTransaction({
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: paymentAccountKeys.detail(accountId),
      });
      queryClient.invalidateQueries({
        queryKey: paymentAccountKeys.lists(),
      });
      afterSuccess();
      toast({ title: "Transaction deleted successfully!!" });
    },
  });

  const updateTransactionMutation = useUpdateTransaction({
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: paymentAccountKeys.detail(accountId),
      });
      queryClient.invalidateQueries({
        queryKey: paymentAccountKeys.lists(),
      });
      afterSuccess();
      toast({ title: "Transaction detail updated successfully" });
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
      ...defaultValues,
    },
  });

  function onSubmit(values) {
    if (editMode && !disableField) {
      updateTransactionMutation.mutate({
        idx: transactionIdx,
        from_account: values.account,
        total_amount: values.totalAmount,
        date: values.date ? formatISO(new Date(values.date)) : null,
        note: values.remarks,
      });
    } else {
      adjustBalanceMutation.mutate({
        type: values.adjustBalanceType,
        from_account: values.account,
        total_amount: values.totalAmount,
        date: values.date ? formatISO(new Date(values.date)) : null,
        note: values.remarks,
      });
    }
  }

  function handleDeleteTransaction() {
    deleteTransactionMutation.mutate(transactionIdx);
  }

  const watchSelectType = form.watch("adjustBalanceType");

  return (
    <>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} {...props}>
          <DialogContentBorderedScrollableArea>
            <div className="space-y-6">
              {!editMode && (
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
                            field.value === "add-money"
                              ? "primaryAccentBordered"
                              : "neutralAccent"
                          }
                          size="2"
                          value="add-money"
                        >
                          <PlusIcon />
                          Add Money
                        </ButtonRadioItem>
                        <ButtonRadioItem
                          intent={
                            field.value === "reduce-money"
                              ? "secondaryAccentBordered"
                              : "neutralAccent"
                          }
                          size="2"
                          value="reduce-money"
                        >
                          <MinusIcon />
                          Reduce Money
                        </ButtonRadioItem>
                      </ButtonRadioGroup>
                    </FormItem>
                  )}
                />
              )}

              <div className="grid grid-cols-1 md:grid-cols-1 gap-6">
                <FormField
                  control={form.control}
                  name="account"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Account</FormLabel>
                      <AccountSelect
                        disabled={disableField}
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
                        <PositiveDecimalInput
                          disabled={disableField}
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
                          disabled={disableField}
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
                        disabled={disableField}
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
            {disableField ? (
              <Fragment>
                <AlertDialog
                  open={deleteConfirmationDialogOpen}
                  onOpenChange={setDeleteConfirmationDialogOpen}
                >
                  <AlertDialogTrigger asChild>
                    <Button iconStart={FilledTrashIcon} intent="outline">
                      Delete
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContentBasic
                    title="Delete Reduced Money?"
                    description="Are you sure you want to delete the reduced money from this Account?"
                  >
                    <AlertDialogFooter>
                      <AlertDialogCancel asChild>
                        <Button intent="outline" size="2">
                          No, Keep
                        </Button>
                      </AlertDialogCancel>
                      <ButtonWithLoader
                        size="2"
                        intent="danger"
                        onClick={handleDeleteTransaction}
                        disabledAndLoading={deleteTransactionMutation.isPending}
                      >
                        Yes, Delete
                      </ButtonWithLoader>
                    </AlertDialogFooter>
                  </AlertDialogContentBasic>
                </AlertDialog>
                <Button
                  iconStart={FilledEditIcon}
                  onClick={() => setDisableField(false)}
                >
                  Edit Details
                </Button>
              </Fragment>
            ) : (
              <Fragment>
                <DialogClose asChild>
                  <Button intent="outline">Cancel</Button>
                </DialogClose>
                <ButtonWithLoader
                  type="submit"
                  disabledAndLoading={
                    adjustBalanceMutation.isPending ||
                    updateTransactionMutation.isPending
                  }
                  intent={
                    watchSelectType === "add-money" ? "primary" : "secondary"
                  }
                >
                  {editMode
                    ? "Update Details"
                    : watchSelectType === "add-money"
                    ? "Add Money"
                    : "Reduce Money"}{" "}
                </ButtonWithLoader>
              </Fragment>
            )}
          </DialogFooterBordered>
        </form>
      </Form>
    </>
  );
}

function AccountSelect({ disabled, value, onChange, excludedAccountId = [] }) {
  const { data } = usePaymentAccounts();
  return (
    <Select value={value} onValueChange={onChange}>
      <FormControl>
        <SelectTrigger disabled={disabled} intent="transparent" size="2">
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

function FilledTrashIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="16"
      height="16"
      fill="none"
      viewBox="0 0 16 16"
      className="text-icon-icon"
    >
      <mask
        id="mask0_11146_5335"
        style={{ maskType: "alpha" }}
        width="16"
        height="16"
        x="0"
        y="0"
        maskUnits="userSpaceOnUse"
      >
        <path fill="#D9D9D9" d="M0 0H16V16H0z"></path>
      </mask>
      <g mask="url(#mask0_11146_5335)">
        <path
          fill="currentColor"
          d="M4.667 14c-.367 0-.681-.13-.942-.392a1.284 1.284 0 01-.392-.941V4a.645.645 0 01-.475-.192.645.645 0 01-.192-.475c0-.189.064-.347.192-.475a.645.645 0 01.475-.191H6c0-.19.064-.348.191-.475A.645.645 0 016.667 2h2.666c.19 0 .347.064.475.192a.645.645 0 01.192.475h2.666c.19 0 .348.064.476.191a.645.645 0 01.191.475.645.645 0 01-.191.475.645.645 0 01-.476.192v8.667c0 .366-.13.68-.391.941a1.284 1.284 0 01-.942.392H4.666zm2-2.667a.645.645 0 00.474-.191.645.645 0 00.192-.475V6a.645.645 0 00-.192-.475.645.645 0 00-.474-.192.645.645 0 00-.476.192A.645.645 0 006 6v4.667c0 .189.064.347.191.475a.645.645 0 00.476.191zm2.666 0a.645.645 0 00.475-.191.645.645 0 00.192-.475V6a.645.645 0 00-.192-.475.645.645 0 00-.475-.192.645.645 0 00-.475.192.645.645 0 00-.192.475v4.667c0 .189.064.347.192.475a.645.645 0 00.475.191z"
        ></path>
      </g>
    </svg>
  );
}

function FilledEditIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="12"
      height="12"
      viewBox="0 0 12 12"
      fill="none"
    >
      <path
        d="M0.666667 12C0.477778 12 0.319444 11.9361 0.191667 11.8083C0.0638889 11.6806 0 11.5222 0 11.3333V9.71667C0 9.53889 0.0333333 9.36944 0.1 9.20833C0.166667 9.04722 0.261111 8.90556 0.383333 8.78333L8.8 0.383333C8.93333 0.261111 9.08056 0.166667 9.24167 0.1C9.40278 0.0333333 9.57222 0 9.75 0C9.92778 0 10.1 0.0333333 10.2667 0.1C10.4333 0.166667 10.5778 0.266667 10.7 0.4L11.6167 1.33333C11.75 1.45556 11.8472 1.6 11.9083 1.76667C11.9694 1.93333 12 2.1 12 2.26667C12 2.44444 11.9694 2.61389 11.9083 2.775C11.8472 2.93611 11.75 3.08333 11.6167 3.21667L3.21667 11.6167C3.09444 11.7389 2.95278 11.8333 2.79167 11.9C2.63056 11.9667 2.46111 12 2.28333 12H0.666667ZM9.73333 3.2L10.6667 2.26667L9.73333 1.33333L8.8 2.26667L9.73333 3.2Z"
        fill="white"
      />
    </svg>
  );
}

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
import {
  FilledEditIcon,
  FilledTrashIcon,
  MinusIcon,
  PlusIcon,
} from "@/components/icons";
import { cn } from "@/utils";
import {
  Select,
  SelectContent,
  SelectItemWithItemText,
  SelectValue,
  SelectTrigger,
} from "@/components/ui/select";
import { formatISO } from "date-fns";
import { useRouter } from "next/router";
import { toast } from "@/hooks/use-toast";
import { Fragment, useState } from "react";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContentBasic,
  AlertDialogFooter,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useQueryClient } from "@tanstack/react-query";
import {
  useDeleteTransaction,
  useUpdateTransaction,
} from "@/features/transaction/queries-mutations";
import {
  useAdjustBalance,
  usePaymentAccounts,
  paymentAccountKeys,
} from "@/features/payment-accounts/queries-mutations";
import { useTranslation } from "next-i18next";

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
  const { t } = useTranslation();
  const accountId = router.query.id;
  const queryClient = useQueryClient();
  const [disableField, setDisableField] = useState(editMode);

  const deleteTransactionMutation = useDeleteTransaction({
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: paymentAccountKeys.detail(accountId),
      });
      queryClient.invalidateQueries({ queryKey: paymentAccountKeys.lists() });
      afterSuccess();
      toast({ title: t("deletedSuccessfully", { text: t("transaction") }) });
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
      toast({ title: t("updatedSuccessfully", { text: t("transaction") }) });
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
        Object.keys(backEndFrontendMap),
      );

      if (errorAssociatedToField) {
        for (let key of Object.keys(errorObj)) {
          form.setError(backEndFrontendMap[key], {
            type: "server-validations",
            message: errorObj[key][0],
          });
        }
      } else {
        toast({ intent: "destructiveOutline", title: t("somethingWentWrong") });
      }
    },
  });

  const adjustBalanceMutation = useAdjustBalance({
    onSuccess: () => {
      afterSuccess();
      toast({ title: t("balanceTransfered") });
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
        Object.keys(backEndFrontendMap),
      );

      if (errorAssociatedToField) {
        for (let key of Object.keys(errorObj)) {
          form.setError(backEndFrontendMap[key], {
            type: "server-validations",
            message: errorObj[key][0],
          });
        }
      } else {
        toast({ intent: "destructiveOutline", title: t("somethingWentWrong") });
      }
    },
  });

  const form = useForm({
    resolver: zodResolver(transferBalanceSchema),
    defaultValues: {
      transferFrom: accountId,
      transferTo: "",
      totalAmount: "",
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
      adjustBalanceMutation.mutate({ type: "transfer-balance", ...payload });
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
                      <FormLabel>{t("transferFrom")}</FormLabel>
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
                      <FormLabel>{t("transferTo")}</FormLabel>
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
                      <FormLabel>{t("totalAmount")}</FormLabel>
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
                      <FormLabel>{t("date")}</FormLabel>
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
                    <FormLabel>{t("remarks")}</FormLabel>
                    <FormControl>
                      <BalanceRemarksInput disabled={disableField} {...field} />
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
                <Button
                  iconStart={FilledEditIcon}
                  onClick={() => setDisableField(false)}
                >
                  {t("editDetails")}
                </Button>
                <AlertDialog
                  open={deleteConfirmationDialogOpen}
                  onOpenChange={setDeleteConfirmationDialogOpen}
                >
                  <AlertDialogTrigger asChild>
                    <Button
                      className="-order-last"
                      iconStart={FilledTrashIcon}
                      intent="outline"
                    >
                      {t("delete")}
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContentBasic
                    title={t("deleteTransferBalanceMoney")}
                    description={`${t("deleteTransferBalanceMoneyConfirm")}?`}
                  >
                    <AlertDialogFooter>
                      <AlertDialogCancel asChild>
                        <Button intent="outline" size="2">
                          {t("noKeep")}
                        </Button>
                      </AlertDialogCancel>
                      <ButtonWithLoader
                        size="2"
                        intent="danger"
                        onClick={handleDeleteTransaction}
                        disabledAndLoading={deleteTransactionMutation.isPending}
                      >
                        {t("yesDelete")}
                      </ButtonWithLoader>
                    </AlertDialogFooter>
                  </AlertDialogContentBasic>
                </AlertDialog>
              </Fragment>
            ) : (
              <Fragment>
                <DialogClose asChild>
                  <Button intent="outline">{t("cancel")}</Button>
                </DialogClose>

                <ButtonWithLoader
                  type="submit"
                  disabledAndLoading={
                    adjustBalanceMutation.isPending ||
                    updateTransactionMutation.isPending
                  }
                >
                  {t("transferMoney")}
                </ButtonWithLoader>
              </Fragment>
            )}
          </DialogFooterBordered>
        </form>
      </Form>
    </>
  );
}

function useAddReduceBalanceSchema() {
  const { t } = useTranslation();

  return z.object({
    adjustBalanceType: z.string(),
    account: z.string().min(1, { message: t("pleaseChooseAnAccount") }),
    totalAmount: z.coerce
      .number()
      .gt(0, { message: t("totalAmountMustBeGtrThanZero") }),
    date: z.coerce.date().optional(),
    remarks: z.string().optional(),
  });
}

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
  const { t } = useTranslation();
  const accountId = router.query.id;
  const queryClient = useQueryClient();
  const [disableField, setDisableField] = useState(editMode);

  const deleteTransactionMutation = useDeleteTransaction({
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: paymentAccountKeys.detail(accountId),
      });
      queryClient.invalidateQueries({ queryKey: paymentAccountKeys.lists() });
      afterSuccess();
      toast({ title: t("deletedSuccessfully", { text: t("transaction") }) });
    },
  });

  const updateTransactionMutation = useUpdateTransaction({
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: paymentAccountKeys.detail(accountId),
      });
      queryClient.invalidateQueries({ queryKey: paymentAccountKeys.lists() });
      afterSuccess();
      toast({ title: t("updatedSuccessfully", { text: t("transaction") }) });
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
        Object.keys(backEndFrontendMap),
      );

      if (errorAssociatedToField) {
        for (let key of Object.keys(errorObj)) {
          form.setError(backEndFrontendMap[key], {
            type: "server-validations",
            message: errorObj[key][0],
          });
        }
      } else {
        toast({ intent: "destructiveOutline", title: t("somethingWentWrong") });
      }
    },
  });

  const adjustBalanceMutation = useAdjustBalance({
    onSuccess: () => {
      afterSuccess();
      toast({ title: t("balanceAdjustedSuccessfully") });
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
        Object.keys(backEndFrontendMap),
      );

      if (errorAssociatedToField) {
        for (let key of Object.keys(errorObj)) {
          form.setError(backEndFrontendMap[key], {
            type: "server-validations",
            message: errorObj[key][0],
          });
        }
      } else {
        toast({ intent: "destructiveOutline", title: t("somethingWentWrong") });
      }
    },
  });

  const addReduceBalanceSchema = useAddReduceBalanceSchema();

  const form = useForm({
    resolver: zodResolver(addReduceBalanceSchema),
    defaultValues: {
      adjustBalanceType: adjustBalanceType,
      account: accountId,
      transferTo: "",
      totalAmount: "",
      date: new Date(),
      remarks: "",
      ...defaultValues,
    },
  });

  function onSubmit(values) {
    let payload = {
      from_account: values.account,
      total_amount: values.totalAmount,
      date: values.date ? formatISO(new Date(values.date)) : null,
      note: values.remarks,
    };

    if (editMode && !disableField) {
      updateTransactionMutation.mutate({
        idx: transactionIdx,
        ...payload,
      });
    } else {
      adjustBalanceMutation.mutate({
        type: values.adjustBalanceType,
        ...payload,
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
                      <FormLabel>{t("selectType")}</FormLabel>
                      <ButtonRadioGroup
                        value={field.value}
                        onValueChange={field.onChange}
                      >
                        <ButtonRadioItem
                          size="2"
                          value="add-money"
                          intent={
                            field.value === "add-money"
                              ? "primaryAccentBordered"
                              : "neutralAccent"
                          }
                        >
                          <PlusIcon />
                          {t("addMoney")}
                        </ButtonRadioItem>
                        <ButtonRadioItem
                          size="2"
                          value="reduce-money"
                          intent={
                            field.value === "reduce-money"
                              ? "secondaryAccentBordered"
                              : "neutralAccent"
                          }
                        >
                          <MinusIcon />
                          {t("reduceMoney")}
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
                      <FormLabel>{t("account")}</FormLabel>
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
                      <FormLabel>{t("totalAmount")}</FormLabel>
                      <FormControl>
                        <PositiveDecimalInput
                          autoFocus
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
                      <FormLabel>{t("date")}</FormLabel>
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
                    <FormLabel>{t("remarks")}</FormLabel>
                    <FormControl>
                      <BalanceRemarksInput disabled={disableField} {...field} />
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
                <Button
                  iconStart={FilledEditIcon}
                  onClick={() => setDisableField(false)}
                >
                  {t("editDetails")}
                </Button>

                <AlertDialog
                  open={deleteConfirmationDialogOpen}
                  onOpenChange={setDeleteConfirmationDialogOpen}
                >
                  <AlertDialogTrigger asChild>
                    <Button
                      intent="outline"
                      className="-order-last"
                      iconStart={FilledTrashIcon}
                    >
                      {t("delete")}
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContentBasic
                    title={`${t(
                      adjustBalanceType === "reduce-money"
                        ? "deleteReducedMoney"
                        : "deleteAddedMoney",
                    )}?`}
                    description={t("deleteMoneyFromAccountConfirm", {
                      text: t(
                        adjustBalanceType === "reduce-money"
                          ? "reducedL"
                          : "addedL",
                      ),
                    })}
                  >
                    <AlertDialogFooter>
                      <AlertDialogCancel asChild>
                        <Button intent="outline" size="2">
                          {t("noKeep")}
                        </Button>
                      </AlertDialogCancel>
                      <ButtonWithLoader
                        size="2"
                        intent="danger"
                        onClick={handleDeleteTransaction}
                        disabledAndLoading={deleteTransactionMutation.isPending}
                      >
                        {t("yesDelete")}
                      </ButtonWithLoader>
                    </AlertDialogFooter>
                  </AlertDialogContentBasic>
                </AlertDialog>
              </Fragment>
            ) : (
              <Fragment>
                <DialogClose asChild>
                  <Button intent="outline">{t("cancel")}</Button>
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
                  {t(
                    editMode
                      ? "updateDetails"
                      : watchSelectType === "add-money"
                        ? "addMoney"
                        : "reduceMoney",
                  )}{" "}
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
          <SelectValue placeholder={t("selectAccount")} />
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

function BalanceRemarksInput(props) {
  return (
    <Input
      maxLength="500"
      intent="transparent"
      placeholder={`${t("enterRemarks")}...`}
      {...props}
    />
  );
}

export { BalanceDialogContent, AddOrReduceBalanceForm, TransferBalanceForm };

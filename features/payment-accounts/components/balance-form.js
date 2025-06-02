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
import { cn, extractImageFiles, isCurrentBusinessArchived } from "@/utils";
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
import { forwardRef, Fragment, useEffect, useState } from "react";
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
import { MultiImageUploadWithDeletedImagesId } from "@/components/multi-image-upload";
import { Label } from "@/components/ui/label";
import { TRANSACTION_TYPE } from "@/features/transaction/constants";
import { Slot } from "@radix-ui/react-slot";

const BalanceDialogContent = ({ title, children, hidden, ...props }) => {
  const [hideDialogOnImagePreview, setHideDialogOnImagePreview] =
    useState(false);

  return (
    <DialogContentBordered
      title={title}
      className="max-w-[500px]"
      hidden={hidden || hideDialogOnImagePreview}
      onEscapeKeyDown={(event) => {
        /*
          If ESC key is pressed while Image preview is opened, We make an assumption
          of user want to close only the Image preview popup not the Dialog

          In order to achieve that, we need to manually prevent the default behavior of
          closing Dialog when Image Preview is open.The following code achieves that by using
          hideDialogOnImagePreview as a source of truth for ImagePreview state and prevent the default 
          behavior in the state of hideDialogOnImagePreview being true.

        */
        if (hideDialogOnImagePreview) {
          event.preventDefault();
        }
      }}
      {...props}
    >
      <Slot setHideDialogOnImagePreview={setHideDialogOnImagePreview}>
        {children}
      </Slot>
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
  imageData: z.object({
    images: z.array(z.any()).optional(),
    deletedImagesId: z.array(z.any()).optional(),
  }),
});

function TransferBalanceForm({
  defaultValues,
  editMode,
  afterSuccess,
  deleteConfirmationDialogOpen,
  setDeleteConfirmationDialogOpen,
  transactionIdx,
  setHideDialogOnImagePreview,
  ...props
}) {
  const router = useRouter();
  const accountId = router.query.id;
  const queryClient = useQueryClient();
  const [disableField, setDisableField] = useState(editMode);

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
        toast({ intent: "destructiveOutline", title: "Something went wrong" });
      }
    },
  });

  const adjustBalanceMutation = useAdjustBalance({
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
        toast({ intent: "destructiveOutline", title: "Something went wrong" });
      }
    },
  });

  const form = useForm({
    resolver: zodResolver(transferBalanceSchema),
    defaultValues: {
      transferFrom: defaultValues?.transferFrom ?? accountId,
      transferTo: defaultValues?.transferTo ?? "",
      totalAmount: defaultValues?.totalAmount ?? "",
      date: defaultValues?.date ?? new Date(),
      remarks: defaultValues?.remarks ?? "",
      imageData: {
        images: defaultValues?.images ?? [],
        deletedImagesId: [],
      },
    },
  });

  function onSubmit(values) {
    if (disableField) return;

    const formData = new FormData();
    const imgFiles = extractImageFiles(values.imageData.images);

    for (const imgFile of imgFiles) {
      formData.append("images", imgFile);
    }

    for (const deletedImageId of values.imageData.deletedImagesId) {
      formData.append("deleted_images", deletedImageId);
    }

    formData.append("to_account", values.transferTo);
    formData.append("from_account", values.transferFrom);
    formData.append("total_amount", values.totalAmount);
    formData.append(
      "date",
      values.date ? formatISO(new Date(values.date)) : null,
    );

    formData.append("note", values.remarks);

    if (editMode) {
      updateTransactionMutation.mutate({ formData, idx: transactionIdx });
    } else {
      formData.append("type", TRANSACTION_TYPE.transferBalance);
      adjustBalanceMutation.mutate(formData);
    }
  }

  function handleDeleteTransaction() {
    deleteTransactionMutation.mutate(transactionIdx);
  }

  const [transferFrom, transferTo, images] = form.watch([
    "transferFrom",
    "transferTo",
    "imageData.images",
  ]);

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
                      <BalanceRemarksInput disabled={disableField} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* {disableField && images.length === 0 ? null : (
                <FormField
                  control={form.control}
                  name="imageData"
                  render={({ field: { value, onChange } }) => (
                    <FormItem>
                      <Label>Attach Image</Label>
                      <MultiImageUploadWithDeletedImagesId
                        disabled={disableField}
                        imageCount={3}
                        value={value}
                        onChange={onChange}
                        onOpen={() => setHideDialogOnImagePreview(true)}
                        onClose={() => setHideDialogOnImagePreview(false)}
                      />
                    </FormItem>
                  )}
                />
              )} */}
            </div>
          </DialogContentBorderedScrollableArea>

          {!isCurrentBusinessArchived() && (
            <DialogFooterBordered>
              {disableField ? (
                <Fragment>
                  <Button
                    iconStart={FilledEditIcon}
                    onClick={() => setDisableField(false)}
                  >
                    Edit Details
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
                        Delete
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContentBasic
                      title="Delete Transfer Balance Money?"
                      description="Are you sure you want to delete the transfer balance money from this Account?"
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
                          disabledAndLoading={
                            deleteTransactionMutation.isPending
                          }
                        >
                          Yes, Delete
                        </ButtonWithLoader>
                      </AlertDialogFooter>
                    </AlertDialogContentBasic>
                  </AlertDialog>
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
                  >
                    Transfer Money
                  </ButtonWithLoader>
                </Fragment>
              )}
            </DialogFooterBordered>
          )}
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
  imageData: z.object({
    images: z.array(z.any()).optional(),
    deletedImagesId: z.array(z.any()).optional(),
  }),
});

function AddOrReduceBalanceForm({
  adjustBalanceType,
  editMode = false,
  afterSuccess,
  transactionIdx,
  defaultValues,
  deleteConfirmationDialogOpen = false,
  setDeleteConfirmationDialogOpen = () => {},
  setHideDialogOnImagePreview,
  ...props
}) {
  const router = useRouter();
  const accountId = router.query.id;
  const queryClient = useQueryClient();
  const [disableField, setDisableField] = useState(editMode);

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
        toast({ intent: "destructiveOutline", title: "Something went wrong" });
      }
    },
  });

  const form = useForm({
    resolver: zodResolver(addReduceBalanceSchema),
    defaultValues: {
      adjustBalanceType,
      account: defaultValues?.from_account ?? accountId,
      totalAmount: defaultValues?.totalAmount ?? "",
      date: defaultValues?.date ?? new Date(),
      remarks: defaultValues?.remarks ?? "",
      imageData: {
        images: defaultValues?.images ?? [],
        deletedImagesId: [],
      },
    },
  });

  function onSubmit(values) {
    const formData = new FormData();

    const imgFiles = extractImageFiles(values.imageData.images);

    for (const imgFile of imgFiles) {
      formData.append("images", imgFile);
    }

    for (const deletedImageId of values.imageData.deletedImagesId) {
      formData.append("deleted_images", deletedImageId);
    }

    formData.append("from_account", values.account);
    formData.append("total_amount", values.totalAmount);
    formData.append(
      "date",
      values.date ? formatISO(new Date(values.date)) : null,
    );
    formData.append("note", values.remarks);

    if (editMode && !disableField) {
      updateTransactionMutation.mutate({ idx: transactionIdx, formData });
    } else {
      formData.append("type", values.adjustBalanceType);
      adjustBalanceMutation.mutate(formData);
    }
  }

  function handleDeleteTransaction() {
    deleteTransactionMutation.mutate(transactionIdx);
  }

  const [watchedAdjustBalanceType, watchedImages] = form.watch([
    "adjustBalanceType",
    "imageData.images",
  ]);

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
                      <BalanceRemarksInput disabled={disableField} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* If the form is currently in disable mode and there are no images available then It doesn't make sense to
                  show ImageUploadField. Once user enters into editable mode, then user should be able to add or remove images. In order
                  to achieve that, we conditionally render ImageUploadField using disableField and Images count */}

              {/* {disableField && watchedImages.length === 0 ? null : (
                <FormField
                  control={form.control}
                  name="imageData"
                  render={({ field: { value, onChange } }) => (
                    <FormItem>
                      <Label>Attach Image</Label>
                      <MultiImageUploadWithDeletedImagesId
                        disabled={disableField}
                        imageCount={3}
                        value={value}
                        onChange={onChange}
                        onOpen={() => setHideDialogOnImagePreview(true)}
                        onClose={() => setHideDialogOnImagePreview(false)}
                      />
                    </FormItem>
                  )}
                />
              )} */}
            </div>
          </DialogContentBorderedScrollableArea>

          {!isCurrentBusinessArchived() && (
            <DialogFooterBordered>
              {disableField ? (
                <Fragment>
                  <Button
                    iconStart={FilledEditIcon}
                    onClick={() => setDisableField(false)}
                  >
                    Edit Details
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
                        Delete
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContentBasic
                      title={`Delete ${
                        adjustBalanceType === "reduce-money"
                          ? "Reduced"
                          : "Added"
                      } Money?`}
                      description={`Are you sure you want to delete the ${
                        adjustBalanceType === "reduce-money"
                          ? "reduced"
                          : "added"
                      } money from this Account?`}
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
                          disabledAndLoading={
                            deleteTransactionMutation.isPending
                          }
                        >
                          Yes, Delete
                        </ButtonWithLoader>
                      </AlertDialogFooter>
                    </AlertDialogContentBasic>
                  </AlertDialog>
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
                      watchedAdjustBalanceType === "add-money"
                        ? "primary"
                        : "secondary"
                    }
                  >
                    {editMode
                      ? "Update Details"
                      : watchedAdjustBalanceType === "add-money"
                        ? "Add Money"
                        : "Reduce Money"}{" "}
                  </ButtonWithLoader>
                </Fragment>
              )}
            </DialogFooterBordered>
          )}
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

const BalanceRemarksInput = forwardRef((props, ref) => {
  return (
    <Input
      ref={ref}
      maxLength="500"
      intent="transparent"
      placeholder="Enter remarks here..."
      {...props}
    />
  );
});

BalanceRemarksInput.displayName = "BalanceRemarksInput";

export { BalanceDialogContent, AddOrReduceBalanceForm, TransferBalanceForm };

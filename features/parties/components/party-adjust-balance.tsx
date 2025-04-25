import React, { useState } from "react";
import { Button, ButtonWithLoader } from "@/components/ui/button";
import {
  DialogClose,
  DialogContentBordered,
  DialogContentBorderedScrollableArea,
  DialogFooterBordered,
} from "@/components/ui/dialog";
import { useForm } from "react-hook-form";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Textarea } from "@/components/ui/text-area";
import { InputWithCurrencyPrefix } from "@/components/input-with-currency-prefix";
import { Label } from "@/components/ui/label";
import {
  ButtonRadioGroup,
  ButtonRadioItem,
} from "@/components/ui/button-radio-group";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { BodyMd } from "@/components/ui/typography";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContentBasic,
  AlertDialogFooter,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  useCreatePartyAdjustments,
  useDeletePartyAdustments,
  useUpdatePartyAdjustments,
} from "../queries-mutations";
import { TRANSACTION_TYPE } from "@/features/transaction/constants";
import { TrashIcon } from "@/components/icons";
import { PartyAdjustmentType } from "../types";

const { addBalance, reduceBalance } = TRANSACTION_TYPE;

function calculateAdjustedBalance({
  balance,
  adjustmentAmount,
  balanceType,
}: {
  balance: number;
  adjustmentAmount: number;
  balanceType: PartyAdjustmentType;
}) {
  if (balanceType === addBalance) {
    return balance + adjustmentAmount;
  } else if (balanceType === reduceBalance) {
    return balance - adjustmentAmount;
  }
}

const OPENING_BALANCE_TYPES = [
  { label: "Add Balance", value: addBalance },
  { label: "Reduce Balance", value: reduceBalance },
];

function PartyAdjustBalanceDialogContent({
  hidden,
  children,
}: {
  hidden?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <DialogContentBordered title="Adjusted Balance" hidden={hidden}>
      {children}
    </DialogContentBordered>
  );
}

type PartyAdjustBalanceFormValues = {
  balanceType: PartyAdjustmentType;
  adjustmentAmount: string;
  remarks: string;
};

const partyAdjustBalanceSchema = z.object({
  balanceType: z.union([z.literal(addBalance), z.literal(reduceBalance)]),
  adjustmentAmount: z.coerce
    .number()
    .min(1, { message: "Please enter Adjustment Amount greater than zero" }),
  remarks: z.string().optional(),
});

function PartyAdjustBalanceForm({
  editMode = false,
  partyId,
  balance,
  className,
  afterSuccess,
  idx,
  initialValues = {},
  deleteConfirmationDialogOpen,
  setDeleteConfirmationDialogOpen,
}: {
  editMode?: boolean;
  partyId: string;
  balance: number;
  className?: string;
  idx?: string;
  initialValues: {
    remarks?: string;
    adustmentAmount?: string;
    balanceType?: BalanceType;
  };
  deleteConfirmationDialogOpen?: boolean;
  setDeleteConfirmationDialogOpen?: React.Dispatch<
    React.SetStateAction<boolean>
  >;
  afterSuccess: () => void;
}) {
  const [disableForm, setDisableForm] = useState(editMode);
  const currencyFormatter = useCurrencyPositionFormatter();

  const updatePartyAdustmentMutation = useUpdatePartyAdjustments({
    onError: (error) => {
      console.log({ error });
    },
    onSuccess: (data) => {
      afterSuccess();
      console.log({ data });
    },
  });

  const createPartyAdjustmentsMutation = useCreatePartyAdjustments({
    onError: (error) => {
      console.log({ error });
    },
    onSuccess: (data) => {
      afterSuccess();
      console.log({ data });
    },
  });

  // Hook's can be conditionally rendered So we will assign it's value conditionally
  const mutation = editMode
    ? updatePartyAdustmentMutation
    : createPartyAdjustmentsMutation;

  const form = useForm<PartyAdjustBalanceFormValues>({
    resolver: zodResolver(partyAdjustBalanceSchema),
    defaultValues: {
      remarks: initialValues.remarks ?? "",
      adjustmentAmount: initialValues.adustmentAmount ?? "",
      balanceType: initialValues.balanceType ?? addBalance,
    },
  });

  const onSubmit = (values: PartyAdjustBalanceFormValues) => {
    const payload: Record<string, string> = {
      type: values.balanceType,
      party: partyId,
      total_amount: values.adjustmentAmount,
      note: values.remarks,
    };

    if (editMode) {
      // attach idx to payload
      payload.idx = idx;
    }
    mutation.mutate(payload);
  };

  const balanceType = form.watch("balanceType");
  const adjustmentAmount = Number(form.watch("adjustmentAmount"));

  const adjustedBalance = calculateAdjustedBalance({
    balance,
    adjustmentAmount,
    balanceType,
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className={className}>
        <DialogContentBorderedScrollableArea>
          <div className="space-y-6">
            <FormField
              name="balanceType"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <Label>Opening Balance Type</Label>
                  <ButtonRadioGroup
                    value={field.value}
                    onValueChange={(balanceType: BalanceType) => {
                      form.setValue("balanceType", balanceType);
                    }}
                  >
                    {OPENING_BALANCE_TYPES.map(({ label, value }) => (
                      <ButtonRadioItem
                        size="2"
                        key={value}
                        value={value}
                        disabled={field.value === value ? false : disableForm}
                        intent={
                          field.value === value
                            ? "primaryAccentBordered"
                            : "neutralAccent"
                        }
                      >
                        {label}
                      </ButtonRadioItem>
                    ))}
                  </ButtonRadioGroup>
                </FormItem>
              )}
            />

            <FormField
              name="adjustmentAmount"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Adjustment Amount</FormLabel>
                  <FormControl>
                    <InputWithCurrencyPrefix
                      intent="transparent"
                      disabled={disableForm}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              name="remarks"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Remarks</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      disabled={disableForm}
                      intent="transparent"
                      placeholder="Enter remarks here..."
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex flex-col gap-y-4 p-6 bg-tertiary rounded-4">
              <div className="flex items-center justify-between">
                <BodyMd className="text-default-secondary">
                  Current Balance
                </BodyMd>
                <BodyMd className="font-medium">
                  {currencyFormatter(balance)}
                </BodyMd>
              </div>
              <div className="flex items-center justify-between">
                <BodyMd className="text-default-secondary">
                  Adjusted Balance
                </BodyMd>
                <BodyMd className="font-medium">
                  {currencyFormatter(adjustedBalance)}
                </BodyMd>
              </div>
            </div>
          </div>
        </DialogContentBorderedScrollableArea>
        <DialogFooterBordered
          className={editMode && disableForm && "justify-between"}
        >
          {editMode && disableForm ? null : (
            <DialogClose asChild>
              <Button size="2" intent="outline">
                Cancel
              </Button>
            </DialogClose>
          )}

          {disableForm && editMode ? (
            <Button size="2" onClick={() => setDisableForm(false)}>
              Edit Details
            </Button>
          ) : (
            <ButtonWithLoader
              size="2"
              type="submit"
              disabled={disableForm}
              disabledAndLoading={mutation.isPending}
            >
              {editMode ? "Update" : "Confirm"} Adjustment
            </ButtonWithLoader>
          )}

          {editMode && disableForm ? (
            <DeletePartyAdjustBalanceAlertDialog
              idx={idx}
              afterDeleteSuccess={afterSuccess}
              open={deleteConfirmationDialogOpen}
              onOpenChange={setDeleteConfirmationDialogOpen}
            />
          ) : null}
        </DialogFooterBordered>
      </form>
    </Form>
  );
}

function DeletePartyAdjustBalanceAlertDialog({
  idx,
  open,
  onOpenChange,
  afterDeleteSuccess,
}: {
  idx: string;
  open: boolean;
  afterDeleteSuccess?: () => void;
  onOpenChange: React.Dispatch<React.SetStateAction<boolean>>;
}) {
  const deletePartyAdjustmentsMutation = useDeletePartyAdustments({
    onSuccess: () => {
      onOpenChange(false);
      afterDeleteSuccess?.();
    },
  });

  function initiateDelete() {
    deletePartyAdjustmentsMutation.mutate(idx);
  }

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogTrigger asChild>
        <Button
          size="2"
          iconStart={TrashIcon}
          intent="secondaryAccentBordered"
          className="order-first"
        >
          Delete
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContentBasic
        title="Delete Adjusted Balance"
        description="Are you sure you want to delete the Adjusted Balance for Nisha Gautam?"
      >
        <AlertDialogFooter>
          <AlertDialogCancel asChild>
            <Button size="2" intent="outline">
              No, Keep
            </Button>
          </AlertDialogCancel>

          <ButtonWithLoader
            size="2"
            intent="danger"
            onClick={initiateDelete}
            disabledAndLoading={deletePartyAdjustmentsMutation.isPending}
          >
            Yes, Delete
          </ButtonWithLoader>
        </AlertDialogFooter>
      </AlertDialogContentBasic>
    </AlertDialog>
  );
}

export { PartyAdjustBalanceForm, PartyAdjustBalanceDialogContent };

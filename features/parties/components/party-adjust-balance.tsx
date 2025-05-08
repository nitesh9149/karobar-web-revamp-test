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
import { InputWithCurrencyPrefix } from "@/components/input-with-currency-prefix";
import { Label } from "@/components/ui/label";
import {
  ButtonRadioGroup,
  ButtonRadioItem,
} from "@/components/ui/button-radio-group";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { BodyMd, BodySm } from "@/components/ui/typography";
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
import { useDecimalPlaceFormatter } from "@/hooks/use-decimal-place-formatter";
import { DatePicker, Input } from "@/components/ui/input";
import { coerceToDate } from "@/utils";

const { addBalance, reduceBalance } = TRANSACTION_TYPE;

function calculatePartyAdjustedBalance({
  partyBalance,
  adjustmentType,
  oldAdjustmentAmount,
  currentAdjustmentAmount,
}: {
  partyBalance: number;
  currentAdjustmentAmount: number;
  oldAdjustmentAmount: number;
  adjustmentType: PartyAdjustmentType;
}) {
  if (adjustmentType === addBalance) {
    return partyBalance - oldAdjustmentAmount + currentAdjustmentAmount;
  } else if (adjustmentType === reduceBalance) {
    return partyBalance + oldAdjustmentAmount - currentAdjustmentAmount;
  }
}

// function PartyAdjustBalanceDialogContentUpdated({
//   partyAdjustBalanceFormProps,
// }: {
//   partyAdjustBalanceFormProps: Omit<
//     PartyAdjustBalanceFormProps,
//     "disableFields"
//   >;
// }) {
//   const editMode = partyAdjustBalanceFormProps.editMode;
//   const [isEditingEnabled, setIsEditingEnabled] = useState(false);

//   let disableFields = false;
//   let dialogTitle = "Adjust Balance";

//   if (editMode) {
//     disableFields = isEditingEnabled;
//   }

//   return (
//     <DialogContentBordered title="Adjust Balance">
//       <PartyAdjustBalanceForm
//         {...partyAdjustBalanceFormProps}
//         disableFields={disableFields}
//         enableEditing={() => setIsEditingEnabled(true)}
//       />
//     </DialogContentBordered>
//   );
// }

function PartyAdjustBalanceDialogContent({
  hidden,
  children,
}: {
  hidden?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <DialogContentBordered title="Adjust Balance" hidden={hidden}>
      {children}
    </DialogContentBordered>
  );
}

type PartyAdjustBalanceFormValues = {
  asOfDate: Date;
  adjustmentType: PartyAdjustmentType;
  adjustmentAmount: string;
  remarks: string;
};

const partyAdjustBalanceSchema = z.object({
  asOfDate: z.date(),
  adjustmentType: z.union([z.literal(addBalance), z.literal(reduceBalance)]),
  adjustmentAmount: z.coerce
    .number()
    .gt(0, { message: "Please enter adjustment amount greater than zero" }),
  remarks: z.string().optional(),
});

interface PartyAdjustBalanceFormProps {
  editMode?: boolean;
  partyId: string;
  partyName?: string;
  partyBalance: number;
  className?: string;
  idx?: string;
  // disableFields: boolean;
  initialValues?: {
    remarks: string;
    adjustmentAmount: string;
    adjustmentType: PartyAdjustmentType;
    asOfDate: string | Date;
  };
  deleteConfirmationDialogOpen?: boolean;
  setDeleteConfirmationDialogOpen?: React.Dispatch<
    React.SetStateAction<boolean>
  >;
  afterSuccess: () => void;
  // enableEditing: () => void;
}

function PartyAdjustBalanceForm({
  editMode = false,
  partyId,
  partyBalance,
  className,
  afterSuccess,
  idx,
  partyName,
  initialValues,
  deleteConfirmationDialogOpen,
  setDeleteConfirmationDialogOpen,
}: PartyAdjustBalanceFormProps) {
  // isEditingEnabled will initially always be false for edit mode
  const [isEditingEnabled, setIsEditingEnabled] = useState(!editMode);
  const currencyFormatter = useCurrencyPositionFormatter();
  const decimalPlaceFormatter = useDecimalPlaceFormatter();

  const mutationOptions = { onSuccess: () => afterSuccess() };

  const updatePartyAdustmentMutation =
    useUpdatePartyAdjustments(mutationOptions);

  const createPartyAdjustmentsMutation =
    useCreatePartyAdjustments(mutationOptions);

  // Hook's can't be conditionally rendered So we will assign it's value conditionally
  const mutation = editMode
    ? updatePartyAdustmentMutation
    : createPartyAdjustmentsMutation;

  const form = useForm<PartyAdjustBalanceFormValues>({
    resolver: zodResolver(partyAdjustBalanceSchema),
    defaultValues: {
      asOfDate: coerceToDate(initialValues?.asOfDate, { fallback: true }),
      remarks: initialValues?.remarks ?? "",
      adjustmentAmount: initialValues?.adjustmentAmount
        ? String(decimalPlaceFormatter(initialValues.adjustmentAmount))
        : "",
      adjustmentType: initialValues?.adjustmentType ?? addBalance,
    },
  });

  const onSubmit = (values: PartyAdjustBalanceFormValues) => {
    const payload: Record<string, any> = {
      type: values.adjustmentType,
      party: partyId,
      note: values.remarks,
      date: values.asOfDate,
      total_amount: values.adjustmentAmount,
    };

    if (editMode) {
      // edit mode requires idx to update an entry So attach idx to payload
      payload.idx = idx;
    }
    mutation.mutate(payload);
  };

  const adjustmentType = form.watch("adjustmentType");
  const currentAdjustmentAmount = decimalPlaceFormatter(
    form.watch("adjustmentAmount"),
  );

  const oldAdjustmentAmount = decimalPlaceFormatter(
    initialValues?.adjustmentAmount ?? 0,
  );

  const adjustedBalance = calculatePartyAdjustedBalance({
    partyBalance,
    adjustmentType,
    oldAdjustmentAmount,
    currentAdjustmentAmount,
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className={className}>
        <DialogContentBorderedScrollableArea>
          <div className="space-y-6">
            {editMode ? null : (
              <FormField
                name="adjustmentType"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <Label>Adjustment Type</Label>
                    <ButtonRadioGroup
                      value={field.value}
                      onValueChange={(adjustmentType: PartyAdjustmentType) => {
                        form.setValue("adjustmentType", adjustmentType);
                      }}
                    >
                      <ButtonRadioItem
                        size="2"
                        value={addBalance}
                        intent={
                          field.value === addBalance
                            ? "primaryAccentBordered"
                            : "neutralAccent"
                        }
                      >
                        Add Balance
                      </ButtonRadioItem>
                      <ButtonRadioItem
                        size="2"
                        value={reduceBalance}
                        intent={
                          reduceBalance === field.value
                            ? "secondaryAccentBordered"
                            : "neutralAccent"
                        }
                      >
                        Reduce Balance
                      </ButtonRadioItem>
                    </ButtonRadioGroup>
                  </FormItem>
                )}
              />
            )}

            <div className="grid grid-cols-2 gap-6">
              <FormField
                name="adjustmentAmount"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Adjustment Amount</FormLabel>
                    <FormControl>
                      <InputWithCurrencyPrefix
                        intent="transparent"
                        disabled={!isEditingEnabled}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                name="asOfDate"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>As of Date</FormLabel>
                    <DatePicker
                      date={field.value}
                      disabled={!isEditingEnabled}
                      setDate={field.onChange}
                    />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              name="remarks"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Remarks</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      disabled={!isEditingEnabled}
                      intent="transparent"
                      maxLength="500"
                      placeholder="Enter remarks here..."
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {!!isEditingEnabled && (
              <div className="flex flex-col gap-y-3 p-6 bg-tertiary rounded-4">
                <div className="flex items-center justify-between">
                  <BodySm className="text-default-secondary">
                    Current Balance
                  </BodySm>
                  <BodySm className="font-medium text-default">
                    {currencyFormatter(partyBalance)}
                  </BodySm>
                </div>
                <div className="flex items-center justify-between">
                  <BodyMd className="font-normal text-default-secondary">
                    Adjusted Balance
                  </BodyMd>
                  <BodyMd className="font-medium">
                    {currencyFormatter(adjustedBalance)}
                  </BodyMd>
                </div>
              </div>
            )}
          </div>
        </DialogContentBorderedScrollableArea>
        <DialogFooterBordered
          className={editMode && !isEditingEnabled && "justify-between"}
        >
          {editMode && !isEditingEnabled ? null : (
            <DialogClose asChild>
              <Button size="2" intent="outline">
                Cancel
              </Button>
            </DialogClose>
          )}

          {!isEditingEnabled ? (
            <Button size="2" onClick={() => setIsEditingEnabled(true)}>
              Edit Details
            </Button>
          ) : (
            <ButtonWithLoader
              size="2"
              type="submit"
              intent={
                adjustmentType === TRANSACTION_TYPE.addBalance
                  ? "primary"
                  : "secondary"
              }
              disabled={!isEditingEnabled}
              disabledAndLoading={mutation.isPending}
            >
              {editMode ? "Update" : "Confirm"} Adjustment
            </ButtonWithLoader>
          )}

          {!isEditingEnabled ? (
            <DeletePartyAdjustBalanceAlertDialog
              idx={idx}
              partyName={partyName}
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
  partyName,
  open,
  onOpenChange,
  afterDeleteSuccess,
}: {
  idx: string;
  open: boolean;
  partyName: string;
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
        title="Delete Adjusted Balance?"
        description={`Are you sure you want to delete the Adjusted Balance for ${partyName}?`}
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

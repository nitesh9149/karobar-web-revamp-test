import React, { useState } from "react";
import { Button, ButtonWithLoader } from "@/components/ui/button";
import {
  DialogClose,
  DialogContentBordered,
  DialogContentBorderedScrollableArea,
  DialogFooterBordered,
} from "@/components/ui/dialog";
import { useForm, type Resolver } from "react-hook-form";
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
  useUpdatePartyAdjustments,
  useDeletePartyAdjustments,
} from "../queries-mutations";
import { TRANSACTION_TYPE } from "@/features/transaction/constants";
import { TrashIcon } from "@/components/icons";
import { PartyAdjustmentType } from "../types";
import { useDecimalPlaceFormatter } from "@/hooks/use-decimal-place-formatter";
import { DatePicker, Input } from "@/components/ui/input";
import { useTranslation } from "@/lib/next-i18next";
import {
  cn,
  coerceToDate,
  extractImageFiles,
  isCurrentBusinessArchived,
} from "@/utils";
import { MultiImageUploadWithDeletedImagesId } from "@/components/multi-image-upload";
import { formatISO } from "date-fns";
import { useIsTransactionDateLocked } from "@/hooks/use-staff-permission-check";
import { useRemoteFeatureEnabled } from "@/hooks/use-remote-feature-flag";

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
  }
  return partyBalance + oldAdjustmentAmount - currentAdjustmentAmount;
}

function PartyAdjustBalanceDialogContent({
  hidden,
  children,
}: {
  hidden?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <DialogContentBordered title="adjustBalance" hidden={hidden}>
      {children}
    </DialogContentBordered>
  );
}

type PartyAdjustBalanceFormValues = {
  asOfDate: Date;
  adjustmentType: PartyAdjustmentType;
  adjustmentAmount: string;
  remarks: string;
  imageData: {
    images?: File[];
    deletedImagesId?: string[];
  };
};

function usePartyAdjustBalanceSchema() {
  const { t } = useTranslation();
  return z.object({
    asOfDate: z.date(),
    adjustmentType: z.union([z.literal(addBalance), z.literal(reduceBalance)]),
    adjustmentAmount: z.coerce
      .number()
      .gt(0, { message: t("pleaseEnterAdjustmentAmtGtrThanZero") }),
    remarks: z.string().optional(),
    imageData: z.object({
      images: z.array(z.any()).optional(),
      deletedImagesId: z.array(z.any()).optional(),
    }),
  });
}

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
    imageData: {
      images?: File[];
      deletedImagesId?: string[];
    };
  };
  deleteConfirmationDialogOpen?: boolean;
  setDeleteConfirmationDialogOpen?: React.Dispatch<
    React.SetStateAction<boolean>
  >;
  afterSuccess: () => void;
  setHideDialogOnImagePreview?: React.Dispatch<React.SetStateAction<boolean>>;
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
  setHideDialogOnImagePreview,
}: PartyAdjustBalanceFormProps) {
  const { t } = useTranslation();
  // isEditingEnabled will initially always be false for edit mode
  const [isEditingEnabled, setIsEditingEnabled] = useState(!editMode);
  const currencyFormatter = useCurrencyPositionFormatter();
  const decimalPlaceFormatter = useDecimalPlaceFormatter();
  const isTransactionDateLocked = useIsTransactionDateLocked();

  const mutationOptions = { onSuccess: () => afterSuccess() };

  const updatePartyAdustmentMutation =
    useUpdatePartyAdjustments(mutationOptions);

  const createPartyAdjustmentsMutation =
    useCreatePartyAdjustments(mutationOptions);

  // Hook's can't be conditionally rendered So we will assign it's value conditionally
  const mutation = editMode
    ? updatePartyAdustmentMutation
    : createPartyAdjustmentsMutation;

  const partyAdjustBalanceSchema = usePartyAdjustBalanceSchema();

  console.log("initial values: ", initialValues);

  const form = useForm<PartyAdjustBalanceFormValues>({
    // the schema coerces adjustmentAmount to a number, so its output type
    // differs from the form values; pin the resolver to the form values type
    resolver: zodResolver(
      partyAdjustBalanceSchema,
    ) as Resolver<PartyAdjustBalanceFormValues>,
    defaultValues: {
      asOfDate: coerceToDate(initialValues?.asOfDate, { fallback: true }),
      remarks: initialValues?.remarks ?? "",
      adjustmentAmount: initialValues?.adjustmentAmount
        ? String(decimalPlaceFormatter(+initialValues.adjustmentAmount))
        : "",
      adjustmentType: initialValues?.adjustmentType ?? addBalance,
      imageData: {
        images: initialValues?.imageData?.images ?? [],
        deletedImagesId: initialValues?.imageData?.deletedImagesId ?? [],
      },
    },
  });

  const onSubmit = (values: PartyAdjustBalanceFormValues) => {
    // Guard: if the form is currently in non-editable (view) mode, do nothing
    if (!isEditingEnabled) return;

    const formData = new FormData();
    const imgFiles = extractImageFiles(values.imageData?.images ?? []);

    for (const imgFile of imgFiles) {
      formData.append("images", imgFile);
    }

    for (const deletedImageId of values.imageData?.deletedImagesId ?? []) {
      formData.append("deleted_images", deletedImageId);
    }

    formData.append("party", partyId);
    formData.append("note", values.remarks ?? "");
    formData.append(
      "date",
      values.asOfDate ? formatISO(new Date(values.asOfDate)) : "",
    );
    formData.append("total_amount", String(values.adjustmentAmount));

    if (editMode) {
      // edit mode requires idx to update an entry. Type is not editable.
      mutation.mutate({ idx, formData } as any);
    } else {
      formData.append("type", values.adjustmentType);
      mutation.mutate(formData as any);
    }
  };

  const adjustmentType = form.watch("adjustmentType");

  const watchedImages = form.watch("imageData.images") ?? [];

  // New photos need the photo_in_adjust_balance remote flag; photos already
  // saved on an adjustment always stay visible.
  const isPhotoEnabled = useRemoteFeatureEnabled("photo_in_adjust_balance");
  const showImageField =
    watchedImages.length > 0 || (isPhotoEnabled && isEditingEnabled);

  const currentAdjustmentAmount = decimalPlaceFormatter(
    Number(form.watch("adjustmentAmount") ?? 0),
  );

  const oldAdjustmentAmount = decimalPlaceFormatter(
    Number(initialValues?.adjustmentAmount ?? 0),
  );

  const adjustedBalance = calculatePartyAdjustedBalance({
    partyBalance,
    adjustmentType,
    oldAdjustmentAmount,
    currentAdjustmentAmount,
  });

  const balanceClassName = (amount: number) => {
    if (amount === 0) return "text-default";
    return amount < 0 ? "text-error-hover" : "text-primary-hover";
  };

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
                    <Label>{t("adjustmentType")}</Label>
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
                        {t("addBalance")}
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
                        {t("reduceBalance")}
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
                    <FormLabel>{t("adjustmentAmount")}</FormLabel>
                    {/* <FormLabel>Amount</FormLabel> */}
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
                    <FormLabel>{t("asOfDate")}</FormLabel>
                    <DatePicker
                      date={field.value}
                      disabled={!isEditingEnabled}
                      setDate={field.onChange}
                      notPermittedToUse={isTransactionDateLocked}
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
                  <FormLabel>{t("remarks")}</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      maxLength={500}
                      disabled={!isEditingEnabled}
                      intent="transparent"
                      placeholder={`${t("enterRemarks")}...`}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {showImageField && (
              <FormField
                control={form.control}
                name="imageData"
                render={({ field: { value, onChange } }) => (
                  <FormItem>
                    <Label>{t("attachImages")}</Label>
                    <MultiImageUploadWithDeletedImagesId
                      disabled={!isEditingEnabled}
                      imageCount={3}
                      value={value}
                      onChange={onChange}
                      onOpen={() => setHideDialogOnImagePreview?.(true)}
                      onClose={() => setHideDialogOnImagePreview?.(false)}
                    />
                  </FormItem>
                )}
              />
            )}

            {!!isEditingEnabled && (
              <div className="flex flex-col gap-y-3 p-6 bg-tertiary rounded-4">
                <div className="flex items-center justify-between">
                  <BodySm className="text-default-secondary">
                    {t("currentBalance")}
                  </BodySm>
                  <BodySm
                    className={cn(
                      "font-medium",
                      balanceClassName(partyBalance),
                    )}
                  >
                    {currencyFormatter(partyBalance)}
                  </BodySm>
                </div>
                <div className="flex items-center justify-between">
                  <BodyMd className="font-normal text-default-secondary">
                    {t("adjustedBalance")}
                  </BodyMd>
                  <BodyMd
                    className={cn(
                      "font-medium",
                      balanceClassName(adjustedBalance),
                    )}
                  >
                    {currencyFormatter(adjustedBalance)}
                  </BodyMd>
                </div>
              </div>
            )}
          </div>
        </DialogContentBorderedScrollableArea>
        {!isCurrentBusinessArchived() && (
          <DialogFooterBordered
            className={cn(editMode && !isEditingEnabled && "justify-between")}
          >
            {editMode && !isEditingEnabled ? null : (
              <DialogClose asChild>
                <Button size="2" intent="outline">
                  {t("cancel")}
                </Button>
              </DialogClose>
            )}

            {!isEditingEnabled ? (
              <Button size="2" onClick={() => setIsEditingEnabled(true)}>
                {t("editDetails")}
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
                {t(editMode ? "updateAdjustment" : "confirmAdjustment")}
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
        )}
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
  idx?: string;
  open?: boolean;
  partyName?: string;
  afterDeleteSuccess?: () => void;
  onOpenChange?: React.Dispatch<React.SetStateAction<boolean>>;
}) {
  const { t } = useTranslation();
  const deletePartyAdjustmentsMutation = useDeletePartyAdjustments({
    onSuccess: () => {
      onOpenChange?.(false);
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
          {t("delete")}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContentBasic
        title={`${t("deleteAdjustedBalance")}?`}
        description={`${t("deleteAdjustedBalanceConfirm", { partyName })}?`}
      >
        <AlertDialogFooter>
          <AlertDialogCancel asChild>
            <Button size="2" intent="outline">
              {t("noKeep")}
            </Button>
          </AlertDialogCancel>

          <ButtonWithLoader
            size="2"
            intent="danger"
            onClick={initiateDelete}
            disabledAndLoading={deletePartyAdjustmentsMutation.isPending}
          >
            {t("yesDelete")}
          </ButtonWithLoader>
        </AlertDialogFooter>
      </AlertDialogContentBasic>
    </AlertDialog>
  );
}

export { PartyAdjustBalanceForm, PartyAdjustBalanceDialogContent };

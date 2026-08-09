import {
  FilledEditIcon,
  FilledTrashIcon,
  PlusIcon,
  TrashIcon,
} from "@/components/icons";
import { Button, ButtonWithLoader } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DialogClose,
  DialogContentBordered,
  DialogContentBorderedScrollableArea,
  DialogFooterBordered,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { IconButton } from "@/components/ui/icon-button";
import {
  DatePicker,
  Input,
  InputwithIcons,
  PositiveDecimalInput,
  SearchInput,
} from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItemWithItemText,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/text-area";
import { BodyMd, BodySm, HeadingLg } from "@/components/ui/typography";
import { useToast } from "@/hooks/use-toast";
import {
  useAddReduceStock,
  useAllInventoryBatches,
  useDeleteItemTransaction,
  useInventorySerialNumbers,
  useReduceSerialNumber,
  useUpdateBatch,
} from "@/query-mutations/inventory";
import { convertToFloat, isCurrentBusinessArchived } from "@/utils";
import { zodResolver } from "@hookform/resolvers/zod";
import { Fragment, useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { z } from "zod";
import { useDebounce } from "@/hooks/use-debounce";
import { useQuantityFormatter } from "@/hooks/use-quantity-formatter";
import { useShallow } from "zustand/react/shallow";
import { UnitsInputWIthSelect } from "../add-item/low-stock-section";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContentBasic,
  AlertDialogFooter,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useBusinessStore } from "@/stores/business";
import { InputWithCurrencyPrefix } from "@/components/input-with-currency-prefix";
import {
  useIsTransactionDateLocked,
  useStaffPermissionCheck,
} from "@/hooks/use-staff-permission-check";

import mixpanel from "@/lib/mixpanel";
import { useTranslation } from "@/lib/next-i18next";
import { TRANSACTION_TYPE } from "@/features/transaction/constants";

function StockDialogContent({ title, children, ...props }) {
  const { t } = useTranslation();
  return (
    <DialogContentBordered
      className="max-w-[34rem]"
      title={t(title)}
      {...props}
    >
      {children}
    </DialogContentBordered>
  );
}

function SerialStockDialogContent({ title, children }) {
  const { t } = useTranslation();
  return (
    <DialogContentBordered className="max-w-[32rem]" title={t(title)}>
      {children}
    </DialogContentBordered>
  );
}

function useStockSchema() {
  const { t } = useTranslation();
  return z
    .object({
      quantity: z.any(),
      rate: z.coerce.number().optional(),
      date: z.date(),
      note: z.string().optional(),
    })

    .refine((val) => val.quantity?.stock > 0, {
      message: t("stockQuantityIsRequired"),
      path: ["quantity"],
    });
}

function StockForm({
  type,
  item,
  isEditMode = false,
  deleteConfirmationDialogOpen,
  setDeleteConfirmationDialogOpen,
  onClose,
  initialValues,
  onDeleteSuccess,
  ...props
}) {
  const { t } = useTranslation();
  const quantityFormatter = useQuantityFormatter();

  //for quantity related inputs, we access decimal places from inv settings
  const { inventorySettings } = useBusinessStore(
    useShallow((state) => ({
      inventorySettings: state.settings.inventorySettings,
    })),
  );

  const { toast } = useToast();
  const stockSchema = useStockSchema();
  const [disableField, setDisableField] = useState(isEditMode);

  const form = useForm({
    resolver: zodResolver(stockSchema),
    defaultValues: {
      quantity: {
        stock: initialValues?.quantity
          ? Number(initialValues.quantity ?? 0)
          : "",
        type: initialValues?.secondary_unit ? "secondary" : "primary",
      },
      rate: isEditMode
        ? Number(initialValues?.rate || 0)
        : type === "add"
          ? Number(item?.purchase_price) || 0
          : Number(item?.sales_price) || 0,
      date: initialValues?.date ? new Date(initialValues.date) : new Date(),
      note: initialValues?.note || "",
    },
  });

  const deleteTransactionMutation = useDeleteItemTransaction({
    itemId: item.idx,
    onSuccess: () => {
      onDeleteSuccess();
      toast({ title: t("transactionDeleted") });
    },
    onError: ({ response }) => {
      const message =
        response?.non_field_errors?.[0] ?? response?.field_errors?.[0];
      if (message) {
        toast({
          intent: "destructiveOutline",
          title: message || t("somethingWentWrong"),
        });
      }
    },
  });

  const addReduceMutation = useAddReduceStock({
    isEditMode,
    idx: item?.idx,
    onSuccess: () => {
      toast({
        intent: type === "add" ? "successOutline" : "destructiveOutline",
        title: t(
          `stock${
            isEditMode ? "Updated" : type === "add" ? "Added" : "Reduced"
          }`,
        ),
      });
      onClose();
    },
    onError: ({ response }) => {
      const errorObj = response?.data?.detail;
      for (let key of Object.keys(errorObj)) {
        form.setError(key, {
          type: "custom",
          message: errorObj[key][0],
        });
      }

      const message =
        errorObj?.non_field_errors?.[0] ??
        errorObj?.field_errors?.[0] ??
        errorObj?.detail;
      if (message) {
        toast({
          intent: "destructiveOutline",
          title: message || t("somethingWentWrong"),
        });
      }
    },
  });

  function onSubmit(values) {
    const { quantity, rate, note, date } = values;

    mixpanel.trackCreateItemTransaction({
      type: `${type}-stock`,
      quantity,
      rate,
    });

    const payload = {
      note,
      date,
      rate: convertToFloat(rate),
      quantity: Number(quantity?.stock ?? 0),
      type,
      secondary_unit: quantity?.type === "secondary",
    };

    if (isEditMode) {
      payload.id = initialValues.idx;
    }
    addReduceMutation.mutate(payload);
  }

  const watchQuantity = form.watch("quantity");
  const isQuantityDirty = "quantity" in form.formState.dirtyFields;
  const newStock =
    watchQuantity?.type === "secondary"
      ? Number(watchQuantity.stock) / Number(item?.conversion_rate ?? 1)
      : watchQuantity?.type === "primary"
        ? Number(watchQuantity.stock)
        : Number(watchQuantity);

  const transactionQuantity = initialValues?.secondary_unit
    ? Number(initialValues?.quantity) / Number(item?.conversion_rate)
    : (Number(initialValues?.quantity) ?? 0);

  const isPermissionEditStock = useStaffPermissionCheck("edit_adjustments");
  const isPermissionDeleteStock = useStaffPermissionCheck("delete_adjustments");
  const isTransactionDateLocked = useIsTransactionDateLocked();

  return (
    <Form {...form}>
      <form
        autoComplete="off"
        {...props}
        onSubmit={form.handleSubmit(onSubmit)}
      >
        <DialogContentBorderedScrollableArea>
          <div className="flex flex-col gap-y-6">
            <div className="space-y-2">
              <FormField
                control={form.control}
                name="quantity"
                render={({ field: { value, onChange, ...rest } }) => (
                  <FormItem>
                    <FormLabel>
                      {t(
                        isEditMode
                          ? "quantity"
                          : TRANSACTION_TYPE.addStock === type
                            ? "quantityToAdd"
                            : "quantityToReduce",
                      )}
                    </FormLabel>
                    {item?.primary_unit &&
                    item?.secondary_unit &&
                    !disableField ? (
                      <UnitsInputWIthSelect
                        decimalPlace={inventorySettings.decimalPlaces}
                        intent="transparent"
                        value={value}
                        onChange={onChange}
                        onInputChange={(val) =>
                          onChange({ ...value, stock: val })
                        }
                        onSelectChange={(val) => {
                          onChange({ ...value, type: val });
                          if (val === "secondary") {
                            //if the type is secondary use secondary_unit_Sales_price else sales or purchase_price divided by conversion_rate
                            const updateRate =
                              type === "add"
                                ? Number(item?.purchase_price) > 0
                                  ? Number(item.purchase_price) /
                                    Number(item?.conversion_rate || 1)
                                  : 0
                                : Number(item?.secondary_unit_sales_price) > 0
                                  ? Number(item.secondary_unit_sales_price)
                                  : Number(item?.sales_price) > 0
                                    ? Number(item.sales_price) /
                                      Number(item?.conversion_rate || 1)
                                    : 0;
                            form.setValue(
                              "rate",
                              parseFloat(updateRate.toFixed(2)),
                            );
                          } else {
                            form.setValue(
                              "rate",
                              type === "add"
                                ? Number(item?.purchase_price ?? 0)
                                : Number(item?.sales_price ?? 0),
                            );
                          }
                        }}
                        conversionRate={item?.conversion_rate || 1}
                        options={[
                          {
                            value: "primary",
                            label: item?.primary_unit_title,
                          },
                          {
                            value: "secondary",
                            label: item?.secondary_unit_title,
                          },
                        ]}
                        {...rest}
                      />
                    ) : (
                      <FormControl>
                        <PositiveDecimalInput
                          decimalPlace={inventorySettings.decimalPlaces}
                          intent="transparent"
                          disabled={disableField}
                          value={value.stock}
                          onChange={(val) => onChange({ ...value, stock: val })}
                          className={item?.primary_unit_title && "pr-16"}
                          endIcon={
                            disableField
                              ? initialValues?.unit_title
                              : item?.primary_unit_title
                          }
                          {...rest}
                        />
                      </FormControl>
                    )}
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="flex items-center justify-between">
                <p className="space-x-1">
                  <BodySm as="span">{t("currentStock")}:</BodySm>
                  <BodySm as="span" className="text-default font-medium">
                    {quantityFormatter(item?.net_quantity ?? 0)}{" "}
                    {item?.primary_unit_title}
                  </BodySm>
                </p>
                {!disableField && watchQuantity?.stock && isQuantityDirty && (
                  <p className="space-x-1">
                    <BodySm as="span">{t("newStock")}:</BodySm>
                    <BodySm as="span" className="text-default font-medium">
                      {type === "add"
                        ? isEditMode
                          ? quantityFormatter(
                              Number(item?.net_quantity ?? 0) -
                                transactionQuantity +
                                newStock,
                            )
                          : quantityFormatter(
                              Number(item?.net_quantity ?? 0) + newStock,
                            )
                        : isEditMode
                          ? quantityFormatter(
                              Number(item?.net_quantity ?? 0) +
                                transactionQuantity -
                                newStock,
                            )
                          : quantityFormatter(
                              Number(item?.net_quantity ?? 0) - newStock,
                            )}{" "}
                      {item?.primary_unit_title || ""}
                    </BodySm>
                  </p>
                )}
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="rate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      {t(type === "add" ? "purchasePrice" : "salesPrice")}
                    </FormLabel>
                    <FormControl>
                      <InputWithCurrencyPrefix
                        decimalPlace={2}
                        intent="transparent"
                        disabled={disableField}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                name="date"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("adjustedDate")}</FormLabel>
                    <DatePicker
                      date={field.value}
                      disabled={disableField}
                      setDate={field.onChange}
                      notPermittedToUse={isTransactionDateLocked}
                    />
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              name="note"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("remarks")}</FormLabel>
                  <FormControl>
                    <Input
                      intent="transparent"
                      disabled={disableField}
                      placeholder={`${t("enterRemarks")}...`}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </DialogContentBorderedScrollableArea>
        {!isCurrentBusinessArchived() && (
          <DialogFooterBordered>
            {disableField ? (
              <>
                {isPermissionDeleteStock && (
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
                      title={`${t(
                        type === "add"
                          ? "deleteAddedStock"
                          : "deleteReducedStock",
                      )}?`}
                      description={t(
                        type === "add"
                          ? "deleteAddedStockConfirm"
                          : "deleteReducedStockConfirm",
                      )}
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
                          onClick={() =>
                            deleteTransactionMutation.mutate(initialValues.idx)
                          }
                          disabledAndLoading={
                            deleteTransactionMutation.isPending
                          }
                        >
                          {t("yesDelete")}
                        </ButtonWithLoader>
                      </AlertDialogFooter>
                    </AlertDialogContentBasic>
                  </AlertDialog>
                )}
                {isPermissionEditStock && (
                  <Button
                    iconStart={FilledEditIcon}
                    onClick={() => setDisableField(false)}
                  >
                    {t("editStock")}
                  </Button>
                )}
              </>
            ) : (
              <>
                <DialogClose asChild>
                  <Button intent="outline">{t("cancel")}</Button>
                </DialogClose>
                <ButtonWithLoader
                  disabledAndLoading={addReduceMutation.isPending}
                  type="submit"
                  className="capitalize"
                  intent={type === "reduce" ? "secondary" : "primary"}
                >
                  {t(isEditMode ? "update" : `${type}Stock`)}
                </ButtonWithLoader>
              </>
            )}
          </DialogFooterBordered>
        )}
      </form>
    </Form>
  );
}

//to get current stock at that point in time
function getCurrentStock({
  netQuantity = 0,
  quantity = 0,
  conversionRate = 1,
  isSecondaryUnit = false,
}) {
  const totalChange = isSecondaryUnit
    ? Number(quantity) / Number(conversionRate)
    : Number(quantity);
  return Number(netQuantity - totalChange);
}

function useBatchStockSchema(type) {
  const { t } = useTranslation();
  return z.object({
    batchName: z.string().min(1, { message: t("batchNoIsRequired") }),
    quantity: z.coerce
      .number({ invalid_type_error: t("quantityMustBeValidNo") })
      .min(1, { message: t("quantityIsRequired") }),
    ...(type === "add"
      ? {
          purchasePrice: z.coerce
            .number({
              invalid_type_error: t("purchasePriceMustBeValidNo"),
            })
            .min(1, { message: t("purchasePriceIsRequired") }),
        }
      : {
          salesPrice: z.coerce
            .number({
              invalid_type_error: t("salesPriceMustBeValidNo"),
            })
            .min(1, { message: t("salesPriceIsRequired") }),
        }),
    description: z.string().optional(),
  });
}

function BatchStockForm({ type, onClose, itemId, currentStock, ...props }) {
  const { toast } = useToast();
  const batchStockSchema = useBatchStockSchema(type);

  const form = useForm({
    resolver: zodResolver(batchStockSchema),
    defaultValues: {
      quantity: "0",
      purchasePrice: "0",
      salesPrice: "0",
      description: "",
    },
  });

  const updateBatchMutation = useUpdateBatch({
    id: "9jDibgurHYNcCWCpRHxdEF",
    itemId,
    onSuccess: () => {
      toast({ title: t(`stock${type === "add" ? "Added" : "Reduced"}`) });
      onClose();
    },

    onError: ({ response }) => {
      const errorObj = response?.data?.detail;
      const message =
        errorObj?.non_field_errors?.[0] ?? errorObj?.field_errors?.[0];
      if (message) {
        toast({
          intent: "destructiveOutline",
          title: message || t("somethingWentWrong"),
        });
      }
    },
  });

  function onSubmit(values) {
    const { quantity, description, salesPrice, purchasePrice } = values;
    const updatedQuantity =
      type === "add"
        ? quantity + parseInt(currentStock)
        : currentStock - quantity;

    updateBatchMutation.mutate({
      opening_stock: updatedQuantity,
      description,
      sales_price: salesPrice,
      purchase_price: purchasePrice,
    });
  }

  const { data: batches, isLoading: isBatchesLoading } =
    useAllInventoryBatches(itemId);

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} {...props}>
        <DialogContentBorderedScrollableArea>
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                name="batchName"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("batchNo")}.</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger size="2" intent="transparent">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent sameAsTriggerWidth>
                        {batches?.length > 0 &&
                          batches.map(({ idx, name }) => (
                            <SelectItemWithItemText key={idx} value={idx}>
                              {name}
                            </SelectItemWithItemText>
                          ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                name="quantity"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("quantity")}</FormLabel>
                    <FormControl>
                      <InputwithIcons
                        intent="transparent"
                        endIcon="Box"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              {type === "add" ? (
                <FormField
                  name="purchasePrice"
                  control={form.control}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("purchasePrice")}</FormLabel>
                      <FormControl>
                        <InputwithIcons
                          intent="transparent"
                          endIcon="Box"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              ) : (
                <FormField
                  name="salesPrice"
                  control={form.control}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("salesPrice")}</FormLabel>
                      <FormControl>
                        <InputwithIcons
                          intent="transparent"
                          endIcon="Box"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}
            </div>
            <FormField
              name="description"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("description")}</FormLabel>
                  <FormControl>
                    <Textarea
                      intent="transparent"
                      placeholder={`${t("enterDescription")}...`}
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
            <Button intent="outline">{t("cancel")}</Button>
          </DialogClose>
          <ButtonWithLoader
            disabledAndLoading={updateBatchMutation.isPending}
            type="submit"
            className="capitalize"
            intent={type === "add" ? "primary" : "secondary"}
          >
            {t(`${type}Stock`)}
          </ButtonWithLoader>
        </DialogFooterBordered>
      </form>
    </Form>
  );
}

function SerialAddStock({ className }) {
  const currentStock = 7;
  const [addManually, setAddManually] = useState(false);

  const form = useForm({
    defaultValues: { serialNumbers: [{ serialNo: "" }] },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "serialNumbers",
  });

  function onSubmit(values) {
    console.log({ values });
  }

  return (
    <div className={className}>
      {!addManually ? (
        <div className="flex pb-6 flex-col items-center">
          <figure className="w-[226px] aspect-square "></figure>
          <div className="text-center space-y-1.5">
            <HeadingLg>{t("readyToAddProducts")}?</HeadingLg>
            <BodyMd>{t("youCanDoItTypingManually")}.</BodyMd>
          </div>
          <div className="mt-6 flex gap-x-3 justify-center">
            <Button size="2" intent="outline">
              {t("cancel")}
            </Button>
            <Button
              size="2"
              iconStart={PlusIcon}
              onClick={() => setAddManually(true)}
            >
              {t("addManually")}
            </Button>
          </div>
        </div>
      ) : (
        <div>
          <div className="mb-4 rounded-4 px-4 py-3 space-y-4 bg-tertiary">
            <div className="flex items-center justify-between">
              <BodyMd className="text-default-secondary">
                {t("currentStock")}
              </BodyMd>
              <BodyMd className="font-medium">{currentStock} Pcs</BodyMd>
            </div>
            {currentStock !== currentStock + fields.length && (
              <div className="flex items-center justify-between">
                <BodyMd className="text-default-secondary">
                  {t("newStock")}
                </BodyMd>
                <BodyMd className="text-primary font-medium">
                  {currentStock + fields.length} Pcs
                </BodyMd>
              </div>
            )}
          </div>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)}>
              <DialogContentBorderedScrollableArea>
                <div className="space-y-4">
                  {fields.map((field, index) => (
                    <FormField
                      key={field.id}
                      control={form.control}
                      rules={{ required: t("serialNumberIsRequired") }}
                      name={`serialNumbers[${index}].serialNo`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel hidden>
                            {t("serialNo")} {index + 1}
                          </FormLabel>
                          <div className="flex gap-2">
                            <div className="flex-grow">
                              <FormControl>
                                <Input
                                  intent="transparent"
                                  placeholder={t("enterSerialNumber")}
                                  {...field}
                                />
                              </FormControl>
                              <FormMessage className="mt-1" />
                            </div>
                            <IconButton
                              intent="neutralOutline"
                              label="Delete Serial Number"
                              className="bg-transparent flex-shrink-0 size-11 p-3 text-icon-error hover:text-icon-error"
                              onClick={() => remove(index)}
                            >
                              <TrashIcon />
                            </IconButton>
                          </div>
                        </FormItem>
                      )}
                    />
                  ))}
                  <Button
                    type="button"
                    intent="plain"
                    iconStart={PlusIcon}
                    onClick={() => append({ serialNo: "" })}
                  >
                    {t("addMoreSerialNo")}
                  </Button>
                </div>
              </DialogContentBorderedScrollableArea>
              <DialogFooterBordered>
                <DialogClose asChild>
                  <Button intent="outline">{t("cancel")}</Button>
                </DialogClose>
                <Button type="submit">{t("addStock")}</Button>
              </DialogFooterBordered>
            </form>
          </Form>
        </div>
      )}
    </div>
  );
}

function SerialReduceStock({ className, item, onClose }) {
  const { toast } = useToast();
  const { t } = useTranslation();
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search);

  const { data: serialNums, isLoading } = useInventorySerialNumbers({
    search: debouncedSearch,
    item: item?.idx,
  });

  const [reduceNums, setReduceNums] = useState([]);
  const reduceSerialNumberMutation = useReduceSerialNumber({
    id: item?.idx,
    onSuccess: () => {
      toast({
        intent: "destructiveOutline",
        title: t("stockReduced"),
      });
      onClose();
    },
    onError: ({ response }) => {
      const message =
        response?.non_field_errors?.[0] ?? response?.field_errors?.[0];

      if (message) {
        toast({
          intent: "destructiveOutline",
          title: message || t("somethingWentWrong"),
        });
      }
    },
  });

  function onsubmit(e) {
    e.preventDefault();
    reduceSerialNumberMutation.mutate({ serial_number_idxs: reduceNums });
  }

  return (
    <form onSubmit={onsubmit} className={className}>
      <div className="flex bg-tertiary rounded-4 px-4 py-3 items-center justify-between">
        <BodyMd className="text-default-secondary">{t("currentStock")}</BodyMd>
        <BodyMd className="font-medium">7 Pcs</BodyMd>
      </div>
      <div className="mt-4">
        {!debouncedSearch && serialNums?.count < 1 ? (
          <div className="pt-10 px-6 rounded-5 border border-soft pb-16">
            <figure className="w-[226px] aspect-square mx-auto"></figure>
            <div className="space-y-1.5 text-center">
              <HeadingLg>{t("noStockAvailable")}</HeadingLg>
              <BodyMd className="text-default-secondary">
                {t("beforeReducingStockEnsureItemsInInventory")}.
              </BodyMd>
            </div>
            <div className="mt-4 flex items-center justify-center gap-x-3 ">
              <Button size="2" iconStart={PlusIcon}>
                {t("addStock")}
              </Button>
              <DialogClose>
                <Button size="2" intent="outline">
                  {t("close")}
                </Button>
              </DialogClose>
            </div>
          </div>
        ) : (
          <Fragment>
            <SearchInput
              value={search}
              onValueChange={setSearch}
              className="bg-transparent"
              placeholder={`${t("searchItems")}...`}
            />
            <div className="mt-4">
              {serialNums?.count > 0 ? (
                <ul className="max-h-[300px] scrollbar-thin overflow-y-auto p-2 rounded-4 border-soft border bg-secondary">
                  {serialNums?.results?.map(({ idx, number }) => (
                    <li
                      key={idx}
                      className="hover:bg-surface px-3 py-4 rounded-3"
                    >
                      <Label className="flex items-center gap-x-2">
                        <Checkbox
                          checked={reduceNums.includes(idx)}
                          onCheckedChange={(checked) => {
                            return checked
                              ? setReduceNums([...reduceNums, idx])
                              : setReduceNums(
                                  reduceNums.filter((num) => num !== idx),
                                );
                          }}
                        />
                        {number}
                      </Label>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="py-6 rounded-5 border border-soft">
                  <div className="space-y-1.5 text-center">
                    <figure className="w-[226px] aspect-square mx-auto"></figure>
                    <HeadingLg>{t("noSerialNumberFound")}!</HeadingLg>
                    <BodyMd className="text-default-secondary">
                      {t("searchDiffSerialNumber")}
                    </BodyMd>
                  </div>
                </div>
              )}
            </div>
            <DialogFooterBordered>
              <DialogClose asChild>
                <Button intent="outline">{t("cancel")}</Button>
              </DialogClose>
              <ButtonWithLoader
                type="submit"
                intent="secondary"
                disabledAndLoading={reduceSerialNumberMutation.isPending}
              >
                {t("reduceStock")}
              </ButtonWithLoader>
            </DialogFooterBordered>
          </Fragment>
        )}
      </div>
    </form>
  );
}

const itemListSerialNo = [
  "UIQBH21200001000",
  "EESBH21200001088",
  "TTABH21200001099",
  "LKJBH21200001000",
  "PROBH21200001044",
  "NNBBH21200001033",
  "M01BH21200001016",
];

export {
  SerialStockDialogContent,
  StockDialogContent,
  StockForm,
  BatchStockForm,
  SerialAddStock,
  SerialReduceStock,
};

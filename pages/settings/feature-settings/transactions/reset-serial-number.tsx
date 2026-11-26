import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContentBasic,
  AlertDialogFooter,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button, ButtonWithLoader } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Page, PageHeader } from "@/components/ui/page";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { BodySm } from "@/components/ui/typography";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useSerialNumbers,
  useUpdatePrefix,
} from "@/features/transaction/queries-mutations";
import { useToast } from "@/hooks/use-toast";
import { SettingsLayoutWrapper } from "@/layouts/settings";
import { useTranslation } from "@/lib/next-i18next";
import { NextSeo } from "@/lib/next-seo";
import { cn } from "@/utils";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import { useBusinessStore } from "@/stores/business";
import { useShallow } from "zustand/react/shallow";
import {
  useRemoteHiddenTransactionTypes,
  withoutHiddenTransactionTypes,
} from "@/hooks/use-remote-hidden-transaction-types";

type PrefixNumber = {
  prefix: string;
  last_number: string;
};

type FormValues = {
  defaultCurrentSerialNumber: string;
  prefixNumbers: PrefixNumber[];
};

type SubmitPayload = {
  defaultCurrentSerialNumber: number;
  prefixNumbers: { prefix: string; last_number: number }[];
};

const buttonsList = [
  { label: "Sales", value: "sale" },
  { label: "Purchase", value: "purchase" },
  { label: "Sales Return", value: "sale-return" },
  { label: "Purchase Return", value: "purchase-return" },
  { label: "Quotation", value: "estimate" },
  { label: "Delivery Note", value: "delivery-note" },
  { label: "Sales Order", value: "sales-order" },
  { label: "Purchase Order", value: "purchase-order" },
  { label: "Payment In", value: "payment-in" },
  { label: "Payment Out", value: "payment-out" },
  { label: "Income", value: "income" },
  { label: "Expense", value: "expense" },
];

const ResetSerialNumber = () => {
  const isPermissionCreateSale = useStaffPermissionCheck("create_sale");
  const isPermissionCreatePurchase = useStaffPermissionCheck("create_purchase");
  const isPermissionCreateIncomeExpense = useStaffPermissionCheck(
    "create_income_expense",
  );

  const isPermissionEditSale = useStaffPermissionCheck("edit_sale");
  const isPermissionEditPurchase = useStaffPermissionCheck("edit_purchase");
  const isPermissionEditIncomeExpense = useStaffPermissionCheck(
    "edit_income_expense",
  );

  const hiddenTransactionTypes = useRemoteHiddenTransactionTypes();

  const filteredButtonsList = withoutHiddenTransactionTypes(
    buttonsList,
    hiddenTransactionTypes,
  ).filter((list) => {
    if (
      list.value === "sale" ||
      list.value === "sale-return" ||
      list.value === "payment-in" ||
      list.value === "estimate" ||
      list.value === "delivery-note" ||
      list.value === "sales-order"
    ) {
      return isPermissionCreateSale || isPermissionEditSale;
    } else if (
      list.value === "purchase" ||
      list.value === "purchase-return" ||
      list.value === "payment-out" ||
      list.value === "purchase-order"
    ) {
      return isPermissionCreatePurchase || isPermissionEditPurchase;
    } else if (list.value === "income" || list.value === "expense") {
      return isPermissionCreateIncomeExpense || isPermissionEditIncomeExpense;
    }
    return true;
  });
  const [activeButton, setActiveButton] = useState(
    filteredButtonsList[0]?.value,
  );
  const [openDialog, setOpenDialog] = useState(false);
  const onActiveChange = (value: string) => {
    setActiveButton(value);
  };
  const { t } = useTranslation();

  const { back } = useRouter();

  const { data: serialNumbers, isLoading: isLoadingSerialNumbers } =
    useSerialNumbers();

  const formSchema = z.object({
    defaultCurrentSerialNumber: z
      .string()
      .min(1, { message: t("serialNumberIsRequired") }),
    prefixNumbers: z.array(
      z.object({
        prefix: z.string(),
        last_number: z
          .string()
          .min(1, { message: t("serialNumberIsRequired") }),
      }),
    ),
  });

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      defaultCurrentSerialNumber: "",
      prefixNumbers: [],
    },
  });

  const { fields } = useFieldArray({
    name: "prefixNumbers",
    control: form.control,
  });

  // Reset form when serialNumbers or activeButton changes
  useEffect(() => {
    if (serialNumbers?.[activeButton]) {
      const serialNumbersWithPrefix = serialNumbers?.[activeButton].filter(
        (item: PrefixNumber) => item.prefix !== "",
      );
      const defaultSerialNumberObj = serialNumbers?.[activeButton].find(
        (item: PrefixNumber) => item.prefix === "",
      );
      form.reset({
        defaultCurrentSerialNumber: String(
          Number(defaultSerialNumberObj?.last_number || 0) + 1,
        ),
        prefixNumbers:
          serialNumbersWithPrefix.map((item: PrefixNumber) => ({
            prefix: item.prefix,
            last_number: String(Number(item.last_number) + 1),
          })) || [],
      });
    } else {
      form.reset({
        defaultCurrentSerialNumber: "1",
        prefixNumbers: [],
      });
    }
  }, [serialNumbers, activeButton, form]);

  const { toast } = useToast();

  const createOrUpdatePrefixMutation = useUpdatePrefix({
    onSuccess: () => {
      toast({
        title: t("serialNumberUpdatedSuccessfully"),
      });
      setOpenDialog(false);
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

  function onSubmit(values: FormValues) {
    const payloadValues: SubmitPayload = {
      defaultCurrentSerialNumber: Number(values.defaultCurrentSerialNumber) - 1,
      prefixNumbers: values.prefixNumbers.map((item) => ({
        prefix: item.prefix,
        last_number: Number(item.last_number) - 1,
      })),
    };

    const payload = [
      { prefix: "", last_number: payloadValues.defaultCurrentSerialNumber },
      ...payloadValues.prefixNumbers,
    ];

    createOrUpdatePrefixMutation.mutate({
      transaction_type: activeButton,
      values: payload,
    });
  }

  const handleSaveClick = () => {
    form.handleSubmit(() => {
      setOpenDialog(true);
    })();
  };

  const { transactionSettings } = useBusinessStore(
    useShallow((state) => ({
      transactionSettings: state.settings.transactionSettings,
    })),
  );

  const enableTransactionPrefixes =
    transactionSettings?.enableTransactionPrefixes;

  const isDirty = form.formState.isDirty;

  return (
    <>
      <NextSeo title="resetTransactionSerialNumber" />
      <Page>
        <section className="max-w-[620px] space-y-8">
          <PageHeader back title="resetTransactionSerialNumber" />

          <div className="space-y-2">
            <BodySm className="text-default font-medium">
              Select Transaction Type
            </BodySm>
            <div className="flex gap-3 p-1 flex-wrap">
              {isLoadingSerialNumbers
                ? // Skeleton loading state
                  Array.from({ length: 5 }).map((_, index) => (
                    <Skeleton key={index} className="h-9 w-24 rounded-4" />
                  ))
                : filteredButtonsList.map((list) => {
                    if (!list) return;
                    return (
                      <Button
                        size="2"
                        key={list?.value}
                        className="flex-shrink-0"
                        onClick={() => onActiveChange(list?.value)}
                        intent={
                          list?.value === activeButton
                            ? "primaryAccentBordered"
                            : "neutralAccent"
                        }
                      >
                        {list?.label}
                      </Button>
                    );
                  })}
            </div>
          </div>
          {filteredButtonsList.length > 0 && (
            <Form {...form}>
              <form
                className="space-y-8"
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSaveClick();
                }}
              >
                <FormField
                  control={form.control}
                  name="defaultCurrentSerialNumber"
                  render={({ field: { value, onChange } }) => (
                    <FormItem>
                      <FormLabel>{t("defaultCurrentSerialNumber")}</FormLabel>
                      <FormControl>
                        <Input
                          intent="transparent"
                          placeholder={t("enterCustomFieldName")}
                          value={value}
                          onChange={(e) => {
                            let newValue = e.target.value.replace(/[^\d]/g, "");
                            // Remove leading zeros to prevent 0 as value
                            newValue = newValue.replace(/^0+/, "");
                            if (newValue?.length <= 15) {
                              onChange(newValue);
                            }
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                {fields.length > 0 && enableTransactionPrefixes && (
                  <div className="space-y-1">
                    <BodySm className="text-default font-medium">
                      {t("currentPrefixSerialNumbers")}
                    </BodySm>
                    <ul className="space-y-2">
                      {fields.map((field, index) => (
                        <li key={field.id}>
                          <FormField
                            control={form.control}
                            name={`prefixNumbers.${index}.last_number`}
                            render={({ field: { value, onChange } }) => (
                              <FormItem>
                                <div className="relative">
                                  <Tooltip>
                                    <TooltipTrigger asChild>
                                      <div
                                        aria-hidden
                                        className={cn(
                                          "py-2 my-2 text-default absolute inset-y-0 px-3 flex items-center border-r border-border",
                                        )}
                                      >
                                        <span className="w-[45px] truncate">
                                          {field.prefix}
                                        </span>
                                      </div>
                                    </TooltipTrigger>
                                    <TooltipContent title={field.prefix} />
                                  </Tooltip>

                                  <FormControl>
                                    <Input
                                      className="pl-20"
                                      intent="transparent"
                                      value={value}
                                      onChange={(e) => {
                                        let newValue = e.target.value.replace(
                                          /[^\d]/g,
                                          "",
                                        );
                                        // Remove leading zeros to prevent 0 as value
                                        newValue = newValue.replace(/^0+/, "");
                                        if (newValue?.length <= 15) {
                                          onChange(newValue);
                                        }
                                      }}
                                    />
                                  </FormControl>
                                </div>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                <div className="flex gap-2">
                  <Button type="submit" disabled={!isDirty}>
                    {t("save")}
                  </Button>
                  <ConfirmResetDialog
                    onOpenChange={setOpenDialog}
                    open={openDialog}
                    isPending={createOrUpdatePrefixMutation.isPending}
                    onConfirm={() => form.handleSubmit(onSubmit)()}
                  />
                  <Button onClick={back} intent="outline">
                    {t("cancel")}
                  </Button>
                </div>
              </form>
            </Form>
          )}
        </section>
      </Page>
    </>
  );
};
const ConfirmResetDialog = ({ isPending, onOpenChange, open, onConfirm }) => {
  const { t } = useTranslation();
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContentBasic
        title={`${t("areYouSure")}`}
        description={`${t("resetSerialNumberConfirmationDescription")}`}
      >
        <AlertDialogFooter>
          <AlertDialogCancel asChild>
            <Button size="2" intent="outline">
              {t("cancel")}
            </Button>
          </AlertDialogCancel>
          <ButtonWithLoader
            autoFocus
            onClick={onConfirm}
            disabledAndLoading={isPending}
            size="2"
          >
            {t("yesContinue")}
          </ButtonWithLoader>
        </AlertDialogFooter>
      </AlertDialogContentBasic>
    </AlertDialog>
  );
};
SettingsLayoutWrapper(ResetSerialNumber);
export default ResetSerialNumber;

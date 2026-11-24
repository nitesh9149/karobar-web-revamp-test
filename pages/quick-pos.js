import {
  EditIcon,
  PlusIcon,
  ScanCodeIcon,
  TrashIconRed,
  WarningIcon,
} from "@/components/icons";
import {
  AddNewItemDialogContent,
  AddnewItemForm,
} from "@/components/sales/add-new-item-form";
import { ConfirmTransactionDialog } from "@/components/sales/confirm-transaction-diloag";
import {
  adjustNetQuantitiesItemsWithSecondaryUnit,
  combineBillingItems,
} from "@/components/sales/create-edit-invoice-form";
import ScanBarcodeDialog from "@/components/sales/scan-barcode-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardSeparator } from "@/components/ui/card";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import {
  Empty,
  EmptyDescription,
  EmptyFooter,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty-state";
import { IconButton } from "@/components/ui/icon-button";
import { SearchInput } from "@/components/ui/input";
import { Page, PageActions, PageHeader } from "@/components/ui/page";
import { Skeleton } from "@/components/ui/skeleton";
import { BodyLg, BodyMd } from "@/components/ui/typography";
import { AddDiscountDialog } from "@/features/quick-pos/components/add-discount-dialog";
import { AddTaxDialog } from "@/features/quick-pos/components/add-tax-dialog";
import { AdditionalChargesDialog } from "@/features/quick-pos/components/additional-charges-dialog";
import { BillingItemCard } from "@/features/quick-pos/components/billing-item-card";
import { CategoryFilterSection } from "@/features/quick-pos/components/category-filter";
import { ConfirmSaleDialog } from "@/features/quick-pos/components/confirm-sale-dialog";
import { SelectItemCard } from "@/features/quick-pos/components/select-item-card";
import { hasQuickPosItemTax } from "@/features/quick-pos/billing-item-utils";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { useDebounce } from "@/hooks/use-debounce";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import { useUserCountry } from "@/hooks/use-user-country";
import { useItemWiseTaxEnabled } from "@/hooks/use-item-wise-tax-enabled";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import mixpanel from "@/lib/mixpanel";
import { useTranslation } from "@/lib/next-i18next";
import {
  useAllInventoryCategories,
  useInfiniteInventoryList,
} from "@/query-mutations/inventory";
import { useUpdateInventorySettings } from "@/query-mutations/inventory-settings";
import { useBusinessStore } from "@/stores/business";
import { useToast } from "@/hooks/use-toast";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { useInView } from "react-intersection-observer";
import { useShallow } from "zustand/react/shallow";

const defaultValues = {
  billingItems: [],
  discount: {},
  tax: {},
  charges: [],
};
export default function QuickPosPage() {
  const containerRef = useRef();
  const { t } = useTranslation();
  const [searchTerm, setSearchTerm] = useState("");
  const [activeButton, setActiveButton] = useState("all");

  const { inventorySettings } = useBusinessStore(
    useShallow((state) => ({
      inventorySettings: state.settings.inventorySettings,
    })),
  );

  const enableBarcodeScan = inventorySettings?.enableBarcodeScan ?? false;

  const { ref, inView } = useInView({
    rootMargin: "0px 0px 100px 0px",
    root: containerRef.current,
  });

  const { data: categories } = useAllInventoryCategories();

  const defaultCategory = categories?.find((category) => {
    return (
      category?.name?.toLowerCase().trim().split(" ").join("") === "general"
    );
  });

  const debouncedSearch = useDebounce(searchTerm);

  const { data, isLoading, fetchNextPage, isFetchingNextPage, hasNextPage } =
    useInfiniteInventoryList({
      page_size: 15,
      category: activeButton === "all" ? "" : activeButton,
      search: debouncedSearch,
      ordering: "-created_on",
    });
  const itemsList = data?.pages.flatMap((page) => page.results);

  const form = useForm({
    defaultValues: defaultValues,
  });
  const { setValue } = form;
  const { fields, append, update, remove } = useFieldArray({
    name: "billingItems",
    control: form.control,
  });

  useEffect(() => {
    if (hasNextPage && inView) {
      fetchNextPage();
    }
  }, [fetchNextPage, hasNextPage, inView]);

  const isPermissionCreateItem = useStaffPermissionCheck("create_item");

  return (
    <Page className="flex md:p-0 p-0">
      <section className="space-y-6 w-full p-4 md:p-6 border-r border-border">
        <PageHeader title="quickPOS">
          <PageActions>
            <SearchInput
              size="slim"
              value={searchTerm}
              onValueChange={setSearchTerm}
              placeholder={`${t("searchItems")}...`}
            />
            {isPermissionCreateItem && (
              <AddNewItemDialog defaultCategory={defaultCategory}>
                <Button size="2" iconStart={PlusIcon} intent="outline">
                  {t("addNewItem")}
                </Button>
              </AddNewItemDialog>
            )}
            {enableBarcodeScan && (
              <ScanBarcodeDialog invoiceForm={form} isQuickPos={true}>
                <Button
                  iconStart={ScanCodeIcon}
                  intent="primaryAccentBordered"
                  size="2"
                >
                  {t("scanCode")}
                </Button>
              </ScanBarcodeDialog>
            )}
          </PageActions>
        </PageHeader>
        <CategoryFilterSection
          categories={categories}
          activeButton={activeButton}
          setActiveButton={setActiveButton}
        />
        {itemsList?.length || isLoading ? (
          <div
            ref={containerRef}
            className="grid grid-cols-[repeat(auto-fit,minmax(248px,1fr))] gap-3 max-h-[calc(100dvh-248px)] overflow-y-auto scrollbar-thin [scrollbar-gutter:stable]"
          >
            {isLoading
              ? [...Array(12).keys()].map((id) => (
                  <BillingItemSkeleton key={id} />
                ))
              : itemsList?.map((item) => (
                  <SelectItemCard
                    key={item?.idx}
                    item={item}
                    fields={fields}
                    append={append}
                    remove={remove}
                    update={update}
                    setValue={setValue}
                  />
                ))}
            {isFetchingNextPage && (
              <>
                <BillingItemSkeleton />
                <BillingItemSkeleton />
                <BillingItemSkeleton />
              </>
            )}
            <div ref={ref} />
          </div>
        ) : (
          <ItemsEmptyView />
        )}
      </section>
      <BillingItemsSection
        form={form}
        setValue={setValue}
        billingItems={fields}
        remove={remove}
        update={update}
      />
    </Page>
  );
}

const BillingItemsSection = ({
  form,
  billingItems,
  setValue,
  remove,
  update,
}) => {
  const [openConfirmSale, setOpenConfirmSale] = useState(false);
  const [openConfirmSaleItems, setOpenConfirmSaleItems] = useState(false);
  const { t } = useTranslation();
  const { toast } = useToast();
  const userCountry = useUserCountry();
  const discountPercent = form.watch("discount").discountPercent || 0;
  const discountAmount = form.watch("discount").discountAmount || 0;
  const taxAmount = form.watch("tax").taxAmount || 0;
  const taxPercentage = form.watch("tax").taxPercent;
  const charges = form.watch("charges");
  const subtotal = billingItems?.reduce(
    (total, curr) => total + Number(curr.totalAmount),
    0,
  );
  const chargesTotal = charges?.reduce(
    (total, curr) => total + Number(curr.charge),
    0,
  );

  const { transactionSettings, inventorySettings, updateInventorySettings } =
    useBusinessStore(
      useShallow((state) => ({
        transactionSettings: state.settings.transactionSettings,
        inventorySettings: state.settings.inventorySettings,
        updateInventorySettings: state.updateInventorySettings,
      })),
    );
  const { mutate } = useUpdateInventorySettings();

  const { taxRate } = useBusinessStore(
    useShallow((state) => {
      return {
        taxRate: state.settings.taxRate,
      };
    }),
  );

  const currencyFormatter = useCurrencyPositionFormatter();
  const itemWiseTax = useItemWiseTaxEnabled();

  // taxing the items and the whole sale at once double counts the tax, but it
  // is only ever a warning, the sale still saves
  const showBothTaxLevelsWarning =
    !!taxPercentage &&
    billingItems?.some((item) => hasQuickPosItemTax(item, itemWiseTax));

  function removeDiscount() {
    setValue("discount", {});
  }
  function removeTax() {
    setValue("tax", {});
  }
  function removeAdditionalCharges() {
    setValue("charges", []);
  }

  //if subtotal changes then only discount and tax caluclation and changes is done
  useEffect(() => {
    if (subtotal) {
      const discountAmount = Number(
        (subtotal * (Number(discountPercent) / 100)).toFixed(2),
      );
      if (discountPercent) {
        setValue("discount.discountAmount", discountAmount);
      }

      const discountedAmount = subtotal - discountAmount;

      const taxAmount = discountedAmount * (Number(taxPercentage) / 100);

      if (taxPercentage) {
        setValue("tax.taxAmount", Number(taxAmount.toFixed(2)));
      }
    } else {
      setValue("discount.discountAmount", 0);
      setValue("tax.taxAmount", 0);
    }
  }, [subtotal, setValue, taxPercentage]);

  // if discount changes then only tax calculation and changes is done
  useEffect(() => {
    if (subtotal) {
      const discountedAmount = subtotal - discountAmount;

      const taxAmount =
        discountPercent === 100
          ? 0
          : discountedAmount * (Number(taxPercentage) / 100);

      if (taxPercentage) {
        setValue("tax.taxAmount", Number(taxAmount.toFixed(2)));
      }
    } else {
      setValue("tax.taxAmount", 0);
    }
  }, [discountAmount, discountPercent, setValue, subtotal, taxPercentage]);

  useEffect(() => {
    if (billingItems.length == 0) {
      form.reset(defaultValues);
    }
  }, [billingItems.length, form]);

  const totalAmount =
    discountPercent === 100
      ? Number(chargesTotal.toFixed(2))
      : Number(
          (subtotal - discountAmount + taxAmount + chargesTotal).toFixed(2),
        );

  const disableContinueBilling = totalAmount === 0;

  const adjustedBillingItems =
    adjustNetQuantitiesItemsWithSecondaryUnit(billingItems);

  const billingItemsCombined = combineBillingItems(adjustedBillingItems);

  const billingItemsWithLowStock = billingItemsCombined.filter(
    (item) =>
      Number(
        (Number(item?.currentStock) - Number(item?.quantity)).toFixed(2),
      ) <= Number(Number(item?.lowStock).toFixed(2)) &&
      item?.itemType === "product",
  );

  const billingItemsOutOfStock = billingItemsCombined.filter(
    (item) =>
      item?.itemType === "product" &&
      Number(item?.quantity) > Number(item?.currentStock),
  );

  function handleSubmit(accepted) {
    setOpenConfirmSaleItems(false);
    if (inventorySettings.lowStockWarning) {
      mixpanel.trackInventorySettings({
        ["lowStockWarning"]: !accepted,
      });
      updateInventorySettings({
        ["lowStockWarning"]: !accepted,
      });
      mutate({
        meta: { ["low_stock_warning"]: !accepted },
      });
    }
    setOpenConfirmSale(true);
  }

  function handleContinueBilling() {
    // Out-of-stock takes precedence over the low-stock warning: block the sale
    // outright instead of asking the user to confirm.
    if (
      inventorySettings?.preventOutOfStockSale &&
      billingItemsOutOfStock.length > 0
    ) {
      toast({
        intent: "destructiveOutline",
        title: t("cannotCreateSalesInvoiceOutOfStock"),
      });
      return;
    }

    if (
      inventorySettings?.lowStockWarning &&
      billingItemsWithLowStock?.length > 0
    ) {
      setOpenConfirmSaleItems(true);
    } else {
      setOpenConfirmSale(true);
    }
  }

  return (
    <section className="bg-secondary h-[calc(100dvh-64px)] w-[432px] flex-shrink-0 flex flex-col gap-3 justify-between py-5 px-4">
      {billingItems?.length > 0 ? (
        <>
          <div className="flex flex-col gap-3 min-h-0 overflow-y-auto scrollbar-thin flex-grow">
            <div className="flex justify-between items-center sticky top-0 bg-secondary z-10 px-2 py-1">
              <BodyLg>
                {t("billingItems")} ({billingItems?.length})
              </BodyLg>
              <Button
                intent="none"
                onClick={() => remove()}
                className="p-0 text-error underline"
              >
                {t("clearItems")}
              </Button>
            </div>
            <ul className="space-y-3">
              {billingItems?.map((item, index) => (
                <li key={index}>
                  <BillingItemCard
                    item={item}
                    remove={remove}
                    update={update}
                    index={index}
                  />
                </li>
              ))}
            </ul>
          </div>
          <div className="flex flex-col gap-3">
            <Card>
              <CardBody className="gap-3">
                <div className="flex justify-between w-full">
                  <BodyMd className="text-default-secondary">
                    {t("subTotal")}
                  </BodyMd>
                  <BodyMd className="text-default">
                    {currencyFormatter(subtotal)}
                  </BodyMd>
                </div>
                {discountPercent > 0 && (
                  <div className="flex justify-between w-full">
                    <div className="flex items-center gap-1">
                      <BodyMd className="text-default-secondary">
                        {t("discount")}
                      </BodyMd>
                      <AddDiscountDialog
                        subtotal={subtotal}
                        key={discountAmount}
                        isEditMode={true}
                        discount={form.watch("discount")}
                        action={(data) => {
                          setValue("discount", data);
                        }}
                      >
                        <IconButton intent="ghost" size="1">
                          <EditIcon />
                        </IconButton>
                      </AddDiscountDialog>

                      <IconButton
                        size="1"
                        intent="ghost"
                        onClick={removeDiscount}
                      >
                        <TrashIconRed />
                      </IconButton>
                    </div>
                    <BodyMd className="text-default">
                      {currencyFormatter(discountAmount)}
                    </BodyMd>
                  </div>
                )}
                {taxPercentage && (
                  <div className="flex justify-between w-full">
                    <div className="flex items-center gap-1">
                      <BodyMd className="text-default-secondary">
                        {t("vat")} {Number(taxPercentage)}%
                      </BodyMd>
                      <AddTaxDialog
                        subtotal={subtotal}
                        discountAmount={discountAmount}
                        taxRate={taxRate}
                        isEditMode={true}
                        tax={form.watch("tax")}
                        removeField={() => {
                          removeTax();
                        }}
                        action={(data) => {
                          setValue("tax", data);
                        }}
                      >
                        <IconButton intent="ghost" size="1">
                          <EditIcon />
                        </IconButton>
                      </AddTaxDialog>

                      <IconButton onClick={removeTax} size="1" intent="ghost">
                        <TrashIconRed />
                      </IconButton>
                    </div>
                    <BodyMd className="text-default">
                      {currencyFormatter(taxAmount)}
                    </BodyMd>
                  </div>
                )}
                {charges?.length > 0 && (
                  <div className="flex justify-between w-full">
                    <div className="flex items-center gap-1">
                      <BodyMd className="text-default-secondary">
                        {t("additionalCharges")}({charges?.length})
                      </BodyMd>
                      <AdditionalChargesDialog
                        key={charges.length}
                        charges={charges}
                        isEditMode={true}
                        action={(data) => {
                          setValue("charges", data);
                        }}
                      >
                        <IconButton intent="ghost" size="1">
                          <EditIcon />
                        </IconButton>
                      </AdditionalChargesDialog>

                      <IconButton
                        size="1"
                        intent="ghost"
                        onClick={removeAdditionalCharges}
                      >
                        <TrashIconRed />
                      </IconButton>
                    </div>
                    <BodyMd className="text-default">
                      {currencyFormatter(chargesTotal)}
                    </BodyMd>
                  </div>
                )}
                <div className="flex flex-wrap gap-4 w-full">
                  {!discountPercent && (
                    <AddDiscountDialog
                      subtotal={subtotal}
                      action={(data) => {
                        setValue("discount", data);
                      }}
                    >
                      <Button
                        intent="plain"
                        iconStart={PlusIcon}
                        className="flex-shrink-0 p-0"
                      >
                        {t("discount")}
                      </Button>
                    </AddDiscountDialog>
                  )}
                  {!taxPercentage && (
                    <Button
                      iconStart={PlusIcon}
                      className="flex-shrink-0 p-0"
                      intent="plain"
                      onClick={() => {
                        const taxPercent = userCountry.defaultTaxRate;
                        const discountedAmount = subtotal - discountAmount;
                        const taxAmount =
                          discountedAmount * (Number(taxPercent) / 100);

                        setValue("tax", {
                          taxPercent: taxPercent,
                          taxAmount: Number(taxAmount.toFixed(2)),
                        });
                      }}
                    >
                      {t("tax")}
                    </Button>
                  )}
                  {charges?.length == 0 &&
                    transactionSettings.enableAdditionalCharges && (
                      <AdditionalChargesDialog
                        action={(data) => {
                          setValue("charges", data);
                        }}
                      >
                        <Button
                          intent="plain"
                          iconStart={PlusIcon}
                          className="flex-shrink-0 p-0"
                        >
                          {t("additionalCharges")}
                        </Button>
                      </AdditionalChargesDialog>
                    )}
                </div>
                <CardSeparator className="border-dashed" />
                <div className="flex justify-between w-full">
                  <BodyLg>{t("totalAmount")}</BodyLg>
                  <BodyLg className="text-primary">
                    {currencyFormatter(totalAmount)}
                  </BodyLg>
                </div>
              </CardBody>
            </Card>
            {showBothTaxLevelsWarning && (
              <div
                role="alert"
                className="flex items-start gap-2 p-3 rounded-4 bg-surface-orange text-14 text-orange-hover"
              >
                <span aria-hidden className="flex-shrink-0">
                  <WarningIcon />
                </span>
                <span>{t("bothTaxLevelsAppliedWarning")}</span>
              </div>
            )}
            <Button
              onClick={handleContinueBilling}
              disabled={disableContinueBilling}
              className="w-full"
            >
              {t("continueBilling")}
            </Button>
          </div>
          <ConfirmSaleDialog
            form={form}
            subtotal={subtotal}
            totalAmount={totalAmount}
            remove={remove}
            defaultValues={defaultValues}
            open={openConfirmSale}
            setOpen={setOpenConfirmSale}
          />
          <ConfirmTransactionDialog
            openConfirmSaleDialog={openConfirmSaleItems}
            setOpenConfirmSaleDialog={setOpenConfirmSaleItems}
            billingItemsWithLowStock={billingItemsWithLowStock}
            onSubmit={(accepted) => {
              handleSubmit(accepted);
            }}
          />
        </>
      ) : (
        <EmptyBillingItems />
      )}
    </section>
  );
};

const AddNewItemDialog = ({ children, defaultCategory }) => {
  const [showItemDialog, setShowItemDialog] = useState(false);
  return (
    <Dialog open={showItemDialog} onOpenChange={setShowItemDialog}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <AddNewItemDialogContent title="addNewItem">
        <AddnewItemForm
          initialvalues={{ category: defaultCategory }}
          onSuccessForm={() => {
            setShowItemDialog(false);
          }}
        />
      </AddNewItemDialogContent>
    </Dialog>
  );
};

function ItemsEmptyView() {
  const { t } = useTranslation();
  return (
    <Empty>
      <figure className="w-[226px] aspect-square  mx-auto relative">
        <Image
          fill
          className="object-cover"
          src="/img/empty-list.webp"
          alt="Image for Empty List"
        />
      </figure>
      <EmptyHeader>
        <EmptyTitle>{t("noItemsFound")}</EmptyTitle>
        <EmptyDescription>
          {t("youCanAddANewItemAndSelectItForBilling")}
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}
function EmptyBillingItems() {
  const { t } = useTranslation();
  return (
    <div className="h-full grid place-content-center">
      <Empty>
        <figure className="w-[226px] aspect-square  mx-auto relative">
          <Image
            fill
            className="object-cover"
            src="/img/empty-list.webp"
            alt="Image for Empty List"
          />
        </figure>
        <EmptyHeader>
          <EmptyTitle>{t("noBillingItems")}</EmptyTitle>
          <EmptyDescription>{t("selectItemsToRecordASale")}</EmptyDescription>
        </EmptyHeader>
      </Empty>
    </div>
  );
}
function BillingItemSkeleton() {
  return (
    <div className="border border-border rounded-4 p-4 flex flex-col justify-between gap-4 relative max-w-[300px]">
      <div className="flex flex-col gap-3">
        <Skeleton className="h-16 rounded-5 w-16" />

        <Skeleton className="h-2.5 w-1/2 rounded-5" />
        <Skeleton className="h-2.5 w-1/2 rounded-5" />
      </div>
      <Skeleton className="h-7 w-full rounded-5" />
    </div>
  );
}

DashboardLayoutWrapper(QuickPosPage);

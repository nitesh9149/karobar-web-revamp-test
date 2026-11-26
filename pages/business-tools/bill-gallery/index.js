import React, { useEffect, useRef, useState } from "react";
import { Page, PageHeader } from "@/components/ui/page";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import {
  DateRangeFilter,
  useDateRangeFilter,
} from "@/components/date-range-filter";
import {
  Select,
  SelectContent,
  SelectItemWithItemText,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import Image from "next/image";
import { BodySm } from "@/components/ui/typography";
import { EyeIcon } from "@/components/icons";
import {
  Dialog,
  DialogContentBordered,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useInfiniteBillGallery } from "@/query-mutations/bill-gallery";
import { Skeleton } from "@/components/ui/skeleton";
import { ReportsPartyCombobox } from "@/components/reports/party-statement/reports-party-combobox";
import { formatDateToISOWithTime } from "@/utils";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty-state";
import { GalleryBillDialogContent } from "@/components/sales/gallery-bill-preview";
import { useInView } from "react-intersection-observer";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import {
  useRemoteHiddenTransactionTypes,
  withoutHiddenTransactionTypes,
} from "@/hooks/use-remote-hidden-transaction-types";
import { useBusinessStore } from "@/stores/business";
import { useShallow } from "zustand/react/shallow";
import { useTranslation } from "@/lib/next-i18next";

const ALL_TRANSACTIONS = "all_transactions";

function BillGalleryPage() {
  const containerRef = useRef();
  const [party, setParty] = useState("");
  const [billType, setBillType] = useState(ALL_TRANSACTIONS);
  const [range, setRange] = useDateRangeFilter();
  const { t } = useTranslation();
  const [isIncomeExpenseOpen, setIncomeExpenseOpen] = useState(false);
  const [isSalesOpen, setSalesOpen] = useState(false);
  const [isPaymentOpen, setPaymentOpen] = useState(false);
  const transactionTypes = useTransactionTypes();

  const isPermissionViewPartyCustomer =
    useStaffPermissionCheck("view_customer");

  const isPermissionViewPartySupplier =
    useStaffPermissionCheck("view_supplier");

  const { ref, inView } = useInView({
    rootMargin: "0px 0px 200px 0px",
    root: containerRef.current,
  });

  const { data, isLoading, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useInfiniteBillGallery({
      party: party?.idx,
      page_size: 24,
      start_date: formatDateToISOWithTime(range.from),
      end_date: formatDateToISOWithTime(range.to, false),
      transaction_type: billType === ALL_TRANSACTIONS ? "" : billType,
    });

  const galleryCount = data?.pages?.[0]?.count ?? 0;
  const galleryList = data?.pages.flatMap((page) => page.results);

  const isInitialFetch =
    billType === ALL_TRANSACTIONS &&
    !isLoading &&
    !galleryList.length &&
    !party &&
    !range.from &&
    !range.to;

  useEffect(() => {
    if (hasNextPage && inView) {
      fetchNextPage();
    }
  }, [fetchNextPage, hasNextPage, inView]);

  return (
    <Page>
      <PageHeader
        title={`${t("billGallery")} ${galleryCount ? "(" + galleryCount + ")" : ""}`}
      />

      <div className="flex items-center gap-x-3 my-6">
        <Select value={billType} onValueChange={setBillType}>
          <SelectTrigger intent="outline">
            <SelectValue placeholder={t("billTypes")} />
          </SelectTrigger>
          <SelectContent className="p-1">
            {transactionTypes.map(({ label, value }) => (
              <SelectItemWithItemText key={value} value={value}>
                {label}
              </SelectItemWithItemText>
            ))}
          </SelectContent>
        </Select>

        {isPermissionViewPartyCustomer || isPermissionViewPartySupplier ? (
          <ReportsPartyCombobox
            className="w-[250px]"
            showPartyBalance={false}
            autoFocus={false}
            value={party}
            onChange={setParty}
          />
        ) : null}
        <DateRangeFilter selected={range} onSelect={setRange} />
      </div>

      {!isInitialFetch ? (
        isLoading || galleryList?.length ? (
          <section
            ref={containerRef}
            className="h-[calc(100vh-230px)] scrollbar-thin overflow-y-auto"
          >
            <ul className="grid gap-3 grid-cols-[repeat(auto-fit,_minmax(176px,_1fr))] md:grid-cols-4 xl:grid-cols-6">
              {isLoading
                ? [...Array(24).keys()].map((id) => (
                    <GallerySkeleton key={id} />
                  ))
                : galleryList?.map(({ idx, image }) => (
                    <li key={idx}>
                      <Dialog>
                        <DialogTrigger className="group overflow-hidden border rounded-4 border-soft w-full h-full relative aspect-[0.92/1]">
                          <Image
                            fill
                            alt=""
                            src={image}
                            className="object-cover"
                          />
                          <div className="transition flex items-center justify-center group-hover:opacity-100 opacity-0 absolute inset-0 bg-[#16161999]">
                            <BodySm className="text-white flex items-center flex-col gap-x-2">
                              <span>
                                <EyeIcon />
                              </span>
                              <span>{t("preview")}</span>
                            </BodySm>
                          </div>
                        </DialogTrigger>

                        <DialogContentBordered
                          title="billPreview"
                          hidden={
                            isIncomeExpenseOpen || isSalesOpen || isPaymentOpen
                          }
                          className="max-w-[700px]"
                        >
                          <GalleryBillDialogContent
                            idx={idx}
                            image={image}
                            isIncomeExpenseOpen={isIncomeExpenseOpen}
                            setIncomeExpenseOpen={setIncomeExpenseOpen}
                            isSalesOpen={isSalesOpen}
                            setSalesOpen={setSalesOpen}
                            isPaymentOpen={isPaymentOpen}
                            setPaymentOpen={setPaymentOpen}
                          />
                        </DialogContentBordered>
                      </Dialog>
                    </li>
                  ))}
              {isFetchingNextPage && (
                <>
                  <GallerySkeleton />
                  <GallerySkeleton />
                  <GallerySkeleton />
                  <GallerySkeleton />
                  <GallerySkeleton />
                  <GallerySkeleton />
                </>
              )}
            </ul>
            <div ref={ref} />
          </section>
        ) : (
          <EmptyGalleryState />
        )
      ) : (
        <InitialEmptyGalleryState />
      )}
    </Page>
  );
}

export default BillGalleryPage;

DashboardLayoutWrapper(BillGalleryPage);

function useTransactionTypes() {
  const hasViewSalePerm = useStaffPermissionCheck("view_sale");
  const hasViewAccountPerm = useStaffPermissionCheck("view_account");
  const hasViewPurchasePerm = useStaffPermissionCheck("view_purchase");
  const hasViewIncomeExpensePerm = useStaffPermissionCheck(
    "view_income_expense",
  );

  const { t } = useTranslation();

  const { business } = useBusinessStore(
    useShallow((state) => ({
      business: state.business,
    })),
  );

  const isPersonalFinance = business?.isPersonalFinance;

  const hiddenTransactionTypes = useRemoteHiddenTransactionTypes();

  return withoutHiddenTransactionTypes(
    [
      { label: t("allTransactions"), value: ALL_TRANSACTIONS },
      hasViewSalePerm && !isPersonalFinance
        ? { label: t("sales"), value: "sale" }
        : null,
      hasViewPurchasePerm && !isPersonalFinance
        ? { label: t("purchase"), value: "purchase" }
        : null,
      hasViewSalePerm ? { label: t("paymentIn"), value: "payment-in" } : null,
      hasViewPurchasePerm
        ? { label: t("paymentOut"), value: "payment-out" }
        : null,
      hasViewSalePerm && !isPersonalFinance
        ? { label: t("salesReturn"), value: "sale-return" }
        : null,
      hasViewPurchasePerm && !isPersonalFinance
        ? { label: t("purchaseReturn"), value: "purchase-return" }
        : null,
      hasViewSalePerm && !isPersonalFinance
        ? { label: t("quotation"), value: "estimate" }
        : null,
      hasViewSalePerm && !isPersonalFinance
        ? { label: t("deliveryNote"), value: "delivery-note" }
        : null,
      hasViewSalePerm && !isPersonalFinance
        ? { label: t("salesOrder"), value: "sales-order" }
        : null,
      hasViewPurchasePerm && !isPersonalFinance
        ? { label: t("purchaseOrder"), value: "purchase-order" }
        : null,
      hasViewIncomeExpensePerm
        ? { label: t("expense"), value: "expense" }
        : null,
      hasViewIncomeExpensePerm ? { label: t("income"), value: "income" } : null,
      hasViewAccountPerm ? { label: t("addMoney"), value: "add-money" } : null,
      hasViewAccountPerm
        ? { label: t("reduceMoney"), value: "reduce-money" }
        : null,
      hasViewAccountPerm
        ? { label: t("transferBalance"), value: "transfer-balance" }
        : null,
    ].filter(Boolean),
    hiddenTransactionTypes,
  );
}

function GallerySkeleton() {
  return (
    <li className="rounded-4 w-full h-[14rem] relative aspect-[0.92/1] overflow-hidden">
      <Skeleton className="w-full h-full" />
    </li>
  );
}

function InitialEmptyGalleryState() {
  const { t } = useTranslation();
  return (
    <section className="h-full grid place-content-center pt-20">
      <Empty className="max-w-[450px]">
        <div className="m-auto pb-6 flex justify-center">
          <Image
            className="w-[200px] h-[222px] object-contain"
            src="/img/empty-gallery.png"
            width={200}
            height={222}
            alt="empty gallery image"
          />
        </div>
        <EmptyHeader>
          <EmptyTitle className="font-semibold">{t("noBillsYet")}</EmptyTitle>
          <EmptyDescription>
            {t("organizeTransactionsByUploadingBills")}
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    </section>
  );
}

function EmptyGalleryState() {
  const { t } = useTranslation();
  return (
    <section className="h-full grid place-content-center pt-20">
      <Empty className="max-w-[450px]">
        <div className="m-auto pb-6 flex justify-center">
          <Image
            className="w-[200px] h-[222px] object-contain"
            src="/img/no-result-variant.png"
            width={200}
            height={222}
            alt="empty gallery image"
          />
        </div>
        <EmptyHeader>
          <EmptyTitle className="font-semibold">{t("noBillsFound")}</EmptyTitle>
        </EmptyHeader>
      </Empty>
    </section>
  );
}

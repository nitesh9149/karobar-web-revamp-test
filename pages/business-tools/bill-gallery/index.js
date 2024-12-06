import React, { useState } from "react";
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
import { DownloadIcon, EyeIcon } from "@/components/icons";
import {
  Dialog,
  DialogContentBase,
  DialogContentBordered,
  DialogContentBorderedScrollableArea,
  DialogFooterBordered,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useInfiniteBillGallery } from "@/query-mutations/bill-gallery";
import { Skeleton } from "@/components/ui/skeleton";
import { ReportsPartyCombobox } from "@/components/reports/party-statement/reports-party-combobox";
import { formatBackendDate } from "@/utils";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty-state";
import { GalleryBillDialogContent } from "@/components/sales/gallery-bill-preview";

const ALL_TRANSACTIONS = "all_transactions";

function BillGalleryPage() {
  const [billType, setBillType] = useState(ALL_TRANSACTIONS);
  const [party, setParty] = useState("");
  const [range, setRange] = useDateRangeFilter();
  const [isIcomeExpenseOpen, setIncomeExpenseOpen] = useState(false);

  const { data, isLoading } = useInfiniteBillGallery({
    transaction_type: billType === ALL_TRANSACTIONS ? "" : billType,
    party: party?.idx,
    start_date: formatBackendDate(range?.from),
    end_date: formatBackendDate(range?.to),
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
  return (
    <Page>
      <PageHeader
        title={`Bill Gallery ${galleryCount ? "(" + galleryCount + ")" : ""}`}
      />

      <div className="flex items-center gap-x-3 my-6">
        <Select value={billType} onValueChange={setBillType}>
          <SelectTrigger intent="outline">
            <SelectValue placeholder="Bill Types" />
          </SelectTrigger>
          <SelectContent className="p-1">
            {transactionTypes.map(({ label, value }) => (
              <SelectItemWithItemText key={value} value={value}>
                {label}
              </SelectItemWithItemText>
            ))}
          </SelectContent>
        </Select>
        <ReportsPartyCombobox
          className="w-[250px]"
          showPartyBalance={false}
          autoFocus={false}
          value={party}
          onChange={setParty}
        />
        <DateRangeFilter selected={range} onSelect={setRange} />
      </div>

      {!isInitialFetch ? (
        isLoading || galleryList?.length ? (
          <ul className="grid gap-3 grid-cols-[repeat(auto-fit,_minmax(176px,_1fr))] md:grid-cols-4 xl:grid-cols-6">
            {isLoading
              ? [...Array(12).keys()].map((id) => <GallerySkeleton key={id} />)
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
                            <span>Preview</span>
                          </BodySm>
                        </div>
                      </DialogTrigger>

                      <DialogContentBordered
                        hidden={isIcomeExpenseOpen}
                        title="Bill Preview"
                        className="max-w-[700px]"
                      >
                        <GalleryBillDialogContent
                          idx={idx}
                          image={image}
                          isIcomeExpenseOpen={isIcomeExpenseOpen}
                          setIncomeExpenseOpen={setIncomeExpenseOpen}
                        />
                      </DialogContentBordered>
                    </Dialog>
                  </li>
                ))}
          </ul>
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

const transactionTypes = [
  { label: "All Transactions", value: ALL_TRANSACTIONS },
  { label: "Sales", value: "sale" },
  { label: "Purchase", value: "purchase" },
  { label: "Payment In", value: "payment-in" },
  { label: "Payment Out", value: "payment-out" },
  { label: "Sales Return", value: "sale-return" },
  { label: "Purchase Return", value: "purchase-return" },
  { label: "Expense", value: "expense" },
  { label: "Income", value: "income" },
];

function GallerySkeleton() {
  return (
    <div className="rounded-4 w-full h-full relative aspect-[1/1] overflow-hidden">
      <Skeleton className="w-full h-full" />
    </div>
  );
}

function InitialEmptyGalleryState() {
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
          <EmptyTitle className="font-semibold">No Bills Yet!</EmptyTitle>
          <EmptyDescription>
            Start organizing your transactions by uploading bills and invoices.
            You can add a bill while creating transaction.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    </section>
  );
}

function EmptyGalleryState() {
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
          <EmptyTitle className="font-semibold">No Bills Found</EmptyTitle>
        </EmptyHeader>
      </Empty>
    </section>
  );
}

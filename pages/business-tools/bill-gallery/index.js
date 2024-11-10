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

const ALL_TRANSACTIONS = "all_transactions";

function BillGalleryPage() {
  const [billType, setBillType] = useState(ALL_TRANSACTIONS);
  const [party, setParty] = useState(undefined);
  const [range, setRange] = useDateRangeFilter();
  return (
    <Page>
      <PageHeader title="Bill Gallery (45)" />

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
        <Select value={party} onValueChange={setParty}>
          <SelectTrigger intent="outline">
            <SelectValue placeholder="Filter by Party" />
          </SelectTrigger>
          <SelectContent className="p-1">
            {transactionTypes.map(({ label, value }) => (
              <SelectItemWithItemText key={value} value={value}>
                {label}
              </SelectItemWithItemText>
            ))}
          </SelectContent>
        </Select>
        <DateRangeFilter selected={range} onSelect={setRange} />
      </div>

      <ul className="grid gap-3 grid-cols-[repeat(auto-fit,_minmax(176px,_1fr))]">
        {[...Array(20).keys()].map((id) => (
          <li key={id}>
            <Dialog>
              <DialogTrigger className="group overflow-hidden border rounded-4 border-soft w-full h-full relative aspect-[0.92/1]">
                <Image
                  fill
                  alt=""
                  src="https://images.unsplash.com/photo-1721332149371-fa99da451baa?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3&ixid=M3wxMjA3fDF8MHxmZWF0dXJlZC1waG90b3MtZmVlZHwxfHx8ZW58MHx8fHx8"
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
                title="Bill Preview"
                className="max-w-[700px]"
              >
                <div>
                  <DialogContentBorderedScrollableArea className="bg-background">
                    <p>
                      Lorem ipsum dolor sit amet consectetur adipisicing elit.
                      Quis dolor quas quo facere aliquid fugit necessitatibus
                      omnis dignissimos sint, consequuntur ea inventore
                      repudiandae expedita laborum, reiciendis iste? Tempora,
                      consequatur ducimus? Totam neque autem veritatis a
                      temporibus libero odio blanditiis, perspiciatis
                      doloremque! Laboriosam recusandae beatae fuga, ad odit
                      rerum explicabo. Dolorum nihil deserunt voluptatem
                      deleniti eum amet iste, numquam magnam aliquam. Deleniti
                      saepe ipsum laboriosam pariatur incidunt, beatae
                      perspiciatis consequuntur. Quibusdam expedita optio natus,
                      quas temporibus doloremque sit possimus, incidunt aut id
                      minus quam doloribus facere. Aspernatur odio ex modi
                      quidem. Ipsa asperiores cupiditate architecto est laborum
                      officiis! Odio repellendus provident voluptate dolorem
                      aliquam facilis voluptatem accusamus, sit quia eius nobis
                      accusantium enim adipisci quaerat non quam molestias animi
                      doloremque qui. Accusamus explicabo et dicta esse
                      molestiae laboriosam deleniti cupiditate qui quae ipsam,
                      quas, in nostrum eos saepe corrupti obcaecati magni
                      temporibus veniam est, odio mollitia dolor. Corporis
                      aperiam quidem numquam.
                    </p>
                  </DialogContentBorderedScrollableArea>

                  <DialogFooterBordered>
                    <Button iconStart={DownloadIcon} size="2" intent="ghost">
                      Download Bill
                    </Button>
                    <Button
                      iconStart={InfoIcon}
                      size="2"
                      intent="outline"
                      className="ml-auto"
                    >
                      Bill Info
                    </Button>
                    <Button iconStart={EyeIcon} size="2">
                      View Full Transaction
                    </Button>
                  </DialogFooterBordered>
                </div>
              </DialogContentBordered>
            </Dialog>
          </li>
        ))}
      </ul>
    </Page>
  );
}

export default BillGalleryPage;

DashboardLayoutWrapper(BillGalleryPage);

const transactionTypes = [
  { label: "All Transactions", value: ALL_TRANSACTIONS },
  { label: "Sales", value: "sales" },
  { label: "Purchase", value: "purchase" },
  { label: "Payment In", value: "payment-in" },
  { label: "Payment Out", value: "payment-out" },
  { label: "Sales Return", value: "sale-return" },
  { label: "Purchase Return", value: "purchase-return" },
  { label: "Expense", value: "expense" },
  { label: "Income", value: "income" },
];

const InfoIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="14"
    height="14"
    fill="none"
    viewBox="0 0 14 14"
  >
    <path
      fill="currentColor"
      d="M7 10.167q.213 0 .356-.144a.48.48 0 0 0 .144-.356V6.833a.48.48 0 0 0-.144-.356A.48.48 0 0 0 7 6.333a.48.48 0 0 0-.356.144.48.48 0 0 0-.144.356v2.834q0 .212.144.356a.48.48 0 0 0 .356.144m0-4.975q.228 0 .383-.155a.52.52 0 0 0 .155-.383.52.52 0 0 0-.155-.384A.52.52 0 0 0 7 4.116a.52.52 0 0 0-.384.154.52.52 0 0 0-.155.384q0 .228.155.383A.52.52 0 0 0 7 5.193M7 13.333a6.2 6.2 0 0 1-2.47-.498A6.4 6.4 0 0 1 2.52 11.48a6.4 6.4 0 0 1-1.355-2.01A6.2 6.2 0 0 1 .667 7q0-1.315.498-2.47A6.4 6.4 0 0 1 2.52 2.52a6.4 6.4 0 0 1 2.01-1.354A6.2 6.2 0 0 1 7 .666q1.314 0 2.47.5 1.156.498 2.011 1.353t1.354 2.01q.5 1.156.5 2.47t-.5 2.47a6.4 6.4 0 0 1-1.353 2.011 6.4 6.4 0 0 1-2.01 1.354 6.2 6.2 0 0 1-2.47.5m-.001-1q2.233 0 3.783-1.55T12.333 7t-1.55-3.783T7 1.667t-3.783 1.55T1.666 7t1.55 3.783T7 12.333"
    ></path>
  </svg>
);

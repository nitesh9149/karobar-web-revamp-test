import { EmptyResultState } from "@/components/empty-result-state";
import { PlusIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardSeparator } from "@/components/ui/card";
import {
  Empty,
  EmptyDescription,
  EmptyFooter,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty-state";
import { SearchInput } from "@/components/ui/input";
import { Page, PageActions, PageHeader } from "@/components/ui/page";
import { BodyLg, BodyMd } from "@/components/ui/typography";
import { BillingItemCard } from "@/features/quick-pos/components/billing-item-card";
import { CategoryFilterSection } from "@/features/quick-pos/components/category-filter";
import { SelectItemCard } from "@/features/quick-pos/components/select-item-card";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import Image from "next/image";
import { useState } from "react";

export default function QuickPosPage() {
  const [searchTerm, setSearchTerm] = useState("");
  return (
    <Page className="flex md:p-0 p-0">
      <section className="space-y-6 w-full p-4 md:p-6 border-r border-border">
        <PageHeader title="Quick POS">
          <PageActions>
            <SearchInput
              size="slim"
              value={searchTerm}
              onValueChange={(value) => {
                setSearchTerm(value);
              }}
              placeholder="Search items..."
            />
            <Button size="2" iconStart={PlusIcon} intent="outline">
              Add New Item
            </Button>
          </PageActions>
        </PageHeader>
        <CategoryFilterSection />
        <div className="grid grid-cols-[repeat(auto-fit,minmax(224px,1fr))] gap-3 max-h-[calc(100dvh-248px)] overflow-y-auto scrollbar-thin">
          {items?.map((item, index) => (
            <SelectItemCard key={index} item={item} />
          ))}
        </div>
        {/* <ItemsEmptyView /> */}
      </section>
      <BillingItemsSection />
    </Page>
  );
}
const items = [
  { title: "Gluten-Free Pasta", image: "" },
  {
    title: "Organic Almond Milk Organic Almond Milk Organic Almond Milk",
    image:
      "https://images.immediate.co.uk/production/volatile/sites/30/2013/05/spaghetti-carbonara-382837d.jpg?quality=90&resize=556,505",
  },
  { title: "Eggs", image: "" },
  { title: "Eggs", image: "" },
  { title: "Gluten-Free Pasta", image: "" },
  {
    title: "Organic Almond Milk Organic Almond Milk Organic Almond Milk",
    image:
      "https://images.immediate.co.uk/production/volatile/sites/30/2013/05/spaghetti-carbonara-382837d.jpg?quality=90&resize=556,505",
  },
  { title: "Eggs", image: "" },
  { title: "Eggs", image: "" },
];

const BillingItemsSection = () => {
  return (
    <section className="bg-secondary h-[calc(100dvh-64px)] w-[432px] flex-shrink-0 flex flex-col gap-3 py-5 px-4">
      <div className="flex justify-between items-center">
        <BodyLg>Billing Items (2)</BodyLg>
        <Button intent="none" className="p-0 text-error underline">
          Clear Items
        </Button>
      </div>
      <ul className="space-y-3 min-h-0 overflow-y-auto scrollbar-thin">
        <li>
          <BillingItemCard />
        </li>
        <li>
          <BillingItemCard />
        </li>
        <li>
          <BillingItemCard />
        </li>
        <li>
          <BillingItemCard />
        </li>
        <li>
          <BillingItemCard />
        </li>
      </ul>
      <Card>
        <CardBody className="gap-3 flex-grow">
          <div className="flex justify-between w-full">
            <BodyMd className="text-default-secondary">Subtotal</BodyMd>
            <BodyMd className="text-default-secondary">Rs. 200</BodyMd>
          </div>
          <div className="flex justify-between flex-wrap gap-4 w-full">
            <Button
              iconStart={PlusIcon}
              className="flex-shrink-0 p-0"
              intent="plain"
            >
              Discount
            </Button>
            <Button
              iconStart={PlusIcon}
              className="flex-shrink-0 p-0"
              intent="plain"
            >
              Tax
            </Button>
            <Button
              iconStart={PlusIcon}
              className="flex-shrink-0 p-0"
              intent="plain"
            >
              Additional Charges
            </Button>
          </div>
          <CardSeparator className="border-dashed" />
          <div className="flex justify-between w-full">
            <BodyLg>Total Amount</BodyLg>
            <BodyLg className="text-primary">Rs. 200</BodyLg>
          </div>
        </CardBody>
      </Card>
      <Button className="w-full">Continue Billing</Button>
    </section>
  );
};

function ItemsEmptyView() {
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
        <EmptyTitle>No Items Found</EmptyTitle>
        <EmptyDescription>
          You can add a new item & select it for billing
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}
function EmptyBillingItems() {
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
          <EmptyTitle>No Billing Items</EmptyTitle>
          <EmptyDescription>Select items to record a sale.</EmptyDescription>
        </EmptyHeader>
      </Empty>
    </div>
  );
}
DashboardLayoutWrapper(QuickPosPage);

import { EmptyResultState } from "@/components/empty-result-state";
import { EditIcon, PlusIcon, TrashIconRed } from "@/components/icons";
import {
  AddNewItemDialogContent,
  AddnewItemForm,
} from "@/components/sales/add-new-item-form";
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
import { BodyLg, BodyMd } from "@/components/ui/typography";
import { AddDiscountDialog } from "@/features/quick-pos/components/add-discount-dialog";
import { AddTaxDialog } from "@/features/quick-pos/components/add-tax-dialog";
import { AdditionalChargesDialog } from "@/features/quick-pos/components/additional-charges-dialog";
import { BillingItemCard } from "@/features/quick-pos/components/billing-item-card";
import { CategoryFilterSection } from "@/features/quick-pos/components/category-filter";
import { ConfirmSaleDialog } from "@/features/quick-pos/components/confirm-sale-dialog";
import { SelectItemCard } from "@/features/quick-pos/components/select-item-card";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import Image from "next/image";
import { useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";

export default function QuickPosPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const defaultValues = {
    billingItems: [],
    discount: {},
    tax: {},
    charges: [],
  };
  const form = useForm({
    defaultValues: defaultValues,
  });
  const { setValue } = form;
  const { fields, append, update, remove } = useFieldArray({
    name: "billingItems",
    control: form.control,
  });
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
            <AddNewItemDialog>
              <Button size="2" iconStart={PlusIcon} intent="outline">
                Add New Item
              </Button>
            </AddNewItemDialog>
          </PageActions>
        </PageHeader>
        <CategoryFilterSection />
        <div className="grid grid-cols-[repeat(auto-fit,minmax(224px,1fr))] gap-3 max-h-[calc(100dvh-248px)] overflow-y-auto scrollbar-thin">
          {items?.map((item, index) => (
            <SelectItemCard
              key={index}
              item={item}
              fields={fields}
              append={append}
              remove={remove}
              update={update}
              index={index}
              setValue={setValue}
            />
          ))}
        </div>
        {/* <ItemsEmptyView /> */}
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
  const discountAmount = form.watch("discount").discountAmount;
  const taxAmount = form.watch("tax").taxAmount;
  const taxPercentage = form.watch("tax").taxPercent;
  const charges = form.watch("charges");

  function removeDiscount() {
    form.setValue("discount", {});
  }
  function removeTax() {
    form.setValue("tax", {});
  }
  function removeAdditionalCharges() {
    form.setValue("charges", []);
  }

  console.log("discountAmount", discountAmount);

  return (
    <section className="bg-secondary h-[calc(100dvh-64px)] w-[432px] flex-shrink-0 flex flex-col gap-3 justify-between py-5 px-4">
      {billingItems?.length > 0 ? (
        <>
          <div className="flex flex-col gap-3 min-h-0 overflow-y-auto scrollbar-thin flex-grow">
            <div className="flex justify-between items-center sticky top-0 bg-secondary z-10 px-2 py-1">
              <BodyLg>Billing Items ({billingItems?.length})</BodyLg>
              <Button
                onClick={() => {
                  remove();
                }}
                intent="none"
                className="p-0 text-error underline"
              >
                Clear Items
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
                  <BodyMd className="text-default-secondary">Subtotal</BodyMd>
                  <BodyMd className="text-default">Rs. 200</BodyMd>
                </div>
                {discountAmount && (
                  <div className="flex justify-between w-full">
                    <div className="flex items-center gap-1">
                      <BodyMd className="text-default-secondary">
                        Discount
                      </BodyMd>
                      <AddDiscountDialog
                        discount={form.watch("discount")}
                        action={(data) => {
                          form.setValue("discount", data);
                        }}
                      >
                        <IconButton intent="ghost" size="1">
                          <EditIcon />
                        </IconButton>
                      </AddDiscountDialog>

                      <IconButton
                        onClick={removeDiscount}
                        size="1"
                        intent="ghost"
                      >
                        <TrashIconRed />
                      </IconButton>
                    </div>
                    <BodyMd className="text-default">
                      Rs. {discountAmount}
                    </BodyMd>
                  </div>
                )}
                {taxAmount && (
                  <div className="flex justify-between w-full">
                    <div className="flex items-center gap-1">
                      <BodyMd className="text-default-secondary">
                        Vat {Number(taxPercentage)}%
                      </BodyMd>
                      <AddTaxDialog
                        form={form}
                        action={(data) => {
                          form.setValue("tax", data);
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
                    <BodyMd className="text-default">Rs. {taxAmount}</BodyMd>
                  </div>
                )}
                {charges?.length > 0 && (
                  <div className="flex justify-between w-full">
                    <div className="flex items-center gap-1">
                      <BodyMd className="text-default-secondary">
                        Additional Charges ({charges?.length})
                      </BodyMd>
                      <AdditionalChargesDialog
                        charges={charges}
                        action={(data) => {
                          form.setValue("charges", data);
                        }}
                      >
                        <IconButton intent="ghost" size="1">
                          <EditIcon />
                        </IconButton>
                      </AdditionalChargesDialog>

                      <IconButton
                        onClick={removeAdditionalCharges}
                        size="1"
                        intent="ghost"
                      >
                        <TrashIconRed />
                      </IconButton>
                    </div>
                    <BodyMd className="text-default">Rs. {taxAmount}</BodyMd>
                  </div>
                )}
                <div className="flex flex-wrap gap-4 w-full">
                  {!discountAmount && (
                    <AddDiscountDialog
                      action={(data) => {
                        console.log("data", data);
                        setValue("discount", data);
                      }}
                    >
                      <Button
                        iconStart={PlusIcon}
                        className="flex-shrink-0 p-0"
                        intent="plain"
                      >
                        Discount
                      </Button>
                    </AddDiscountDialog>
                  )}
                  {!taxAmount && (
                    <AddTaxDialog
                      form={form}
                      action={(data) => {
                        setValue("tax", data);
                      }}
                    >
                      <Button
                        iconStart={PlusIcon}
                        className="flex-shrink-0 p-0"
                        intent="plain"
                      >
                        Tax
                      </Button>
                    </AddTaxDialog>
                  )}
                  {charges?.length == 0 && (
                    <AdditionalChargesDialog
                      action={(data) => {
                        setValue("charges", data);
                      }}
                    >
                      <Button
                        iconStart={PlusIcon}
                        className="flex-shrink-0 p-0"
                        intent="plain"
                      >
                        Additional Charges
                      </Button>
                    </AdditionalChargesDialog>
                  )}
                </div>
                <CardSeparator className="border-dashed" />
                <div className="flex justify-between w-full">
                  <BodyLg>Total Amount</BodyLg>
                  <BodyLg className="text-primary">Rs. 200</BodyLg>
                </div>
              </CardBody>
            </Card>
            <ConfirmSaleDialog>
              <Button className="w-full">Continue Billing</Button>
            </ConfirmSaleDialog>
          </div>
        </>
      ) : (
        <EmptyBillingItems />
      )}
    </section>
  );
};

const AddNewItemDialog = ({ children }) => {
  const [showItemDialog, setShowItemDialog] = useState(false);
  return (
    <Dialog open={showItemDialog} onOpenChange={setShowItemDialog}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <AddNewItemDialogContent title="Add New Item">
        <AddnewItemForm />
      </AddNewItemDialogContent>
    </Dialog>
  );
};
const items = [
  {
    idx: "msko7ada",
    title: "Gluten-Free Pasta",
    rate: 200,
    quantity: 1,
    image: "",
  },
  {
    idx: "msko7a34",
    title: "Organic Almond Milk Organic Almond Milk Organic Almond Milk",
    rate: 200,
    quantity: 1,
    image:
      "https://images.immediate.co.uk/production/volatile/sites/30/2013/05/spaghetti-carbonara-382837d.jpg?quality=90&resize=556,505",
  },

  { idx: "m267o7ada", title: "Eggs", rate: 200, quantity: 1, image: "" },
  { idx: "m444o7ada", title: "Eggs", rate: 200, quantity: 1, image: "" },
  {
    idx: "msko7aido",
    title: "Gluten-Free Pasta",
    rate: 200,
    quantity: 1,
    image: "",
  },
  {
    idx: "uy267ada",
    title: "Organic Almond Milk Organic Almond Milk Organic Almond Milk",
    rate: 200,
    quantity: 1,
    image:
      "https://images.immediate.co.uk/production/volatile/sites/30/2013/05/spaghetti-carbonara-382837d.jpg?quality=90&resize=556,505",
  },
  { idx: "ljidao87", title: "Eggs", rate: 200, quantity: 1, image: "" },
  { idx: "o7poweada", title: "Eggs", rate: 200, quantity: 1, image: "" },
];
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

import {
  Dialog,
  DialogContentBorderedScrollableArea,
  DialogFooterBordered,
  DialogTrigger,
} from "../ui/dialog";
import { Button, ButtonLink } from "../ui/button";
import { DownloadIcon, EyeIcon, InfoIcon } from "../icons";
import { useBillGaleryDetail } from "@/query-mutations/bill-gallery";
import Image from "next/image";
import { axios } from "@/lib/axios";
import {
  IncomeExpenseDialogContent,
  IncomeExpenseForm,
} from "@/features/income-expense/components/add-edit-income-expense-form";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { BodyXs } from "../ui/typography";
import { useDateFormatter } from "@/hooks/use-date-formatter";
import { useState } from "react";
import { usePaymentAccounts } from "@/features/payment-accounts/queries-mutations";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import { isOneOf } from "@/utils";

const GalleryBillDialogContent = ({
  idx,
  image,
  isIcomeExpenseOpen,
  setIncomeExpenseOpen,
}) => {
  const dateFormatter = useDateFormatter();

  const isPermissionViewPartyCustomer =
    useStaffPermissionCheck("view_customer");

  const isPermissionViewPartySupplier =
    useStaffPermissionCheck("view_supplier");

  const [deleteConfirmationDialogOpen, setDeleteConfirmationDialogOpen] =
    useState(false);

  const { data: galleryDetail, isLoading } = useBillGaleryDetail(idx);

  const transaction = galleryDetail?.bill_info;

  const isIncomeExpense =
    transaction?.type === "income" || transaction?.type === "expense";

  const { data: paymentMethods } = usePaymentAccounts({
    enabled: isIncomeExpense,
  });

  function downloadImage(image) {
    const imageUrl = image;
    axios({
      url: imageUrl,
      method: "GET",
      responseType: "blob",
    }).then((response) => {
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", imageUrl.replace(/^.*[\\\/]/, ""));
      document.body.appendChild(link);
      link.click();
    });
  }

  const invoiceNo = getInvoiceNo(
    transaction?.manual_number,
    transaction?.number,
  );

  // Return's null for transasction type which doesn't have any link to redirect to
  const transactionLink = getTransactionLink({
    idx: transaction?.idx,
    type: transaction?.type,
  });

  console.log({ transactionLink });

  return (
    <>
      <div className="pt-4">
        <DialogContentBorderedScrollableArea className="bg-background py-6">
          <figure className="relative w-full h-[550px]">
            <Image
              className="object-contain"
              fill
              src={image}
              alt="attached transaction image"
            />
          </figure>
        </DialogContentBorderedScrollableArea>
      </div>
      <DialogFooterBordered>
        <Button
          iconStart={DownloadIcon}
          onClick={() => {
            downloadImage(image);
          }}
          download
          size="2"
          intent="ghost"
        >
          Download Bill
        </Button>
        <Popover>
          <PopoverTrigger asChild>
            <Button
              iconStart={InfoIcon}
              disabled={isLoading}
              size="2"
              intent="outline"
              className="ml-auto"
            >
              Bill Info
            </Button>
          </PopoverTrigger>

          <PopoverContent
            align="start"
            sideOffset={20}
            alignOffset={-20}
            className="w-[214px] border border-soft bg-background p-2"
          >
            <ul className="space-y-2">
              <li className="flex gap-4">
                <BodyXs className="w-[80px]">Transaction:</BodyXs>
                <BodyXs className="text-default">
                  {transaction?.type_name}
                </BodyXs>
              </li>

              {invoiceNo ? (
                <li className="flex gap-4">
                  <BodyXs className="w-[80px]">Invoice ID:</BodyXs>
                  <BodyXs className="text-default"># {invoiceNo}</BodyXs>
                </li>
              ) : null}

              {isPermissionViewPartyCustomer &&
                isPermissionViewPartySupplier &&
                transaction?.party_details?.name && (
                  <li className="flex gap-4">
                    <BodyXs className="w-[80px]">Party:</BodyXs>
                    <BodyXs className="text-default">
                      {transaction?.party_details?.name}
                    </BodyXs>
                  </li>
                )}

              {transaction?.date && (
                <li className="flex gap-4">
                  <BodyXs className="w-[80px]">Invoice Date:</BodyXs>
                  <BodyXs className="text-default">
                    {dateFormatter(transaction?.date)}
                  </BodyXs>
                </li>
              )}
            </ul>
          </PopoverContent>
        </Popover>
        {isIncomeExpense ? (
          <Dialog
            hidden={deleteConfirmationDialogOpen}
            open={isIcomeExpenseOpen}
            onOpenChange={setIncomeExpenseOpen}
          >
            <DialogTrigger asChild>
              <Button iconStart={EyeIcon} size="2">
                View Full Transaction
              </Button>
            </DialogTrigger>
            <IncomeExpenseDialogContent
              hidden={deleteConfirmationDialogOpen}
              editMode={true}
              type={transaction?.type}
            >
              <IncomeExpenseForm
                editMode
                deleteConfirmationDialogOpen={deleteConfirmationDialogOpen}
                setDeleteConfirmationDialogOpen={
                  setDeleteConfirmationDialogOpen
                }
                initialDisableField
                type={transaction?.type}
                expenseDetail={transaction}
                category={{
                  idx: transaction?.category,
                  name:
                    transaction?.category_name || transaction?.category_title,
                  type: transaction?.type,
                }}
                paymentMethods={paymentMethods}
                onSaveExpense={() => {
                  setIncomeExpenseOpen(false);
                }}
              />
            </IncomeExpenseDialogContent>
          </Dialog>
        ) : transactionLink ? (
          <ButtonLink href={transactionLink} iconStart={EyeIcon} size="2">
            View Full Transaction
          </ButtonLink>
        ) : null}
      </DialogFooterBordered>
    </>
  );
};

function getTransactionLink({ type, idx }) {
  const isTypeWithoutLink = isOneOf(type, [
    "add-money",
    "reduce-money",
    "transfer-balance",
  ]);

  if (isTypeWithoutLink) return null;

  return `/preview-invoice/${type}?invoiceId=${idx}`;
}

function getInvoiceNo(manualNumber, number) {
  return manualNumber ?? number;
}

export { GalleryBillDialogContent };

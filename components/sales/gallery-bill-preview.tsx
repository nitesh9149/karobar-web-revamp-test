import {
  Dialog,
  DialogContentBordered,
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
import { Fragment, useState } from "react";
import { usePaymentAccounts } from "@/features/payment-accounts/queries-mutations";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import { isOneOf } from "@/utils";
import { Skeleton } from "../ui/skeleton";
import { INVOICE_TYPE_TITLE } from "./create-edit-invoice-form";
import { SalesDialogContent } from "./sales-invoices/sales-table";
import { PaymentDialogContent, PaymentForm } from "./payment/payment-form";
import mixpanel from "@/lib/mixpanel";
import { useRouter } from "next/router";

const GalleryBillDialogContent = ({
  idx,
  image,
  isIncomeExpenseOpen,
  setIncomeExpenseOpen,
  isSalesOpen,
  setSalesOpen,
  isPaymentOpen,
  setPaymentOpen,
}: {
  idx: string;
  image: string;
  isIncomeExpenseOpen: boolean;
  setIncomeExpenseOpen: React.Dispatch<React.SetStateAction<boolean>>;
  isSalesOpen: boolean;
  setSalesOpen: React.Dispatch<React.SetStateAction<boolean>>;
  isPaymentOpen: boolean;
  setPaymentOpen: React.Dispatch<React.SetStateAction<boolean>>;
}) => {
  const [deleteConfirmationDialogOpen, setDeleteConfirmationDialogOpen] =
    useState(false);

  const [hideTransactionModal, setHideTransactionModal] = useState(false);
  const dateFormatter = useDateFormatter();

  const router = useRouter();

  const isPermissionViewPartyCustomer =
    useStaffPermissionCheck("view_customer");

  const isPermissionViewPartySupplier =
    useStaffPermissionCheck("view_supplier");

  const { data: galleryDetail, isLoading } = useBillGaleryDetail(idx);

  const transaction = galleryDetail?.bill_info;

  const isIncomeExpense =
    transaction?.type === "income" || transaction?.type === "expense";

  const { data: paymentMethods } = usePaymentAccounts({
    enabled: isIncomeExpense,
  });

  function downloadImage(image: string) {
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
      <DialogFooterBordered className="justify-between">
        <Button
          size="2"
          intent="ghost"
          iconStart={DownloadIcon}
          onClick={() => downloadImage(image)}
        >
          Download Bill
        </Button>

        {isLoading ? (
          <Skeleton className="w-28 rounded-2 h-9" />
        ) : (
          <Fragment>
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

                  {transaction?.from_account_name ? (
                    <li className="flex gap-4">
                      <BodyXs className="w-[80px]">
                        {transaction?.type === "transfer-balance"
                          ? "From"
                          : "Account"}
                        :
                      </BodyXs>
                      <BodyXs className="text-default">
                        {transaction?.from_account_name}
                      </BodyXs>
                    </li>
                  ) : null}

                  {transaction?.to_account_name ? (
                    <li className="flex gap-4">
                      <BodyXs className="w-[80px]">To:</BodyXs>
                      <BodyXs className="text-default">
                        {transaction?.to_account_name}
                      </BodyXs>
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
            <Button
              onClick={() => {
                mixpanel.trackViewTransactionDetail(transaction.type);
                const isAccountType = isOneOf(transaction.type, [
                  "add-money",
                  "reduce-money",
                  "transfer-balance",
                ]);
                if (
                  transaction?.type === "payment-in" ||
                  transaction?.type === "payment-out"
                ) {
                  setPaymentOpen(true);
                } else if (
                  transaction?.type === "income" ||
                  transaction?.type === "expense"
                ) {
                  setIncomeExpenseOpen(true);
                } else if (
                  transaction?.type === "sale" ||
                  transaction?.type === "purchase" ||
                  transaction?.type === "sale-return" ||
                  transaction?.type === "purchase-return" ||
                  transaction?.type === "estimate"
                ) {
                  setSalesOpen(true);
                } else if (isAccountType) {
                  router.push(`/manage-account/${transaction?.from_account}`);
                }
              }}
              iconStart={EyeIcon}
              size="2"
            >
              View Full Transaction
            </Button>
            <Dialog
              hidden={deleteConfirmationDialogOpen}
              open={isIncomeExpenseOpen}
              onOpenChange={setIncomeExpenseOpen}
            >
              <IncomeExpenseDialogContent
                editMode={true}
                type={transaction?.type}
                hidden={deleteConfirmationDialogOpen}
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
                  onSaveExpense={() => setIncomeExpenseOpen(false)}
                />
              </IncomeExpenseDialogContent>
            </Dialog>
            <Dialog open={isSalesOpen} onOpenChange={setSalesOpen}>
              <DialogContentBordered
                hidden={deleteConfirmationDialogOpen || hideTransactionModal}
                className="max-w-[1100px] bg-background"
                title={
                  INVOICE_TYPE_TITLE[transaction?.type] +
                  " #" +
                  (transaction.manual_number || transaction?.number)
                }
                headerClassName="bg-secondary rounded-tl-4 rounded-tr-4"
                onEscapeKeyDown={(event) => {
                  if (hideTransactionModal) {
                    event.preventDefault();
                  }
                }}
              >
                <SalesDialogContent
                  idx={transaction.idx}
                  type={transaction.type}
                  openDeleteModal={deleteConfirmationDialogOpen}
                  setOpenDeleteModal={setDeleteConfirmationDialogOpen}
                  afterSuccess={() => {
                    setHideTransactionModal(true);
                  }}
                  onImagePreview={(value) => {
                    setHideTransactionModal(value);
                  }}
                />
              </DialogContentBordered>
            </Dialog>
            <Dialog open={isPaymentOpen} onOpenChange={setPaymentOpen}>
              <PaymentDialogContent
                isEditMode
                type={transaction?.type}
                hidden={deleteConfirmationDialogOpen}
              >
                <PaymentForm
                  initialDisableField
                  paymentDetails={transaction}
                  deleteConfirmationDialogOpen={deleteConfirmationDialogOpen}
                  setDeleteConfirmationDialogOpen={
                    setDeleteConfirmationDialogOpen
                  }
                  closeDialog={(data) => {
                    if (data?.isSavePayment) {
                      setPaymentOpen(false);
                    }
                  }}
                />
              </PaymentDialogContent>
            </Dialog>
          </Fragment>
        )}
      </DialogFooterBordered>
    </>
  );
};

function ViewTransactionLink({
  idx,
  type,
  accountId,
}: {
  idx: string;
  type: string;
  accountId?: string;
}) {
  let link = `/preview-invoice/${type}?invoiceId=${idx}`;

  const isAccountType = isOneOf(type, [
    "add-money",
    "reduce-money",
    "transfer-balance",
  ]);

  if (isAccountType) {
    link = `/manage-account/${accountId}`;
  }

  return (
    <ButtonLink size="2" iconStart={EyeIcon} href={link}>
      View Full Transaction
    </ButtonLink>
  );
}

function getInvoiceNo(manualNumber: number, number: number) {
  return manualNumber ?? number;
}

export { GalleryBillDialogContent };

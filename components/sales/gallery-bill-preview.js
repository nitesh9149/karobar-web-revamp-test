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
import { ExpenseDetailDialog } from "@/features/income-expense/components/expense/expense-detail-dialog";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { BodyXs } from "../ui/typography";
import { useDateFormatter } from "@/hooks/use-date-formatter";
import { useState } from "react";
import { usePaymentAccounts } from "@/features/payment-accounts/queries-mutations";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import { useTranslation } from "@/lib/next-i18next";
import { usePartyWiseExpenseEnabled } from "@/hooks/use-party-wise-expense-enabled";

const GalleryBillDialogContent = ({
  idx,
  image,
  isIncomeExpenseOpen,
  setIncomeExpenseOpen,
}) => {
  const { t } = useTranslation();
  const dateFormatter = useDateFormatter();
  const isPartyWiseExpenseEnabled = usePartyWiseExpenseEnabled();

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
      headers:
        process.env.NEXT_PUBLIC_API_URL ===
        "https://revamp-migration.karobarapp.com/api/v3"
          ? {}
          : { "Cache-Control": "no-cache" },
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

  const salesTransactionLink = `/preview-invoice/${transaction?.type}?invoiceId=${transaction?.idx}`;
  const paymentTransactionLink = `/preview-invoice/${transaction?.type}?invoiceId=${transaction?.idx}`;
  const accountTransactionLink = `/manage-account/${transaction?.from_account}`;

  const fullTransactionLink =
    transaction?.type === "payment-in" || transaction?.type === "payment-out"
      ? paymentTransactionLink
      : transaction?.type === "add-money" ||
          transaction?.type === "reduce-money" ||
          transaction?.type === "transfer-balance"
        ? accountTransactionLink
        : salesTransactionLink;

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
          {t("downloadBill")}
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
              {t("billInfo")}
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
                <BodyXs className="w-[80px]">{t("transaction")}:</BodyXs>
                <BodyXs className="text-default">
                  {transaction?.type_name}
                </BodyXs>
              </li>
              {transaction?.manual_number ||
                (transaction?.number && (
                  <li className="flex gap-4">
                    <BodyXs className="w-[80px]">{t("invoiceID")}:</BodyXs>
                    <BodyXs className="text-default">
                      #
                      {transaction?.manual_number
                        ? transaction?.manual_number
                        : transaction?.number}
                    </BodyXs>
                  </li>
                ))}
              {(transaction?.type === "transfer-balance" ||
                transaction?.type === "add-money" ||
                transaction?.type === "reduce-money") && (
                <li className="flex gap-4">
                  <BodyXs className="w-[80px]">
                    {transaction?.type === "transfer-balance"
                      ? t("from")
                      : t("account")}
                    :
                  </BodyXs>
                  <BodyXs className="text-default">
                    {transaction?.from_account_name}
                  </BodyXs>
                </li>
              )}
              {transaction?.type === "transfer-balance" && (
                <li className="flex gap-4">
                  <BodyXs className="w-[80px]">{t("to")}:</BodyXs>
                  <BodyXs className="text-default">
                    {transaction?.to_account_name}
                  </BodyXs>
                </li>
              )}
              {isPermissionViewPartyCustomer &&
                isPermissionViewPartySupplier &&
                transaction?.party_details?.name && (
                  <li className="flex gap-4">
                    <BodyXs className="w-[80px]">{t("party")}:</BodyXs>
                    <BodyXs className="text-default">
                      {transaction?.party_details?.name}
                    </BodyXs>
                  </li>
                )}
              {transaction?.date && (
                <li className="flex gap-4">
                  <BodyXs className="w-[80px]">{t("invoiceDate")}:</BodyXs>
                  <BodyXs className="text-default">
                    {dateFormatter(transaction?.date)}
                  </BodyXs>
                </li>
              )}
            </ul>
          </PopoverContent>
        </Popover>
        {isIncomeExpense ? (
          transaction?.type === "expense" && isPartyWiseExpenseEnabled ? (
            <>
              <Button
                iconStart={EyeIcon}
                size="2"
                onClick={() => setIncomeExpenseOpen(true)}
              >
                {t("viewFullTransaction")}
              </Button>
              <ExpenseDetailDialog
                idx={transaction?.idx}
                open={isIncomeExpenseOpen}
                onOpenChange={setIncomeExpenseOpen}
              />
            </>
          ) : (
            <Dialog
              hidden={deleteConfirmationDialogOpen}
              open={isIncomeExpenseOpen}
              onOpenChange={setIncomeExpenseOpen}
            >
              <DialogTrigger asChild>
                <Button iconStart={EyeIcon} size="2">
                  {t("viewFullTransaction")}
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
          )
        ) : (
          <ButtonLink href={fullTransactionLink} iconStart={EyeIcon} size="2">
            {t("viewFullTransaction")}
          </ButtonLink>
        )}
      </DialogFooterBordered>
    </>
  );
};

export { GalleryBillDialogContent };

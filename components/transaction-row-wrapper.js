import {
  IncomeExpenseDialogContent,
  IncomeExpenseForm,
} from "@/features/income-expense/components/add-edit-income-expense-form";
import React, { useState } from "react";
import { Dialog, DialogContentBordered } from "./ui/dialog";
import {
  PaymentDialogContent,
  PaymentForm,
} from "./sales/payment/payment-form";
import { SalesDialogContent } from "./sales/sales-invoices/sales-table";
import { INVOICE_TYPE_TITLE } from "./sales/create-edit-invoice-form";
import { TableRow } from "./ui/table";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import mixpanel from "@/lib/mixpanel";
import { useTranslation } from "next-i18next";

const cursorPointerTypes = [
  "payment-in",
  "payment-out",
  "expense",
  "income",
  "sale",
  "purchase",
  "sale-return",
  "purchase-return",
  "estimate",
];

const TransactionRowWrapper = ({ transaction, paymentMethods, children }) => {
  const { t } = useTranslation();
  const [isPaymentOpen, setPaymentOpen] = useState(false);
  const [isIcomeExpenseOpen, setIncomeExpenseOpen] = useState(false);
  const [isSalesOpen, setSalesOpen] = useState(false);
  const [deleteConfirmationDialogOpen, setDeleteConfirmationDialogOpen] =
    useState(false);
  const [hideSalesModal, setHideSalesModal] = useState(false);

  const viewPermissionKey =
    transaction?.type === "sale" ||
    transaction?.type === "sale-return" ||
    transaction?.type === "estimate"
      ? "view_sale"
      : "view_purchase";

  const isPermissionViewSaleOrPurchase =
    useStaffPermissionCheck(viewPermissionKey);

  const isPermissionViewIncomeExpense = useStaffPermissionCheck(
    "view_income_expense",
  );

  const viewPermissionKeyPayment =
    transaction?.type === "payment-in" ? "view_sale" : "view_purchase";

  const isPermissionViewPayment = useStaffPermissionCheck(
    viewPermissionKeyPayment,
  );
  return (
    <>
      <TableRow
        className={
          cursorPointerTypes.includes(transaction?.type) && "cursor-pointer"
        }
        onClick={() => {
          mixpanel.trackViewTransactionDetail(transaction.type);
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
          }
        }}
      >
        {children}
      </TableRow>
      {isPermissionViewPayment && (
        <Dialog open={isPaymentOpen} onOpenChange={setPaymentOpen}>
          <PaymentDialogContent
            hidden={deleteConfirmationDialogOpen}
            type={transaction?.type}
            isEditMode
          >
            <PaymentForm
              deleteConfirmationDialogOpen={deleteConfirmationDialogOpen}
              setDeleteConfirmationDialogOpen={setDeleteConfirmationDialogOpen}
              paymentDetails={transaction}
              initialDisableField
              closeDialog={() => {
                setPaymentOpen(false);
              }}
            />
          </PaymentDialogContent>
        </Dialog>
      )}

      {isPermissionViewIncomeExpense && (
        <Dialog
          hidden={deleteConfirmationDialogOpen}
          open={isIcomeExpenseOpen}
          onOpenChange={setIncomeExpenseOpen}
        >
          <IncomeExpenseDialogContent
            hidden={deleteConfirmationDialogOpen}
            editMode={true}
            type={transaction.type}
          >
            <IncomeExpenseForm
              editMode
              deleteConfirmationDialogOpen={deleteConfirmationDialogOpen}
              setDeleteConfirmationDialogOpen={setDeleteConfirmationDialogOpen}
              initialDisableField
              type={transaction?.type}
              expenseDetail={transaction}
              category={{
                idx: transaction?.category,
                name: transaction?.category_name || transaction?.category_title,
                type: transaction?.type,
              }}
              paymentMethods={paymentMethods}
              onSaveExpense={() => {
                setIncomeExpenseOpen(false);
              }}
            />
          </IncomeExpenseDialogContent>
        </Dialog>
      )}
      {isPermissionViewSaleOrPurchase && (
        <Dialog open={isSalesOpen} onOpenChange={setSalesOpen}>
          <DialogContentBordered
            hidden={deleteConfirmationDialogOpen || hideSalesModal}
            className="max-w-[1100px] bg-background"
            title={
              t(INVOICE_TYPE_TITLE[transaction?.type]) +
              " #" +
              (transaction.manual_number || transaction?.number)
            }
            headerClassName="bg-secondary rounded-tl-4 rounded-tr-4"
            onEscapeKeyDown={(event) => {
              if (hideSalesModal) {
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
                setHideSalesModal(true);
              }}
              onImagePreview={(value) => {
                setHideSalesModal(value);
              }}
            />
          </DialogContentBordered>
        </Dialog>
      )}
    </>
  );
};

export default TransactionRowWrapper;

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
import {
  PartyAdjustBalanceDialogContent,
  PartyAdjustBalanceForm,
} from "@/features/parties/components/party-adjust-balance";
import { isPartyAdjustmentType } from "@/features/parties/utils";
import {
  IncomeExpenseDialogContent,
  IncomeExpenseForm,
} from "@/features/income-expense/components/add-edit-income-expense-form";
import { ExpenseDetailDialog } from "@/features/income-expense/components/expense/expense-detail-dialog";
import { usePartyWiseExpenseEnabled } from "@/hooks/use-party-wise-expense-enabled";

const TRANSACTION_TYPE_WITH_CURSOR_POINTER = [
  "payment-in",
  "payment-out",
  "expense",
  "income",
  "sale",
  "purchase",
  "sale-return",
  "purchase-return",
  "estimate",
  "delivery-note",
  "sales-order",
  "purchase-order",
  "add-balance",
  "reduce-balance",
];

// Transactions shown in the sale/purchase detail dialog.
const SALES_DIALOG_TRANSACTION_TYPES = [
  "sale",
  "purchase",
  "sale-return",
  "purchase-return",
  "estimate",
  "delivery-note",
  "sales-order",
  "purchase-order",
];

const TransactionRowWrapper = ({
  children,
  transaction,
  paymentMethods,
  setInnerDialogOpen,
  getPartyName = (transaction) => transaction.party_details?.name,
  getPartyBalance = (transaction) => transaction.current_party_balance,
  disableDialogTransactionTypes = [],
}) => {
  const { t } = useTranslation();
  const isPartyWiseExpenseEnabled = usePartyWiseExpenseEnabled();
  const [isSalesOpen, _setSalesOpen] = useState(false);
  const [hideDialogOnImagePreview, setHideDialogOnImagePreview] =
    useState(false);
  const [isPaymentOpen, _setPaymentOpen] = useState(false);
  const [hideSalesModal, setHideSalesModal] = useState(false);
  const [isIncomeExpenseOpen, _setIncomeExpenseOpen] = useState(false);
  const [partyAdjustBalanceDialogOpen, _setPartyAdjustBalanceDialogOpen] =
    useState(false);
  const [deleteConfirmationDialogOpen, setDeleteConfirmationDialogOpen] =
    useState(false);
  const hasManagePartyAdjustmentPerm = useStaffPermissionCheck(
    "manage_party_adjustment",
  );

  const setSalesOpen = (open) => {
    _setSalesOpen(open);
    setInnerDialogOpen?.(open);
  };

  const setPaymentOpen = (open) => {
    _setPaymentOpen(open);
    setInnerDialogOpen?.(open);
  };

  const setIncomeExpenseOpen = (open) => {
    _setIncomeExpenseOpen(open);
    setInnerDialogOpen?.(open);
  };

  const setPartyAdjustBalanceDialogOpen = (open) => {
    _setPartyAdjustBalanceDialogOpen(open);
    setInnerDialogOpen?.(open);
  };

  const viewPermissionKey =
    transaction?.type === "sale" ||
    transaction?.type === "sale-return" ||
    transaction?.type === "estimate" ||
    transaction?.type === "delivery-note" ||
    transaction?.type === "sales-order"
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

  const cursorPointerTransactionTypeAfterDisableTypeFilter =
    TRANSACTION_TYPE_WITH_CURSOR_POINTER.filter((type) => {
      const includedInDisableTypes =
        disableDialogTransactionTypes.includes(type);
      return !includedInDisableTypes;
    });

  return (
    <>
      <TableRow
        className={
          cursorPointerTransactionTypeAfterDisableTypeFilter.includes(
            transaction?.type,
          ) && "cursor-pointer"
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
            SALES_DIALOG_TRANSACTION_TYPES.includes(transaction?.type)
          ) {
            setSalesOpen(true);
          } else if (
            isPartyAdjustmentType(transaction.type) &&
            hasManagePartyAdjustmentPerm &&
            !disableDialogTransactionTypes.includes(transaction.type)
          ) {
            setPartyAdjustBalanceDialogOpen(true);
          }
        }}
      >
        {children}
      </TableRow>

      {isPermissionViewPayment && (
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
              setDeleteConfirmationDialogOpen={setDeleteConfirmationDialogOpen}
              closeDialog={() => setPaymentOpen(false)}
            />
          </PaymentDialogContent>
        </Dialog>
      )}

      {isPermissionViewIncomeExpense &&
        (transaction?.type === "expense" && isPartyWiseExpenseEnabled ? (
          <ExpenseDetailDialog
            idx={transaction.idx}
            open={isIncomeExpenseOpen}
            onOpenChange={setIncomeExpenseOpen}
          />
        ) : (
          <Dialog
            hidden={deleteConfirmationDialogOpen}
            open={isIncomeExpenseOpen}
            onOpenChange={setIncomeExpenseOpen}
          >
            <IncomeExpenseDialogContent
              editMode
              hidden={deleteConfirmationDialogOpen}
              type={transaction.type}
            >
              <IncomeExpenseForm
                editMode
                initialDisableField
                type={transaction?.type}
                expenseDetail={transaction}
                deleteConfirmationDialogOpen={deleteConfirmationDialogOpen}
                setDeleteConfirmationDialogOpen={
                  setDeleteConfirmationDialogOpen
                }
                category={{
                  idx: transaction?.category,
                  type: transaction?.type,
                  name:
                    transaction?.category_name || transaction?.category_title,
                }}
                paymentMethods={paymentMethods}
                onSaveExpense={() => setIncomeExpenseOpen(false)}
              />
            </IncomeExpenseDialogContent>
          </Dialog>
        ))}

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
                setSalesOpen(false);
                setHideSalesModal(true);
              }}
              onImagePreview={(value) => {
                setHideSalesModal(value);
              }}
            />
          </DialogContentBordered>
        </Dialog>
      )}

      {hasManagePartyAdjustmentPerm && (
        <Dialog
          open={partyAdjustBalanceDialogOpen}
          onOpenChange={setPartyAdjustBalanceDialogOpen}
        >
          <PartyAdjustBalanceDialogContent
            hidden={deleteConfirmationDialogOpen || hideDialogOnImagePreview}
          >
            <PartyAdjustBalanceForm
              editMode
              idx={transaction.idx}
              partyId={transaction.party}
              partyName={getPartyName(transaction)}
              partyBalance={getPartyBalance(transaction)}
              setHideDialogOnImagePreview={setHideDialogOnImagePreview}
              initialValues={{
                remarks: transaction.note,
                asOfDate: transaction.date,
                adjustmentType: transaction.type,
                adjustmentAmount: transaction.total_amount,
                imageData: {
                  images: transaction.images ?? [],
                },
              }}
              deleteConfirmationDialogOpen={deleteConfirmationDialogOpen}
              setDeleteConfirmationDialogOpen={setDeleteConfirmationDialogOpen}
              afterSuccess={() => setPartyAdjustBalanceDialogOpen(false)}
            />
          </PartyAdjustBalanceDialogContent>
        </Dialog>
      )}
    </>
  );
};

export default TransactionRowWrapper;

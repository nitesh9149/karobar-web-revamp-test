import { Page, PageHeader } from "@/components/ui/page";
import { CreateEditExpenseForm } from "@/features/income-expense/components/expense/create-edit-expense-form";
import { usePaymentAccounts } from "@/features/payment-accounts/queries-mutations";
import { useTransactionDetail } from "@/features/transaction/queries-mutations";
import { InvoiceLayoutWrapper } from "@/layouts/dashboard";
import { useTranslation } from "@/lib/next-i18next";
import { NextSeo } from "@/lib/next-seo";
import { InvoiceLoadingSkeleton } from "@/pages/sales-invoices/[id]";
import { useRouter } from "next/router";
import { useErrorBoundary } from "react-error-boundary";

export default function EditExpensePage() {
  const router = useRouter();
  const { t } = useTranslation();
  const { showBoundary } = useErrorBoundary();

  const { data: paymentMethods, isLoading: isLoadingPaymentAccount } =
    usePaymentAccounts();

  const { data, isLoading: isLoadingTransactions } = useTransactionDetail(
    router.query.id,
  );
  const transactionDetail = data as any;

  const isLoading = isLoadingPaymentAccount || isLoadingTransactions;

  if (transactionDetail?.type && transactionDetail?.type !== "expense") {
    showBoundary({
      response: {
        status: 404,
      },
    });
  }

  const editExpenseTitle = t("editFill", { text: t("expense") });

  return (
    <>
      <NextSeo title={editExpenseTitle} />
      <Page>
        <PageHeader back title={editExpenseTitle} />

        <div className="mb-8 min-h-16 mt-7">
          {isLoading ? (
            <InvoiceLoadingSkeleton />
          ) : (
            <CreateEditExpenseForm
              editMode={true}
              transactionDetail={transactionDetail}
              paymentMethods={paymentMethods as any}
            />
          )}
        </div>
      </Page>
    </>
  );
}

InvoiceLayoutWrapper(EditExpensePage);

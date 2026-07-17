import { SettingsIcon } from "@/components/icons";
import { IconButtonLink } from "@/components/ui/icon-button";
import { Page, PageActions, PageHeader } from "@/components/ui/page";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { usePaymentAccounts } from "@/features/payment-accounts/queries-mutations";
import { useTransactionDetail } from "@/features/transaction/queries-mutations";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import { InvoiceLayoutWrapper } from "@/layouts/dashboard";
import { InvoiceLoadingSkeleton } from "@/pages/sales-invoices/[id]";
import { CreateEditExpenseForm } from "@/features/income-expense/components/expense/create-edit-expense-form";
import { useRouter } from "next/router";
import { useErrorBoundary } from "react-error-boundary";
import { useTranslation } from "@/lib/next-i18next";
import { NextSeo } from "@/lib/next-seo";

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

  const isPermissionEditTransactionSettings = useStaffPermissionCheck(
    "edit_transaction_settings",
  );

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
        <PageHeader back title={editExpenseTitle}>
          <PageActions>
            {isPermissionEditTransactionSettings && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <IconButtonLink
                    intent="neutralOutline"
                    href="/settings/feature-settings/transactions"
                  >
                    <SettingsIcon />
                  </IconButtonLink>
                </TooltipTrigger>
                <TooltipContent title="transactionSettings" />
              </Tooltip>
            )}
          </PageActions>
        </PageHeader>
        <div className="min-h-16 mt-7 mb-8">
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

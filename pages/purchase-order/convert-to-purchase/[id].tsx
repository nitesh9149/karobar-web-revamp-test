import { SettingsIcon } from "@/components/icons";
import { CreateEditInvoiceForm } from "@/components/sales/create-edit-invoice-form";
import { IconButtonLink } from "@/components/ui/icon-button";
import { Page, PageActions, PageHeader } from "@/components/ui/page";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { usePaymentAccounts } from "@/features/payment-accounts/queries-mutations";
import {
  useSerialNumbers,
  useTransactionDetail,
} from "@/features/transaction/queries-mutations";
import { useIncrementSerialNumber } from "@/hooks/use-increment-serial-number";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import { InvoiceLayoutWrapper } from "@/layouts/dashboard";
import { NextSeo } from "@/lib/next-seo";
import { InvoiceLoadingSkeleton } from "@/pages/sales-invoices/[id]";
import { useRouter } from "next/router";
import { useErrorBoundary } from "react-error-boundary";

export default function ConvertToPurchasePage() {
  const { data: paymentMethods, isLoading: isLoadingPaymentAccount } =
    usePaymentAccounts() as { data: any[] | undefined; isLoading: boolean };
  const { data: serialNumbers, isLoading: isLoadingSerialNumber } =
    useSerialNumbers();

  const prevSerialNumber = useIncrementSerialNumber({
    data: serialNumbers,
    type: "purchase",
  });

  const router = useRouter();

  const { data: transactionDetail, isLoading: isLoadingTransactions } =
    useTransactionDetail(router.query.id) as {
      data: any;
      isLoading: boolean;
    };

  const isPermissionEditTransactionSettings = useStaffPermissionCheck(
    "edit_transaction_settings",
  );

  const isLoading =
    isLoadingPaymentAccount || isLoadingTransactions || isLoadingSerialNumber;

  const { showBoundary } = useErrorBoundary();

  if (
    transactionDetail?.type &&
    transactionDetail?.type !== "purchase-order" &&
    transactionDetail?.type !== "purchase"
  ) {
    showBoundary({
      response: {
        status: 404,
      },
    });
  }

  return (
    <>
      <NextSeo title="convertToPurchase" />
      <Page className="bg-secondary">
        <PageHeader back title="convertToPurchase">
          <PageActions>
            {isPermissionEditTransactionSettings && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <IconButtonLink
                    href="/settings/feature-settings/transactions"
                    intent="neutralOutline"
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
            <CreateEditInvoiceForm
              type="purchase"
              isConvertToPurchase={true}
              editMode={true}
              transactionDetail={transactionDetail}
              prevSerialNumber={prevSerialNumber}
              paymentMethods={paymentMethods}
              serialNumbers={serialNumbers}
              showDiscountSection={
                Number(transactionDetail?.details.discount_amount) > 0
                  ? true
                  : false
              }
              showTaxSection={
                transactionDetail?.details.tax_percent === null ? false : true
              }
              showRoundoffSection={
                Number(transactionDetail?.details.round_off) != 0 ? true : false
              }
            />
          )}
        </div>
      </Page>
    </>
  );
}
InvoiceLayoutWrapper(ConvertToPurchasePage);

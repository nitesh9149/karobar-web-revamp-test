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

export default function ConvertToSalePage() {
  const { data: paymentMethods, isLoading: isLoadingPaymentAccount } =
    usePaymentAccounts() as { data: any[] | undefined; isLoading: boolean };
  const { data: serialNumbers, isLoading: isLoadingSerialNumber } =
    useSerialNumbers();

  const prevSerialNumber = useIncrementSerialNumber({
    data: serialNumbers,
    type: "sale",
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

  // "sale" is allowed so the page does not 404 on the refetch that follows a
  // successful conversion, when the record has already become a sale.
  if (
    transactionDetail?.type &&
    transactionDetail?.type !== "sales-order" &&
    transactionDetail?.type !== "sale"
  ) {
    showBoundary({
      response: {
        status: 404,
      },
    });
  }

  return (
    <>
      <NextSeo title="convertToSale" />
      <Page className="bg-secondary">
        <PageHeader back title="convertToSale">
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
              type="sale"
              isConvertToSale={true}
              convertFromType="sales-order"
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
InvoiceLayoutWrapper(ConvertToSalePage);

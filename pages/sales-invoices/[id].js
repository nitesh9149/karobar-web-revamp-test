import { SettingsIcon } from "@/components/icons";
import { CreateEditInvoiceForm } from "@/components/sales/create-edit-invoice-form";
import { IconButtonLink } from "@/components/ui/icon-button";
import { Page, PageActions, PageHeader } from "@/components/ui/page";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
  TableSkeleton,
} from "@/components/ui/table";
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
import { useRouter } from "next/router";
import { useErrorBoundary } from "react-error-boundary";
import { useTranslation } from "next-i18next";
import { NextSeo } from "@/lib/next-seo";

export default function EditSalesPage() {
  const router = useRouter();
  const { showBoundary } = useErrorBoundary();
  const { data: paymentMethods, isLoading: isLoadingPaymentAccount } =
    usePaymentAccounts();
  const { data: serialNumbers, isLoading: isLoadingSerialNumber } =
    useSerialNumbers();

  const prevSerialNumber = useIncrementSerialNumber({
    type: "sale",
    data: serialNumbers,
  });

  const { data: transactionDetail, isLoading: isLoadingTransactions } =
    useTransactionDetail(router.query.id);

  const isPermissionEditTransactionSettings = useStaffPermissionCheck(
    "edit_transaction_settings",
  );

  const isLoading =
    isLoadingPaymentAccount || isLoadingTransactions || isLoadingSerialNumber;

  if (transactionDetail?.type && transactionDetail?.type !== "sale") {
    showBoundary({
      response: {
        status: 404,
      },
    });
  }

  return (
    <>
      <NextSeo title="editSalesInvoice" />
      <Page className="bg-secondary">
        <PageHeader back title="editSalesInvoice">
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
              editMode={true}
              transactionDetail={transactionDetail}
              paymentMethods={paymentMethods}
              serialNumbers={serialNumbers}
              prevSerialNumber={prevSerialNumber}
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

function InvoiceLoadingSkeleton() {
  const { t } = useTranslation();
  return (
    <>
      <section className="bg-background rounded-5 p-8 h-[calc(100vh-15rem)]">
        <div className="flex items-center justify-between flex-wrap gap-6">
          <Skeleton className="h-9 rounded-5 w-1/6" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 w-full sm:w-[400px]">
            <Skeleton className="h-9 rounded-5 w-full" />
            <Skeleton className="h-9 rounded-5 w-full" />
          </div>
        </div>
        <hr className="my-8 text-surface" />
        <div className="mb-8 border border-border rounded-4">
          <Table containerClassName="border-none rounded-b-none">
            <TableHeader>
              <TableRow>
                <TableHead className="border-r border-soft">
                  {t("name")}
                </TableHead>
                <TableHead className="border-r border-soft">
                  {t("quantity")}
                </TableHead>
                <TableHead className="border-r border-soft">
                  {t("rate")}
                </TableHead>
                <TableHead>{t("amount")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableSkeleton col={4} row={4} />
            </TableBody>
          </Table>
        </div>
        <div className="flex justify-between flex-wrap gap-6 items-start">
          <div className="flex flex-col gap-4">
            <Skeleton className="h-20 rounded-5 w-[400px]" />
            <Skeleton className="h-[80px] rounded-5 w-[80px]" />
          </div>
          <ul className="w-[450px] flex flex-col gap-4 items-end">
            <li>
              <div className="flex items-center gap-x-10">
                <Skeleton className="h-5 rounded-5 w-[130px]" />

                <Skeleton className="h-9 rounded-5 w-[200px]" />
              </div>
            </li>
            <li>
              <div className="flex items-center gap-x-10">
                <Skeleton className="h-5 rounded-5 w-[130px]" />

                <Skeleton className="h-9 rounded-5 w-[200px]" />
              </div>
            </li>
            <li>
              <div className="flex items-center gap-x-10">
                <Skeleton className="h-5 rounded-5 w-[130px]" />

                <Skeleton className="h-9 rounded-5 w-[200px]" />
              </div>
            </li>
          </ul>
        </div>
      </section>
    </>
  );
}
export { InvoiceLoadingSkeleton };
InvoiceLayoutWrapper(EditSalesPage);

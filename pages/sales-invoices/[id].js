import { SettingsIcon } from "@/components/icons";
import { CreateEditSalesForm } from "@/components/sales/sales-invoices/create-edit-sales-form";
import { IconButton } from "@/components/ui/icon-button";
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
import { InvoiceLayoutWrapper } from "@/layouts/dashboard";
import { extractSerialNumber } from "@/utils";
import { NextSeo } from "next-seo";
import { useRouter } from "next/router";

export default function CreateSalesPage() {
  const { data, isLoading: isLoadingSerialNumber } = useSerialNumbers();
  const prevSerialNumber = extractSerialNumber(data?.["sale"]);

  const { data: paymentMethods, isLoading: isLoadingPaymentAccount } =
    usePaymentAccounts();
  
  const router = useRouter();

  const { data: transactionDetail, isLoading: isLoadingTransactions } =
    useTransactionDetail(router.query.id);

  const isLoading =
    isLoadingSerialNumber || isLoadingPaymentAccount || isLoadingTransactions;
  return (
    <>
      <NextSeo title="Edit Sales Invoice" />
      <Page className="bg-secondary">
        <PageHeader back title="Edit Sales Invoice">
          <PageActions>
            <Tooltip>
              <TooltipTrigger asChild>
                <IconButton href="/settings/feature-settings/transactions" intent="neutralOutline">
                  <SettingsIcon />
                </IconButton>
              </TooltipTrigger>
              <TooltipContent title="Transaction Settings" />
            </Tooltip>
          </PageActions>
        </PageHeader>
        <div className="min-h-16 mt-7 mb-8">
          {isLoading ? (
            <InvoiceLoadingSkeleton />
          ) : (
            <CreateEditSalesForm
              type="sale"
              editMode={true}
              prevSerialNumber={prevSerialNumber}
              transactionDetail={transactionDetail}
              paymentMethods={paymentMethods}
              showDiscountSection={
                Number(transactionDetail?.details.discount_percent) > 0
                  ? true
                  : false
              }
              showTaxSection={
                Number(transactionDetail?.details.tax_percent) >= 0
                  ? true
                  : false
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
                <TableHead className="border-r border-soft">Name</TableHead>
                <TableHead className="border-r border-soft">Quantity</TableHead>
                <TableHead className="border-r border-soft">Rate</TableHead>
                <TableHead>Amount</TableHead>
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
InvoiceLayoutWrapper(CreateSalesPage);

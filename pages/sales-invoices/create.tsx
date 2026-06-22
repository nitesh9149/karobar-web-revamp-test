import { SettingsIcon } from "@/components/icons";
import { CreateEditInvoiceForm } from "@/components/sales/create-edit-invoice-form";
import { IconButtonLink } from "@/components/ui/icon-button";
import { Page, PageActions, PageHeader } from "@/components/ui/page";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  useSerialNumbers,
  useTransactionDetail,
} from "@/features/transaction/queries-mutations";
import { InvoiceLayoutWrapper } from "@/layouts/dashboard";
import { InvoiceLoadingSkeleton } from "./[id]";
import { usePaymentAccounts } from "@/features/payment-accounts/queries-mutations";
import { useIncrementSerialNumber } from "@/hooks/use-increment-serial-number";
import { useRouter } from "next/router";
import { usePartyDetail } from "@/features/parties/queries-mutations";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import { NextSeo } from "@/lib/next-seo";

export default function CreateSalesPage() {
  const router = useRouter();
  const partyId = router.query.partyId;

  const transactionIdx = router.query.transaction;

  const { data: serialNumbers, isLoading: isLoadingSerialNumber } =
    useSerialNumbers();

  const prevSerialNumber = useIncrementSerialNumber({
    type: "sale",
    data: serialNumbers,
  });

  const { data: partyDetail, isLoading: isPartyLoading } = usePartyDetail(
    partyId,
    { enabled: Boolean(partyId) },
  ) as any;

  const createInvoiceSelectedparty = {
    party: partyId,
    party_details: {
      balance: partyDetail?.balance,
      idx: partyDetail?.idx,
      name: partyDetail?.name,
    },
  };

  const hasTransactionIdxInParam = Boolean(transactionIdx);

  const { data: transactionDetail, isLoading: isLoadingTransactions } =
    useTransactionDetail(transactionIdx, {
      enabled: hasTransactionIdxInParam,
    }) as any;

  const modifiedTransactionDetail = {
    ...transactionDetail,
    images: [],
    date: new Date(),
    due_date: null,
    manual_number: null,
  };

  const { data: paymentMethods, isLoading: isLoadingPaymentAccount } =
    usePaymentAccounts() as any;

  const isPermissionEditTransactionSettings = useStaffPermissionCheck(
    "edit_transaction_settings",
  );

  const isLoading =
    isLoadingSerialNumber ||
    isLoadingPaymentAccount ||
    isPartyLoading ||
    isLoadingTransactions;

  return (
    <>
      <NextSeo title="createSalesInvoice" />
      <Page>
        <PageHeader back title="createSalesInvoice">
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
            <CreateEditInvoiceForm
              type="sale"
              key={String(hasTransactionIdxInParam)}
              editMode={false}
              paymentMethods={paymentMethods}
              serialNumbers={serialNumbers}
              prevSerialNumber={prevSerialNumber}
              transactionDetail={
                hasTransactionIdxInParam
                  ? modifiedTransactionDetail
                  : createInvoiceSelectedparty
              }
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

InvoiceLayoutWrapper(CreateSalesPage);

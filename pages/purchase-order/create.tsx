import { SettingsIcon } from "@/components/icons";
import { IconButtonLink } from "@/components/ui/icon-button";
import { Page, PageActions, PageHeader } from "@/components/ui/page";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import { InvoiceLayoutWrapper } from "@/layouts/dashboard";
import { NextSeo } from "@/lib/next-seo";
import { InvoiceLoadingSkeleton } from "../sales-invoices/[id]";
import { CreateEditInvoiceForm } from "@/components/sales/create-edit-invoice-form";
import { useRouter } from "next/router";
import { usePartyDetail } from "@/features/parties/queries-mutations";
import { useIncrementSerialNumber } from "@/hooks/use-increment-serial-number";
import {
  useSerialNumbers,
  useTransactionDetail,
} from "@/features/transaction/queries-mutations";
import { usePaymentAccounts } from "@/features/payment-accounts/queries-mutations";

const CreatePurchaseOrderPage = () => {
  const isPermissionEditTransactionSettings = useStaffPermissionCheck(
    "edit_transaction_settings",
  );

  const router = useRouter();
  const partyId = router.query.partyId;

  const transactionIdx = router.query.transaction;
  const hasTransactionIdxInParam = Boolean(transactionIdx);

  const { data: paymentMethods, isLoading: isLoadingPaymentAccount } =
    usePaymentAccounts() as any;

  const { data: serialNumbers, isLoading: isLoadingSerialNumber } =
    useSerialNumbers();

  const prevSerialNumber = useIncrementSerialNumber({
    type: "purchase-order",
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

  const isLoading =
    isLoadingSerialNumber ||
    isLoadingPaymentAccount ||
    isPartyLoading ||
    isLoadingTransactions;
  return (
    <>
      <NextSeo title="createPurchaseOrder" />
      <Page>
        <PageHeader back title="createPurchaseOrder">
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
              type="purchase-order"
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
};

export default CreatePurchaseOrderPage;
InvoiceLayoutWrapper(CreatePurchaseOrderPage);

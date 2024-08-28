import { SettingsIcon } from "@/components/icons";
import { CreateEditInvoiceForm } from "@/components/sales/create-edit-invoice-form";
import { IconButton } from "@/components/ui/icon-button";
import { Page, PageActions, PageHeader } from "@/components/ui/page";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useSerialNumbers } from "@/features/transaction/queries-mutations";
import { InvoiceLayoutWrapper } from "@/layouts/dashboard";
import { NextSeo } from "next-seo";
import { usePaymentAccounts } from "@/features/payment-accounts/queries-mutations";
import { useIncrementSerialNumber } from "@/hooks/use-increment-serial-number";
import { InvoiceLoadingSkeleton } from "../sales-invoices/[id]";
import { useRouter } from "next/router";
import { usePartyDetail } from "@/features/parties/queries-mutations";

export default function CreatePurchaseReturnPage() {
  const {
    data: serialNumbers,
    isLoading: isLoadingSerialNumber,
    isFetching: isSerialFetching,
  } = useSerialNumbers();

  const prevSerialNumber = useIncrementSerialNumber({
    data: serialNumbers,
    type: "purchase-return",
  });

  const router = useRouter();

  const partyId = router.query.partyId;

  const { data: partyDetail, isLoading: isPartyLoading } = usePartyDetail(
    partyId,
    { enabled: partyId ? true : false }
  );

  const createInvoiceSelectedparty = {
    party: partyId,
    party_details: {
      balance: partyDetail?.balance,
      idx: partyDetail?.idx,
      name: partyDetail?.name,
    },
  };

  const { data: paymentMethods, isLoading: isLoadingPaymentAccount } =
    usePaymentAccounts();

  const isLoading =
    isLoadingSerialNumber || isLoadingPaymentAccount || isSerialFetching || isPartyLoading;

  return (
    <>
      <NextSeo title="Create Purchase Return" />
      <Page className="bg-secondary">
        <PageHeader back title="Create Purchase Return">
          <PageActions>
            <Tooltip>
              <TooltipTrigger asChild>
                <IconButton
                  href="/settings/feature-settings/transactions"
                  intent="neutralOutline"
                >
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
            <CreateEditInvoiceForm
              type="purchase-return"
              editMode={false}
              paymentMethods={paymentMethods}
              serialNumbers={serialNumbers}
              prevSerialNumber={prevSerialNumber}
              transactionDetail={createInvoiceSelectedparty}
              isPartyRoute={partyId ? true : false}
            />
          )}
        </div>
      </Page>
    </>
  );
}

InvoiceLayoutWrapper(CreatePurchaseReturnPage);

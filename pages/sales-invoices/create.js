import { SettingsIcon } from "@/components/icons";
import { CreateEditInvoiceForm } from "@/components/sales/create-edit-invoice-form";
import { IconButtonLink } from "@/components/ui/icon-button";
import { Page, PageActions, PageHeader } from "@/components/ui/page";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useSerialNumbers } from "@/features/transaction/queries-mutations";
import { InvoiceLayoutWrapper } from "@/layouts/dashboard";
import { NextSeo } from "next-seo";
import { InvoiceLoadingSkeleton } from "./[id]";
import { usePaymentAccounts } from "@/features/payment-accounts/queries-mutations";
import { useIncrementSerialNumber } from "@/hooks/use-increment-serial-number";
import { useRouter } from "next/router";
import { usePartyDetail } from "@/features/parties/queries-mutations";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import { useTranslation } from "next-i18next";

export default function CreateSalesPage() {
  const router = useRouter();
  const { t } = useTranslation();
  const partyId = router.query.partyId;

  const { data: serialNumbers, isLoading: isLoadingSerialNumber } =
    useSerialNumbers();

  const prevSerialNumber = useIncrementSerialNumber({
    type: "sale",
    data: serialNumbers,
  });

  const { data: partyDetail, isLoading: isPartyLoading } = usePartyDetail(
    partyId,
    { enabled: Boolean(partyId) },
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

  const isPermissionEditTransactionSettings = useStaffPermissionCheck(
    "edit_transaction_settings",
  );

  const isLoading =
    isLoadingSerialNumber || isLoadingPaymentAccount || isPartyLoading;

  return (
    <>
      <NextSeo title={t("createSalesInvoice")} />
      <Page>
        <PageHeader back title={t("createSalesInvoice")}>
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
                <TooltipContent title={t("transactionSettings")} />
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
              editMode={false}
              paymentMethods={paymentMethods}
              serialNumbers={serialNumbers}
              prevSerialNumber={prevSerialNumber}
              transactionDetail={createInvoiceSelectedparty}
            />
          )}
        </div>
      </Page>
    </>
  );
}

InvoiceLayoutWrapper(CreateSalesPage);

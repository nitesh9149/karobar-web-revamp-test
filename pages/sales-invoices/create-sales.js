import { SettingsIcon } from "@/components/icons";
import { CreateEditSalesForm } from "@/components/sales/sales-invoices/create-edit-sales-form";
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
import { InvoiceLoadingSkeleton } from "./[id]";
import { usePaymentAccounts } from "@/features/payment-accounts/queries-mutations";
import { useIncrementSerialNumber } from "@/hooks/use-increment-serial-number";

export default function CreateSalesPage() {
  const {
    data: serialNumbers,
    isLoading: isLoadingSerialNumber,
    isFetching: isSerialFetching,
  } = useSerialNumbers();

  const prevSerialNumber = useIncrementSerialNumber({
    data: serialNumbers,
    type: "sale",
  });

  const { data: paymentMethods, isLoading: isLoadingPaymentAccount } =
    usePaymentAccounts();

  const isLoading =
    isLoadingSerialNumber || isLoadingPaymentAccount || isSerialFetching;

  return (
    <>
      <NextSeo title="Create Sales Invoice" />
      <Page className="bg-secondary">
        <PageHeader back title="Create Sales Invoice">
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
            <CreateEditSalesForm
              type="sale"
              editMode={false}
              paymentMethods={paymentMethods}
              serialNumbers={serialNumbers}
              prevSerialNumber={prevSerialNumber}
            />
          )}
        </div>
      </Page>
    </>
  );
}

InvoiceLayoutWrapper(CreateSalesPage);

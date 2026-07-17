import { SettingsIcon } from "@/components/icons";
import { IconButtonLink } from "@/components/ui/icon-button";
import { Page, PageActions, PageHeader } from "@/components/ui/page";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useSerialNumbers } from "@/features/transaction/queries-mutations";
import { usePaymentAccounts } from "@/features/payment-accounts/queries-mutations";
import { usePartyDetail } from "@/features/parties/queries-mutations";
import { useIncrementSerialNumber } from "@/hooks/use-increment-serial-number";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import { InvoiceLayoutWrapper } from "@/layouts/dashboard";
import { InvoiceLoadingSkeleton } from "@/pages/sales-invoices/[id]";
import { CreateEditExpenseForm } from "@/features/income-expense/components/expense/create-edit-expense-form";
import { useRouter } from "next/router";
import { NextSeo } from "@/lib/next-seo";

export default function CreateExpensePage() {
  const router = useRouter();
  const partyId = router.query.partyId as string | undefined;

  const { data: serialNumbers, isLoading: isLoadingSerialNumber } =
    useSerialNumbers();

  const prevSerialNumber = useIncrementSerialNumber({
    type: "expense",
    data: serialNumbers,
  });

  const { data, isLoading: isPartyLoading } = usePartyDetail(partyId, {
    enabled: Boolean(partyId),
  });
  const partyDetail = data as any;

  const selectedPartyDetail = partyId
    ? {
        party: partyId,
        party_details: {
          balance: partyDetail?.balance,
          idx: partyDetail?.idx,
          name: partyDetail?.name,
        },
      }
    : undefined;

  const { data: paymentMethods, isLoading: isLoadingPaymentAccount } =
    usePaymentAccounts();

  const isPermissionEditTransactionSettings = useStaffPermissionCheck(
    "edit_transaction_settings",
  );

  const isLoading =
    isLoadingSerialNumber || isLoadingPaymentAccount || isPartyLoading;

  return (
    <>
      <NextSeo title="addExpense" />
      <Page>
        <PageHeader back title="addExpense">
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
        <div className="mb-8 min-h-16 mt-7">
          {isLoading ? (
            <InvoiceLoadingSkeleton />
          ) : (
            <CreateEditExpenseForm
              editMode={false}
              paymentMethods={paymentMethods as any}
              prevSerialNumber={prevSerialNumber}
              transactionDetail={selectedPartyDetail}
            />
          )}
        </div>
      </Page>
    </>
  );
}

InvoiceLayoutWrapper(CreateExpensePage);

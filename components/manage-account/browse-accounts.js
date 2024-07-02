import { BodyMd, BodySm, HeadingLg } from "@/components/ui/typography";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { PlusIcon } from "@/components/icons";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { useState } from "react";
import {
  AddUpdateAccountDialogContent,
  AddUpdateAccountForm,
} from "../add-update-account-form";
import { usePaymentAccounts } from "@/query-mutations/payment";
import { AccountCard, AccountCardSkeleton } from "./account-card";

export function BrowseAccounts() {
  const currencyFormatter = useCurrencyPositionFormatter();
  const { data, isLoading } = usePaymentAccounts();

  const totalBalance =
    data?.reduce((acc, account) => acc + account.net_amount, 0) ?? 0;

  return (
    <>
      <div className="flex items-center justify-between p-6">
        <HeadingLg>Manage Accounts ({data?.length ?? 0})</HeadingLg>
        <AddAccountDialog />
      </div>
      <div className="py-4 px-6 flex items-center justify-between border-y border-y-border">
        <BodyMd>Total Balance:</BodyMd>
        <BodyMd className="font-medium">
          {currencyFormatter(totalBalance)}
        </BodyMd>
      </div>
      <div className="py-4 px-6">
        <BodySm className="font-medium">Accounts</BodySm>
      </div>

      <div className="min-h-0 mr-1 overflow-y-auto scrollbar-thin flex-grow">
        {isLoading ? (
          <AccountCardSkeleton />
        ) : (
          data?.map((paymentAccount) => (
            <AccountCard
              key={paymentAccount.idx}
              id={paymentAccount.idx}
              type={paymentAccount.account_type}
              title={paymentAccount.account_name}
              balance={paymentAccount.net_amount}
            />
          ))
        )}
      </div>
    </>
  );
}

const AddAccountDialog = () => {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button iconStart={PlusIcon} size="2">
          Add Account
        </Button>
      </DialogTrigger>
      <AddUpdateAccountDialogContent>
        <AddUpdateAccountForm afterSuccess={() => setOpen(false)} />
      </AddUpdateAccountDialogContent>
    </Dialog>
  );
};

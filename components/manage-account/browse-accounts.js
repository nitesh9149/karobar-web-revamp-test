import { AccountCard, AccountCardSkeleton, AccountList } from "./account-card";
import { BodyMd, BodySm, HeadingLg } from "@/components/ui/typography";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { PlusIcon } from "@/components/icons";
import { useQuery } from "@tanstack/react-query";
import { useBusiness } from "@/context/business";
import { authAxios } from "@/lib/axios";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { useState } from "react";
import {
  AddUpdateAccountDialogContent,
  AddUpdateAccountForm,
} from "../add-update-account-form";
import { sleep } from "@/utils";

function useBusinessPaymentAccounts() {
  const business = useBusiness();
  return useQuery({
    queryKey: ["payment-account", "list", business.business.idx],
    queryFn: async () => {
      await sleep(500);
      const response = await authAxios.get("/business-accounts/");
      return response.data;
    },
  });
}

export function BrowseAccounts() {
  const currencyFormatter = useCurrencyPositionFormatter();
  const { data, isLoading } = useBusinessPaymentAccounts();

  const totalBalance =
    data?.results?.reduce((acc, account) => acc + account.net_amount, 0) ?? 0;

  return (
    <>
      <div className="flex items-center justify-between p-6">
        <HeadingLg>Manage Accounts</HeadingLg>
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

      <AccountList>
        {isLoading ? (
          <AccountCardSkeleton />
        ) : data.results ? (
          data.results.map((paymentAccount) => (
            <AccountCard
              key={paymentAccount.idx}
              id={paymentAccount.idx}
              type={paymentAccount.account_type}
              title={paymentAccount.account_name}
              balance={paymentAccount.net_amount}
            />
          ))
        ) : (
          <p>No results found</p>
        )}
      </AccountList>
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

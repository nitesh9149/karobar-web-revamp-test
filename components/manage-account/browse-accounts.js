import { BodyMd, BodySm, HeadingLg } from "@/components/ui/typography";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { PlusIcon } from "@/components/icons";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { useEffect, useRef, useState } from "react";
import {
  AddUpdateAccountDialogContent,
  AddUpdateAccountForm,
} from "../add-update-account-form";
import { usePaginatedPaymentAccounts } from "@/query-mutations/payment";
import { AccountCard, AccountCardSkeleton } from "./account-card";
import { useVirtualizer } from "@tanstack/react-virtual";
import { VirtualizedList } from "../virtualized-list";

export function BrowseAccounts() {
  const parentRef = useRef();
  const currencyFormatter = useCurrencyPositionFormatter();

  const { data, hasNextPage, isFetchingNextPage, fetchNextPage, isLoading } =
    usePaginatedPaymentAccounts();

  const paymentAccounts = data?.pages?.flatMap((page) => page.results) ?? [];

  const virtualizer = useVirtualizer({
    count: hasNextPage ? paymentAccounts.length + 1 : paymentAccounts.length,
    estimateSize: () => 64,
    getScrollElement: () => parentRef.current,
  });

  const items = virtualizer.getVirtualItems();

  useEffect(() => {
    const [lastItem] = [...items].reverse();

    if (!lastItem) {
      return;
    }

    if (
      lastItem.index >= paymentAccounts.length - 1 &&
      hasNextPage &&
      !isFetchingNextPage
    ) {
      fetchNextPage();
    }
  }, [
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
    paymentAccounts.length,
    items,
  ]);

  const totalBalance =
    paymentAccounts.reduce((acc, account) => acc + account.net_amount, 0) ?? 0;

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

      <VirtualizedList
        ref={parentRef}
        isLoading={isLoading}
        loader={<AccountCardSkeleton />}
        virtualizer={virtualizer}
      >
        {items.map((virtualRow) => {
          const isLoaderRow = virtualRow.index > paymentAccounts.length - 1;
          const paymentAccount = paymentAccounts[virtualRow.index];
          return (
            <div
              key={isLoaderRow ? virtualRow.index : virtualRow.key}
              data-index={virtualRow.index}
              ref={virtualizer.measureElement}
            >
              {isLoaderRow ? (
                <AccountCardSkeleton />
              ) : (
                <AccountCard
                  key={paymentAccount.idx}
                  id={paymentAccount.idx}
                  type={paymentAccount.account_type}
                  title={paymentAccount.account_name}
                  balance={paymentAccount.net_amount}
                />
              )}
            </div>
          );
        })}
      </VirtualizedList>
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

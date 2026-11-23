import React, { Fragment, useEffect, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { ThemeSwitchButton } from "@/components/theme-switch-btn";
import { UserProfileDropdown } from "@/components/user-profile-dropdown";
import {
  DeliveryNoteIcon,
  DoubleChevronLeftIcon,
  MenuIcon,
  PurchaseOrderIcon,
  SearchIcon,
} from "@/components/icons";
import VisuallyHidden from "@/components/ui/visually-hidden";
import { KeyboardShortCutsPopover } from "@/components/keyboard-shortcuts-popover";
import {
  Dialog,
  DialogContentBase,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableSkeleton,
} from "@/components/ui/table";
import Avatar from "@/components/avatar";
import { BodyMd, BodySm, BodyXs } from "@/components/ui/typography";
import { useInfiniteTransactions } from "@/features/transaction/queries-mutations";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { TABLE_FALLBACK_TEXT } from "@/data/constants";
import { useInfinitePartiesList } from "@/features/parties/queries-mutations";
import {
  cn,
  getInitialsOfFirstTwoWords,
  isCurrentBusinessArchived,
} from "@/utils";
import {
  getPartyAdjustmentTitle,
  getPartyStatus,
  isPartyAdjustmentType,
} from "@/features/parties/utils";
import { BALANCE_CLASSNAME_MAPPINGS } from "@/features/parties/constants";
import { BALANCE_LABEL_MAPPINGS } from "@/features/parties/components/parties-card";
import { useInfiniteInventoryList } from "@/query-mutations/inventory";
import { TextHoverCard } from "@/components/hover-cards";
import { useDebounce } from "@/hooks/use-debounce";
import { useFetchNextDataOnBottomReached } from "@/hooks/use-fetch-next-data-on-bottom-reached";
import { Skeleton } from "@/components/ui/skeleton";
import { useVirtualizer } from "@tanstack/react-virtual";
import { useFetchNextDataOnLastVirtualizedItem } from "@/hooks/use-fetch-next-data-on-last-virtualized-item";
import { VirtualizedList } from "@/components/virtualized-list";
import { ItemQuantityTableCell } from "@/components/inventory/items-list/item-quantity-table-cell";
import { InputwithIcons } from "@/components/ui/input";
import { Empty, EmptyHeader, EmptyTitle } from "@/components/ui/empty-state";
import Image from "next/image";
import { useOs } from "@/hooks/use-os";
import { useBusinessStore } from "@/stores/business";
import { NotificationsPopover } from "@/features/notifications/components/notifications-popover";
import {
  PaymentDialogContent,
  PaymentForm,
} from "@/components/sales/payment/payment-form";
import { AddEditPartyWithCustomField } from "@/features/parties/components/add-edit-party-with-custom-field";
import { AddEditIncomeExpenseDialogWrapper } from "@/features/income-expense/components/add-edit-income-expense-dialog";
import Link from "next/link";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import { useRouter } from "next/router";
import TransactionRowWrapper from "@/components/transaction-row-wrapper";
import { usePaymentAccounts } from "@/features/payment-accounts/queries-mutations";
import { INVOICE_TYPE_TITLE_CASH } from "@/components/sales/create-edit-invoice-form";
import { DateTooltip } from "@/components/date-tooltip";
import { useHotKeys } from "@/hooks/use-hot-keys";
import { useShallow } from "zustand/react/shallow";
import { TRANSACTION_TYPE } from "@/features/transaction/constants";
import { useTranslation } from "@/lib/next-i18next";
import { useLanguage } from "@/hooks/use-language";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { region } from "@/config/region";
import { useTranslatedTypeWithNumber } from "@/hooks/use-translated-type";
import { usePartyWiseExpenseEnabled } from "@/hooks/use-party-wise-expense-enabled";
import { useDeliveryNoteEnabled } from "@/hooks/use-delivery-note-enabled";
import { useSalesPurchaseOrderEnabled } from "@/hooks/use-sales-purchase-order-enabled";

export function Header({ handleToggleSidebar, isOpen }) {
  const os = useOs();
  const { t } = useTranslation();

  const { role, isPersonalFinance, business } = useBusinessStore(
    useShallow((state) => ({
      role: state.role,
      isPersonalFinance: state.business.isPersonalFinance,
      business: state.business,
    })),
  );

  const isDeliveryNoteEnabled = useDeliveryNoteEnabled();
  const isSalesPurchaseOrderEnabled = useSalesPurchaseOrderEnabled();

  const keyboardShortcuts = getOsAndProfileTypeSpecificKeyboardShortcutList(
    ["ios", "macos"].includes(os),
    isPersonalFinance,
    isDeliveryNoteEnabled,
    isSalesPurchaseOrderEnabled,
  );

  return (
    <MotionConfig
      transition={{
        duration: 0.4,
        type: "tween",
        ease: [0.77, 0, 0.175, 1],
      }}
    >
      <section>
        <header className="flex-shrink-0 bg-background flex items-center h-16 px-4 md:px-6 py-4 border-b border-border">
          <div className="flex gap-x-3 items-center">
            {/* w-6 h-6 make sures that GlobalSearch container size doesn't get expand/shrinked when sidebar is toggled */}
            <div className="w-6 h-6">
              <AnimatePresence initial={false}>
                {!isOpen && (
                  <motion.button
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={handleToggleSidebar}
                    className="relative text-icon-active group"
                  >
                    <MenuIcon className="group-hover:opacity-0 transition-all" />
                    <DoubleChevronLeftIcon className="rotate-180 absolute inset-0 opacity-0  transition-all group-hover:opacity-100" />
                    <VisuallyHidden>Open Menu</VisuallyHidden>
                  </motion.button>
                )}
              </AnimatePresence>
            </div>
          </div>

          {role === "admin" && (
            <div className="flex flex-grow items-center justify-center">
              <div className="ml-20">
                <GlobalSearch shortCuts={keyboardShortcuts} />
              </div>
            </div>
          )}

          <div className="flex gap-x-3 ml-auto items-center">
            <LanguageSwitch />
            {/* {region.hasMoreThanOneLanguage && <LanguageSwitch />} */}
            <KeyboardShortCutsPopover
              shortCuts={keyboardShortcuts}
              handleToggleSidebar={handleToggleSidebar}
            />
            <NotificationsPopover businessIdx={business?.idx} />
            <ThemeSwitchButton />
            <UserProfileDropdown />
          </div>
        </header>
        {isCurrentBusinessArchived() && (
          <div className="bg-surface-info py-4 px-8">
            <BodyMd className="text-info-active">
              🔒 <span className="font-bold">{t("readOnlyArchive")}</span> (
              {t("youAreViewingClosedBooksInReadOnlyMode")})
            </BodyMd>
          </div>
        )}
      </section>
    </MotionConfig>
  );
}

function GlobalSearch({ shortCuts }) {
  const os = useOs();
  const router = useRouter();
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [hideDialog, setHideDialog] = useState(false);

  // keep track of state changes of inner dialog for parent dialog use
  const [innerDialogOpen, setInnerDialogOpen] = useState(false);

  useHotKeys(["ctrl+k", "meta+k"], () => setOpen(true), {
    preventDefault: true,
    checkDialogInDOM: true,
  });

  // Explicitly passing setOpen for deeply nested component is not feasible
  // So close the GlobalSearch when there is a change in url
  useEffect(() => {
    setOpen(false);
    setInnerDialogOpen(false);
  }, [router.asPath]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger className="text-14 flex items-center gap-x-1 rounded-4 py-2 px-3 text-default-tertiary hover:bg-surface-hover active:bg-surface-hover w-[320px] bg-tertiary">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="20"
          height="20"
          fill="none"
          viewBox="0 0 20 20"
          className="text-icon-icon"
        >
          <path
            fill="currentColor"
            fillRule="evenodd"
            d="M12.323 13.383a5.5 5.5 0 111.06-1.06l2.897 2.897a.75.75 0 11-1.06 1.06l-2.897-2.897zM13 9a4 4 0 11-8 0 4 4 0 018 0z"
            clipRule="evenodd"
          ></path>
        </svg>
        <span>{t("searchOrCreateAnything")}...</span>
        <span className="ml-auto font-medium text-default-secondary">
          {os === "undetermined"
            ? ""
            : ["ios", "macos"].includes(os)
              ? "⌘ + K"
              : "Ctrl + K"}
        </span>
      </DialogTrigger>

      <DialogContentBase
        hidden={hideDialog || innerDialogOpen}
        className="h-[520px] p-0 max-w-[768px]"
      >
        <GlobalSearchDialogContent
          shortCuts={shortCuts}
          setOpen={setOpen}
          setHideDialog={setHideDialog}
          setInnerDialogOpen={setInnerDialogOpen}
        />
      </DialogContentBase>
    </Dialog>
  );
}

function GlobalSearchDialogContent({
  shortCuts,
  setHideDialog,
  setInnerDialogOpen,
}) {
  const { t } = useTranslation();
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search);
  const isPersonalFinance = useBusinessStore(
    (state) => state.business.isPersonalFinance,
  );

  const isPermissionViewTransactionReports = useStaffPermissionCheck(
    "view_transaction_reports",
  );

  const isPermissionViewItem = useStaffPermissionCheck("view_item");
  const isPermissionViewPartyCustomer =
    useStaffPermissionCheck("view_customer");

  const isPermissionViewPartySupplier =
    useStaffPermissionCheck("view_supplier");

  const partyTypeParam = !isPermissionViewPartyCustomer
    ? "supplier"
    : !isPermissionViewPartySupplier
      ? "customer"
      : "";

  const showShortCuts = isCurrentBusinessArchived()
    ? false
    : debouncedSearch === "";

  const isPartyPermissionsApplied =
    isPermissionViewPartyCustomer || isPermissionViewPartySupplier;

  const showSearchFeature =
    isPartyPermissionsApplied ||
    isPermissionViewItem ||
    isPermissionViewTransactionReports;

  const defaultValue = isPermissionViewTransactionReports
    ? "transaction"
    : isPartyPermissionsApplied
      ? "party"
      : "inventory";

  return (
    <div className="h-full flex flex-col gap-y-3 ">
      {showSearchFeature && (
        <InputwithIcons
          startIcon={<SearchIcon />}
          value={search}
          size="slim"
          onChange={(event) => setSearch(event.target.value)}
          placeholder="searchForTransactionsPartiesAndInventory"
          className="focus:!ring-0 focus:!ring-offset-0 rounded-br-none rounded-bl-none  h-auto py-5 bg-tertiary active:bg-tertiary hover:bg-tertiary focus:bg-tertiary border-none active:border-none hover:border-none focus:border-none"
        />
      )}

      {showShortCuts ? (
        <div className="min-h-0 flex-grow flex flex-col p-4">
          <BodySm>{t("shortCutsForAddingData")}</BodySm>
          <div className="-mx-4 px-4 pt-3 scrollbar-thin min-h-0 flex-grow overflow-y-auto">
            <ul className="grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-3">
              {shortCuts.addingData.map(({ id, key, label, icon }) => (
                <ShortCutCard
                  key={id}
                  id={id}
                  label={label}
                  icon={icon}
                  keyCombination={key}
                  onOpenChange={(open) => {
                    if (open === false) {
                      setTimeout(() => setHideDialog(false));
                    } else {
                      setHideDialog(true);
                    }
                  }}
                />
              ))}
            </ul>
          </div>
        </div>
      ) : (
        <Tabs
          defaultValue={defaultValue}
          className="min-h-0 flex flex-col flex-grow"
        >
          <TabsList>
            {isPermissionViewTransactionReports && (
              <TabsTrigger value="transaction">{t("transactions")}</TabsTrigger>
            )}
            {isPartyPermissionsApplied && (
              <TabsTrigger value="party">{t("parties")}</TabsTrigger>
            )}
            {!isPersonalFinance && isPermissionViewItem && (
              <TabsTrigger value="inventory">{t("inventory")}</TabsTrigger>
            )}
          </TabsList>

          {isPermissionViewTransactionReports && (
            <CustomTabContent value="transaction">
              <TransactionTabContent
                search={debouncedSearch}
                setInnerDialogOpen={setInnerDialogOpen}
              />
            </CustomTabContent>
          )}

          {!isPersonalFinance && isPermissionViewItem && (
            <CustomTabContent value="inventory">
              <InventoryTabContent search={debouncedSearch} />
            </CustomTabContent>
          )}

          {isPartyPermissionsApplied && (
            <CustomTabContent value="party">
              <PartyTabContent
                search={debouncedSearch}
                partyTypeParam={partyTypeParam}
              />
            </CustomTabContent>
          )}
        </Tabs>
      )}
    </div>
  );
}

function ShortCutCard({ icon, label, keyCombination, id, onOpenChange }) {
  const { t } = useTranslation();
  const [open, _setOpen] = useState(false);

  const isPartyWiseExpenseEnabled = usePartyWiseExpenseEnabled();
  const isPermissionCreateSale = useStaffPermissionCheck("create_sale");
  const isPermissionCreateItem = useStaffPermissionCheck("create_item");
  const isPermissionCreatePurchase = useStaffPermissionCheck("create_purchase");
  const isPermissionCreateIncomeExpense = useStaffPermissionCheck(
    "create_income_expense",
  );

  const idUrlMapping = {
    ...(isPermissionCreateSale && {
      [ADD_SHORTCUT_ID.saleInvoice]: "/sales-invoices/create",
    }),

    ...(isPermissionCreateIncomeExpense &&
      isPartyWiseExpenseEnabled && {
        [ADD_SHORTCUT_ID.expense]: "/expense/create",
      }),

    ...(isPermissionCreateSale && {
      [ADD_SHORTCUT_ID.salesReturn]: "/sales-return/create",
    }),
    ...(isPermissionCreatePurchase && {
      [ADD_SHORTCUT_ID.purchaseInvoice]: "/purchase/create",
    }),

    ...(isPermissionCreatePurchase && {
      [ADD_SHORTCUT_ID.purchaseReturn]: "/purchase-return/create",
    }),

    ...(isPermissionCreateItem && {
      [ADD_SHORTCUT_ID.item]: "/inventory/add",
    }),

    ...(isPermissionCreateSale && {
      [ADD_SHORTCUT_ID.quotation]: "/quotations/create",
    }),

    ...(isPermissionCreateSale && {
      [ADD_SHORTCUT_ID.deliveryNote]: "/delivery-note/create",
    }),

    ...(isPermissionCreateSale && {
      [ADD_SHORTCUT_ID.salesOrder]: "/sales-order/create",
    }),

    ...(isPermissionCreatePurchase && {
      [ADD_SHORTCUT_ID.purchaseOrder]: "/purchase-order/create",
    }),
  };

  // if it doesn't have a url for respective Id, then we know that It has a corresponding dialog
  const url = idUrlMapping[id];
  const Comp = url ? Link : "button";

  function setOpen(open) {
    _setOpen(open);
    onOpenChange(open);
  }

  const onClose = () => {
    setOpen(false);
  };

  return (
    <Fragment>
      <li>
        <Comp
          href={url}
          onClick={() => !url && setOpen(true)}
          className="active:translate-y-0.5 transition-transform inline-block text-left size-full space-y-5 border border-soft p-4 rounded-4"
        >
          <span className="text-icon-primary">{icon}</span>
          <div className="space-y-1">
            <BodySm className="text-default">{t(label)}</BodySm>
            <BodyXs>{keyCombination}</BodyXs>
          </div>
        </Comp>
      </li>

      {ADD_SHORTCUT_ID.expense === id && !isPartyWiseExpenseEnabled && (
        <AddEditIncomeExpenseDialogWrapper
          open={open}
          type="expense"
          onOpenChange={setOpen}
        />
      )}

      {ADD_SHORTCUT_ID.party === id && (
        <AddEditPartyWithCustomField
          open={open}
          redirectAfter={false}
          onOpenChange={setOpen}
        />
      )}

      {[ADD_SHORTCUT_ID.paymentIn, ADD_SHORTCUT_ID.paymentOut].includes(id) && (
        <Dialog open={open} onOpenChange={setOpen}>
          <PaymentDialogContent
            type={
              id === ADD_SHORTCUT_ID.paymentIn ? "payment-in" : "payment-out"
            }
            isEditMode={false}
          >
            <PaymentForm closeDialog={onClose} />
          </PaymentDialogContent>
        </Dialog>
      )}
    </Fragment>
  );
}

const NoResult = () => {
  const { t } = useTranslation();
  return (
    <Empty className="h-full flex flex-col items-center justify-center">
      <figure className="w-[160px] aspect-square mx-auto relative">
        <Image
          fill
          className="object-cover"
          src="/img/empty-list.webp"
          alt="Image for Empty List"
        />
      </figure>
      <EmptyHeader>
        <EmptyTitle className="text-18">{t("noResultsFound")}</EmptyTitle>
      </EmptyHeader>
    </Empty>
  );
};

function CustomTabContent({ className, ...props }) {
  return (
    <TabsContent
      className={cn(
        "min-h-0 data-[state=active]:flex data-[state=inactive]:hidden flex-col flex-grow px-4 pt-3 pb-4",
        className,
      )}
      {...props}
    />
  );
}

function TransactionTabContent({ search, setInnerDialogOpen }) {
  const { t } = useTranslation();
  const currencyFormatter = useCurrencyPositionFormatter();
  const translateTypeWithNumber = useTranslatedTypeWithNumber();
  const { data: paymentMethods, isLoading: isPaymentMethodsLoading } =
    usePaymentAccounts();
  const { data, isFetching, isLoading, fetchNextPage, isFetchingNextPage } =
    useInfiniteTransactions({ search });

  const transactions = data?.pages?.flatMap((page) => page.results) ?? [];

  const [tableRef, fetchMoreOnBottomReached] = useFetchNextDataOnBottomReached({
    fetchNextPage,
    isFetching,
    totalDbRowCount: data?.pages?.[0]?.count ?? 0,
    totalFetchedCount: transactions.length,
  });

  return !isLoading && transactions.length === 0 ? (
    <NoResult />
  ) : (
    <Table ref={tableRef} onTableContainerScroll={fetchMoreOnBottomReached}>
      <TableHeader>
        <TableRow>
          <TableHead>{t("transactionType")}</TableHead>
          <TableHead>{t("date")}</TableHead>
          <TableHead>{t("partyName")}</TableHead>
          <TableHead>{t("totalAmount")}</TableHead>
        </TableRow>
      </TableHeader>

      <TableBody>
        {isPaymentMethodsLoading || isLoading ? (
          <TableSkeleton col={4} />
        ) : (
          transactions.map((transaction) => (
            <TransactionRowWrapper
              key={transaction.idx}
              transaction={transaction}
              paymentMethods={paymentMethods}
              setInnerDialogOpen={setInnerDialogOpen}
              disableDialogTransactionTypes={[
                TRANSACTION_TYPE.addBalance,
                TRANSACTION_TYPE.reduceBalance,
              ]}
            >
              <TableCell>
                <BodySm>
                  {translateTypeWithNumber({
                    type: transaction.type,
                    number: transaction.number,
                    balanceAmount: transaction.total_amount,
                    manualNumber: transaction.manual_number,
                  })}
                </BodySm>
              </TableCell>
              <TableCell>
                <DateTooltip date={transaction.date} />
              </TableCell>
              <TableCell>
                {transaction.party_details?.name ? (
                  <TextHoverCard text={transaction.party_details.name} />
                ) : (
                  t(INVOICE_TYPE_TITLE_CASH[transaction.type])
                )}
              </TableCell>
              <TableCell>
                {currencyFormatter(transaction.total_amount ?? 0)}
              </TableCell>
            </TransactionRowWrapper>
          ))
        )}
        {isFetchingNextPage && <TableSkeleton col={4} row={2} />}
      </TableBody>
    </Table>
  );
}

function PartyTabContent({ search, partyTypeParam }) {
  const containerRef = useRef(null);

  const { data, isLoading, fetchNextPage, isFetchingNextPage, hasNextPage } =
    useInfinitePartiesList({
      params: {
        search,
        party_type: partyTypeParam,
      },
    });

  const parties = data?.pages?.flatMap((page) => page.results) ?? [];

  const virtualizer = useVirtualizer({
    count: hasNextPage ? parties.length + 1 : parties.length,
    getScrollElement: () => containerRef.current,
    estimateSize: () => 80,
  });

  const items = virtualizer.getVirtualItems();

  useFetchNextDataOnLastVirtualizedItem({
    items,
    fetchNextPage,
    totalFetchedCount: parties.length,
    hasNextPage,
    isFetchingNextPage,
  });

  return (
    <VirtualizedList
      ref={containerRef}
      isLoading={isLoading}
      virtualizer={virtualizer}
      loader={<PartiesCardSkeleton />}
      empty={<NoResult />}
      className="h-full -mx-4 px-4 overflow-y-auto scrollbar-thin"
    >
      {items.map((virtualRow) => {
        const isLoaderRow = virtualRow.index > parties.length - 1;
        const party = parties[virtualRow.index];
        return (
          <div
            key={isLoaderRow ? virtualRow.index : virtualRow.key}
            data-index={virtualRow.index}
            ref={virtualizer.measureElement}
          >
            {isLoaderRow ? (
              <PartiesCardSkeleton n={1} />
            ) : (
              <PartiesCard
                idx={party.idx}
                name={party.name}
                image={party.party_image}
                balance={party.balance}
                phoneNumber={party.phone_number}
                address={party.address}
              />
            )}
          </div>
        );
      })}
    </VirtualizedList>
  );
}

function PartiesCard({ idx, image, name, phoneNumber, balance, address }) {
  const { t } = useTranslation();
  const status = getPartyStatus(balance);
  const currencyFormatter = useCurrencyPositionFormatter();
  return (
    <div className="py-4">
      <Link href={`/parties/${idx}`}>
        <div className="flex items-start gap-3">
          <Avatar
            size="2"
            src={image}
            alt={`Avatar for ${name}`}
            className="rounded-full flex-shrink-0"
            fallback={getInitialsOfFirstTwoWords(name)}
          />
          <div className="flex flex-col flex-grow gap-0.5">
            <BodyMd className="line-clamp-2 font-semibold">{name}</BodyMd>
            <BodySm>{address || phoneNumber || TABLE_FALLBACK_TEXT}</BodySm>
          </div>

          <div className="flex-shrink-0 flex text-right flex-col gap-0.5">
            <BodyMd
              className={cn("font-medium", BALANCE_CLASSNAME_MAPPINGS[status])}
            >
              {currencyFormatter(Math.abs(balance))}
            </BodyMd>
            {t(BALANCE_LABEL_MAPPINGS[status])}
          </div>
        </div>
      </Link>
    </div>
  );
}

function PartiesCardSkeleton({ n = 10 }) {
  return [...Array(n).keys()].map((id) => (
    <div key={id} className="py-4">
      <div className="flex gap-3">
        <Skeleton className="h-12 w-12 rounded-full" />

        <div className="flex flex-col flex-grow gap-2.5">
          <Skeleton className="h-2.5 rounded-5 w-1/2" />
          <Skeleton className="h-2.5 rounded-5" />
          <Skeleton className="h-2.5 rounded-5" />
        </div>
      </div>
    </div>
  ));
}

function InventoryTabContent({ search }) {
  const router = useRouter();
  const { t } = useTranslation();
  const { data, isLoading, isFetching, fetchNextPage, isFetchingNextPage } =
    useInfiniteInventoryList({ search });

  const inventories = data?.pages?.flatMap((page) => page.results) ?? [];

  const [tableRef, fetchMoreOnBottomReached] = useFetchNextDataOnBottomReached({
    fetchNextPage,
    isFetching,
    totalDbRowCount: data?.pages?.[0]?.count ?? 0,
    totalFetchedCount: inventories.length,
  });

  return !isLoading && inventories.length === 0 ? (
    <NoResult />
  ) : (
    <Table ref={tableRef} onTableContainerScroll={fetchMoreOnBottomReached}>
      <TableHeader>
        <TableRow>
          <TableHead>{t("itemName")}</TableHead>
          <TableHead>{t("category")}</TableHead>
          <TableHead>{t("itemCode")}</TableHead>
          <TableHead>{t("quantity")}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {isLoading ? (
          <TableSkeleton col={4} />
        ) : (
          inventories.map(
            ({
              idx,
              item_type,
              low_stock,
              primary_unit_title,
              net_quantity,
              item_image,
              name,
              category_title,
              code,
            }) => (
              <TableRow
                key={idx}
                className="cursor-pointer"
                onClick={() => router.push(`/inventory/item-detail/${idx}`)}
              >
                <TableCell>
                  <div className="flex gap-3 items-center">
                    <Avatar
                      size="1"
                      src={item_image}
                      alt={`Avatar of ${name}`}
                      fallback={getInitialsOfFirstTwoWords(name)}
                    />
                    {name ? <TextHoverCard text={name} /> : TABLE_FALLBACK_TEXT}
                  </div>
                </TableCell>
                <TableCell>{category_title}</TableCell>
                <TableCell>
                  {code ? (
                    <TextHoverCard className="max-w-24" text={code} />
                  ) : (
                    TABLE_FALLBACK_TEXT
                  )}
                </TableCell>
                <ItemQuantityTableCell
                  itemType={item_type}
                  lowStock={low_stock}
                  netQuantity={net_quantity}
                  primaryUnitTitle={primary_unit_title}
                />
              </TableRow>
            ),
          )
        )}
        {isFetchingNextPage && <TableSkeleton col={4} row={2} />}
      </TableBody>
    </Table>
  );
}

const ADD_SHORTCUT_ID = {
  saleInvoice: "add-sales-invoice",
  purchaseInvoice: "add-purchase-invoice",
  paymentIn: "add-payment-in",
  paymentOut: "add-payment-out",
  salesReturn: "add-sales-return",

  purchaseReturn: "add-purchase-return",
  quotation: "add-quotation",
  deliveryNote: "add-delivery-note",
  salesOrder: "add-sales-order",
  purchaseOrder: "add-purchase-order",
  expense: "add-expense",
  item: "add-item",
  party: "add-party",
};

function getOsAndProfileTypeSpecificKeyboardShortcutList(
  isAppleOs,
  isPersonalFinance,
  isDeliveryNoteEnabled,
  isSalesPurchaseOrderEnabled,
) {
  const altKey = isAppleOs ? "⌥ " : "Alt +  ";

  return {
    addingData: isCurrentBusinessArchived()
      ? []
      : [
          isPersonalFinance
            ? null
            : {
                id: ADD_SHORTCUT_ID.saleInvoice,
                label: "salesInvoice",
                key: `${altKey} S`,
                icon: (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="20"
                    height="20"
                    fill="none"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fill="currentColor"
                      d="M11.875 17.833c-.32.32-.715.48-1.188.48-.472 0-.868-.16-1.187-.48L2.167 10.5a1.73 1.73 0 01-.365-.542 1.659 1.659 0 01-.135-.667V3.333c0-.458.163-.85.49-1.177.326-.326.718-.49 1.176-.49h5.959a1.73 1.73 0 011.208.5l7.333 7.355c.32.32.48.711.48 1.177a1.6 1.6 0 01-.48 1.177l-5.958 5.958zM5.417 6.667c.347 0 .642-.122.885-.365s.365-.538.365-.885c0-.348-.122-.643-.365-.886a1.205 1.205 0 00-.885-.364c-.348 0-.643.121-.886.364a1.205 1.205 0 00-.364.886c0 .347.121.642.364.885s.538.365.886.365z"
                    ></path>
                  </svg>
                ),
              },
          isPersonalFinance
            ? null
            : {
                id: ADD_SHORTCUT_ID.purchaseInvoice,
                label: "purchaseInvoice",
                key: `${altKey} P`,
                icon: (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="20"
                    height="20"
                    fill="none"
                    viewBox="0 0 20 20"
                  >
                    <mask
                      id="mask0_6996_89020"
                      style={{ maskType: "alpha" }}
                      width="20"
                      height="20"
                      x="0"
                      y="0"
                      maskUnits="userSpaceOnUse"
                    >
                      <path fill="#D9D9D9" d="M0 0H20V20H0z"></path>
                    </mask>
                    <g mask="url(#mask0_6996_89020)">
                      <path
                        fill="currentColor"
                        d="M5.833 18.333c-.458 0-.85-.163-1.177-.49a1.605 1.605 0 01-.49-1.177c0-.458.164-.85.49-1.177.327-.326.719-.49 1.177-.49.459 0 .851.164 1.177.49.327.327.49.72.49 1.177 0 .459-.163.851-.49 1.178-.326.326-.718.49-1.177.49zm8.334 0c-.459 0-.851-.163-1.177-.49a1.605 1.605 0 01-.49-1.177c0-.458.163-.85.49-1.177.326-.326.718-.49 1.177-.49.458 0 .85.164 1.177.49.326.327.49.72.49 1.177 0 .459-.164.851-.49 1.178-.327.326-.719.49-1.177.49zm-9.834-15h12.292c.32 0 .563.143.73.427a.84.84 0 01.02.865l-2.958 5.333a1.67 1.67 0 01-.615.646 1.62 1.62 0 01-.844.23H6.75L5.833 12.5H15c.236 0 .434.08.594.24.16.16.24.357.24.593s-.08.434-.24.594a.806.806 0 01-.594.24H5.833c-.625 0-1.097-.275-1.416-.823-.32-.549-.334-1.094-.042-1.636L5.5 9.666l-3-6.333h-.833a.806.806 0 01-.594-.24.806.806 0 01-.24-.593c0-.236.08-.434.24-.594.16-.16.358-.24.594-.24H3.02c.153 0 .298.042.437.126a.777.777 0 01.313.354l.562 1.187z"
                      ></path>
                    </g>
                  </svg>
                ),
              },
          {
            label: "paymentIn",
            id: ADD_SHORTCUT_ID.paymentIn,
            key: `${altKey} I`,
            icon: (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                fill="none"
                viewBox="0 0 20 20"
              >
                <path
                  fill="currentColor"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  d="M3.747 9.917v0H16.75v1h-2.167a1.167 1.167 0 00-1.166 1.166v2.5a1.167 1.167 0 001.166 1.167h2.167v1.833H4.168h-.001a.918.918 0 01-.917-.917V9.871c.163.03.33.045.497.046z"
                ></path>
                <path
                  fill="currentColor"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  d="M15.083 7.583h-3.548l1.25-1h2.298v1zm-7.868-1l1.25 1H3.75a.5.5 0 01-.354-.146l-.53.53.53-.53a.5.5 0 01.354-.854h3.465zm8.535 6.667h1v.167h-1v-.167z"
                ></path>
                <mask id="path-3-inside-1_14656_5686" fill="#fff">
                  <path d="M9.74 6.575a.418.418 0 00.52 0l2.084-1.666a.417.417 0 10-.521-.651l-1.406 1.125v-3.3a.417.417 0 00-.834 0v3.3L8.177 4.258a.417.417 0 00-.52.651L9.74 6.575z"></path>
                </mask>
                <path
                  fill="currentColor"
                  d="M9.74 6.575a.418.418 0 00.52 0l2.084-1.666a.417.417 0 10-.521-.651l-1.406 1.125v-3.3a.417.417 0 00-.834 0v3.3L8.177 4.258a.417.417 0 00-.52.651L9.74 6.575z"
                ></path>
                <path
                  fill="currentColor"
                  d="M9.74 6.575l-.937 1.172.003.002.934-1.174zm.52 0l.934 1.174.003-.002-.937-1.172zm2.084-1.666l.937 1.17-.937-1.17zm-.521-.651l-.937-1.171.937 1.17zm-1.406 1.125h-1.5v3.122l2.437-1.95-.937-1.172zM10 1.667v-1.5 1.5zm-.417 3.716l-.937 1.171 2.437 1.95v-3.12h-1.5zM8.177 4.258l.937-1.171-.937 1.17zm-.52.651l.936-1.171-.937 1.171zm1.149 2.84c.34.27.76.417 1.194.417v-3c.245 0 .482.083.673.235L8.806 7.75zM10 8.166c.434 0 .855-.147 1.194-.417L9.327 5.401c.191-.152.428-.235.673-.235v3zm1.197-.42l2.084-1.666-1.874-2.343-2.084 1.667 1.874 2.343zm2.084-1.666c.397-.318.651-.78.707-1.285l-2.981-.331c.031-.286.175-.547.4-.727L13.28 6.08zm.707-1.285a1.917 1.917 0 00-.408-1.41L11.238 5.26a1.083 1.083 0 01-.231-.796l2.981.33zm-.408-1.41a1.917 1.917 0 00-1.285-.707l-.331 2.982a1.083 1.083 0 01-.726-.4l2.342-1.874zm-1.285-.707a1.917 1.917 0 00-1.41.409l1.875 2.342c-.224.18-.51.262-.796.23l.33-2.98zm-1.41.409L9.48 4.212l1.875 2.342L12.76 5.43l-1.874-2.342zm1.032 2.296v-3.3h-3v3.3h3zm0-3.3c0-.508-.202-.996-.562-1.355L9.234 2.849a1.083 1.083 0 01-.317-.766h3zM11.355.728A1.917 1.917 0 0010 .167v3c-.287 0-.563-.115-.766-.318L11.355.728zM10 .167c-.508 0-.996.201-1.355.56l2.121 2.122a1.083 1.083 0 01-.766.317v-3zm-1.355.56c-.36.36-.562.848-.562 1.356h3c0 .287-.114.563-.317.766L8.645.728zm-.562 1.356v3.3h3v-3.3h-3zm2.438 2.129L9.114 3.087 7.24 5.429l1.406 1.125 1.875-2.342zM9.114 3.086a1.917 1.917 0 00-1.41-.408l.332 2.982a1.083 1.083 0 01-.796-.23l1.874-2.344zm-1.41-.408c-.505.056-.967.311-1.284.708L8.762 5.26c-.179.224-.44.368-.726.4l-.331-2.982zm-1.284.708a1.917 1.917 0 00-.409 1.41l2.982-.332c.032.285-.051.571-.23.796L6.42 3.386zm-.409 1.41c.057.505.311.967.708 1.284l1.874-2.342c.224.179.368.44.4.726l-2.982.331zM6.72 6.08l2.084 1.667 1.873-2.343-2.083-1.666L6.72 6.08z"
                  mask="url(#path-3-inside-1_14656_5686)"
                ></path>
              </svg>
            ),
          },

          {
            label: "paymentOut",
            id: ADD_SHORTCUT_ID.paymentOut,
            key: `${altKey} O`,
            icon: (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                fill="none"
                viewBox="0 0 20 20"
              >
                <path
                  fill="currentColor"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  d="M3.747 9.917v0H16.75v1h-2.167a1.167 1.167 0 00-1.166 1.166v2.5a1.167 1.167 0 001.166 1.167h2.167v1.833H4.168h-.001a.918.918 0 01-.917-.917V9.871c.163.03.33.045.497.046z"
                ></path>
                <path
                  fill="currentColor"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  d="M15.75 13.25h1v.167h-1v-.167zm-.667-5.667h-3.592a2 2 0 00.481-1h3.111v1zm-7.055-1a2 2 0 00.481 1H3.75a.5.5 0 01-.354-.146l-.53.53.53-.53a.5.5 0 01.354-.854h4.278zM11.968 4.146l.115-.396h0l-.115.396z"
                ></path>
              </svg>
            ),
          },
          isPersonalFinance
            ? null
            : {
                id: ADD_SHORTCUT_ID.salesReturn,
                label: "salesReturn",
                key: `${altKey} C`,
                icon: (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="20"
                    height="20"
                    fill="none"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fill="currentColor"
                      fillRule="evenodd"
                      d="M10.686 18.313c.472 0 .868-.16 1.187-.48l4.419-4.418-1.714-1.924a3.125 3.125 0 01.572-4.66l-4.652-4.664a1.73 1.73 0 00-.541-.365 1.659 1.659 0 00-.667-.135H3.332c-.459 0-.851.163-1.177.49-.327.326-.49.718-.49 1.177v5.958c0 .236.045.458.135.667.09.208.212.389.365.541l7.333 7.334c.32.32.716.479 1.188.479zM6.3 6.303a1.205 1.205 0 01-.885.364c-.347 0-.642-.122-.885-.365a1.205 1.205 0 01-.365-.885c0-.347.122-.642.365-.885s.538-.365.885-.365.642.122.885.365c.244.243.365.538.365.885s-.121.642-.365.885z"
                      clipRule="evenodd"
                    ></path>
                    <path
                      fill="currentColor"
                      d="M17.09 10.95v.769c.916 0 1.66-.74 1.66-1.65 0-.91-.744-1.651-1.66-1.651h-.609l.376-.374-.547-.544L15 8.803l1.31 1.302.547-.544-.376-.374h.61c.488 0 .885.396.885.881 0 .486-.397.881-.886.881z"
                    ></path>
                  </svg>
                ),
              },
          isPersonalFinance
            ? null
            : {
                label: "purchaseReturn",
                id: ADD_SHORTCUT_ID.purchaseReturn,
                key: `${altKey} D`,
                icon: (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="20"
                    height="20"
                    fill="none"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fill="currentColor"
                      fillRule="evenodd"
                      d="M4.656 17.844c.327.326.719.49 1.177.49.459 0 .851-.164 1.177-.49.327-.327.49-.72.49-1.178 0-.458-.163-.85-.49-1.177A1.605 1.605 0 005.833 15c-.458 0-.85.164-1.177.49-.326.327-.49.72-.49 1.177 0 .459.164.851.49 1.178zm8.334 0c.326.326.718.49 1.177.49.458 0 .85-.164 1.177-.49.326-.327.49-.72.49-1.178 0-.458-.164-.85-.49-1.177a1.605 1.605 0 00-1.177-.49c-.459 0-.851.164-1.177.49-.327.327-.49.72-.49 1.177 0 .459.163.851.49 1.178zm3.635-14.51H4.333l-.562-1.188a.777.777 0 00-.313-.354.838.838 0 00-.437-.125H1.667a.806.806 0 00-.594.24.806.806 0 00-.24.593c0 .236.08.434.24.594.16.16.358.24.594.24H2.5l3 6.332-1.125 2.042c-.292.542-.278 1.087.042 1.636.32.548.791.822 1.416.822H15c.236 0 .434-.08.594-.24.16-.159.24-.357.24-.593a.806.806 0 00-.24-.594.806.806 0 00-.594-.24H5.833l.917-1.666h6.208c.306 0 .587-.076.844-.229a1.67 1.67 0 00.615-.646l2.958-5.333a.84.84 0 00-.02-.865c-.168-.284-.41-.427-.73-.427zm-6.91 2.632a.187.187 0 10-.264-.265L8.2 6.95a.188.188 0 000 .265l1.25 1.25a.187.187 0 10.265-.265l-.93-.93h2.88a.187.187 0 100-.375h-2.88l.93-.93z"
                      clipRule="evenodd"
                    ></path>
                  </svg>
                ),
              },

          isPersonalFinance
            ? null
            : {
                label: "quotation",
                id: ADD_SHORTCUT_ID.quotation,
                key: `${altKey} Q`,
                icon: (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="20"
                    height="20"
                    fill="none"
                    viewBox="0 0 20 20"
                  >
                    <mask
                      id="mask0_6996_89029"
                      style={{ maskType: "alpha" }}
                      width="20"
                      height="20"
                      x="0"
                      y="0"
                      maskUnits="userSpaceOnUse"
                    >
                      <path fill="#D9D9D9" d="M0 0H20V20H0z"></path>
                    </mask>
                    <g mask="url(#mask0_6996_89029)">
                      <path
                        fill="currentColor"
                        d="M14.167 16.666a.4.4 0 00.291-.125.4.4 0 00.125-.291v-2.5a.4.4 0 00-.125-.292.4.4 0 00-.291-.125.4.4 0 00-.292.125.4.4 0 00-.125.292v2.5a.4.4 0 00.125.291.4.4 0 00.292.125zm0-4.166a.4.4 0 00.291-.125.4.4 0 00.125-.292.4.4 0 00-.125-.292.4.4 0 00-.583 0 .4.4 0 000 .584.4.4 0 00.292.125zm0 5.833c-1.153 0-2.136-.406-2.948-1.219C10.406 16.302 10 15.32 10 14.166c0-1.152.406-2.135 1.219-2.947.812-.813 1.795-1.22 2.948-1.22 1.152 0 2.135.407 2.948 1.22.812.812 1.218 1.795 1.218 2.947 0 1.153-.406 2.136-1.218 2.948-.813.813-1.796 1.22-2.948 1.22zM10.833 7.5h3.334L10 3.333v3.333c0 .237.08.435.24.594.16.16.357.24.593.24zM4.167 18.333c-.459 0-.851-.163-1.177-.49a1.605 1.605 0 01-.49-1.177V3.333c0-.458.163-.85.49-1.177.326-.326.718-.49 1.177-.49h5.979a1.645 1.645 0 011.166.48l4.042 4.041a1.644 1.644 0 01.48 1.167v.27a.72.72 0 01-.282.584.788.788 0 01-.656.167 6.754 6.754 0 00-.73-.042c-.791 0-1.537.15-2.239.448A5.965 5.965 0 0010.083 10H6.667a.806.806 0 00-.594.24.806.806 0 00-.24.593c0 .236.08.434.24.594.16.16.358.24.594.24h2.229a5.766 5.766 0 00-.5 1.666h-1.73a.806.806 0 00-.593.24.806.806 0 00-.24.593c0 .237.08.434.24.594.16.16.358.24.594.24h1.729c.07.403.173.795.312 1.177.14.382.32.746.542 1.094.153.236.17.472.052.708-.118.236-.302.354-.552.354H4.167z"
                      ></path>
                    </g>
                  </svg>
                ),
              },
          isPersonalFinance || !isDeliveryNoteEnabled
            ? null
            : {
                label: "deliveryNote",
                id: ADD_SHORTCUT_ID.deliveryNote,
                key: `${altKey} V`,
                icon: <DeliveryNoteIcon />,
              },
          isPersonalFinance || !isSalesPurchaseOrderEnabled
            ? null
            : {
                label: "salesOrder",
                id: ADD_SHORTCUT_ID.salesOrder,
                key: `${altKey} F`,
                icon: (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="20"
                    height="20"
                    fill="none"
                    viewBox="0 0 16 16"
                  >
                    <path
                      fill="currentColor"
                      d="M11.532 2q.47 0 .803.336.332.336.332.81v3.998a3.6 3.6 0 0 0-.941-.271V3.146a.19.19 0 0 0-.061-.134.18.18 0 0 0-.133-.062H3.135a.19.19 0 0 0-.133.062.19.19 0 0 0-.06.134v8.708h3.896q.06.375.177.721.115.346.31.657l-.057.059-.828-.737-.892.779-.894-.78-.892.78-.893-.78-.869.78V3.146q0-.474.332-.81A1.1 1.1 0 0 1 3.135 2zm-4.36 7.373q-.106.228-.178.462-.073.235-.114.488H3.81v-.95zm3.401-2.462q-.646.03-1.219.283-.57.252-1.023.667h-4.52v-.95zm.283-2.462V5.4H3.811v-.95z"
                    ></path>
                    <rect
                      width="5.994"
                      height="5.994"
                      x="8.336"
                      y="8.336"
                      fill="currentColor"
                      stroke="currentColor"
                      strokeWidth="0.672"
                      rx="2.997"
                    ></rect>
                    <g clipPath="url(#clip0_1184_16891)">
                      <path
                        fill="#fff"
                        d="M10.166 12.5h.238l1.629-1.63-.237-.237-1.63 1.63zm-.166.333a.16.16 0 0 1-.12-.048.16.16 0 0 1-.047-.118v-.405a.33.33 0 0 1 .096-.233l2.104-2.1a.4.4 0 0 1 .11-.07.345.345 0 0 1 .256 0 .3.3 0 0 1 .109.074l.23.234q.05.045.072.108a.36.36 0 0 1 0 .252.3.3 0 0 1-.073.11l-2.1 2.1a.32.32 0 0 1-.233.096zm1.912-2.079-.117-.12.238.237z"
                      ></path>
                    </g>
                    <defs>
                      <clipPath id="clip0_1184_16891">
                        <path fill="#fff" d="M9.334 9.333h4v4h-4z"></path>
                      </clipPath>
                    </defs>
                  </svg>
                ),
              },
          isPersonalFinance || !isSalesPurchaseOrderEnabled
            ? null
            : {
                label: "purchaseOrder",
                id: ADD_SHORTCUT_ID.purchaseOrder,
                key: `${altKey} G`,
                icon: <PurchaseOrderIcon />,
              },
          {
            label: "expense",
            id: ADD_SHORTCUT_ID.expense,
            key: `${altKey} E`,
            icon: (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                fill="none"
                viewBox="0 0 20 20"
              >
                <mask
                  id="mask0_6996_89026"
                  style={{ maskType: "alpha" }}
                  width="20"
                  height="20"
                  x="0"
                  y="0"
                  maskUnits="userSpaceOnUse"
                >
                  <path fill="#D9D9D9" d="M0 0H20V20H0z"></path>
                </mask>
                <g mask="url(#mask0_6996_89026)">
                  <path
                    fill="currentColor"
                    d="M4.167 17.5c-.459 0-.851-.163-1.177-.49a1.605 1.605 0 01-.49-1.177V4.167c0-.459.163-.851.49-1.177.326-.327.718-.49 1.177-.49h11.666c.459 0 .851.163 1.177.49.327.326.49.718.49 1.177h-6.667c-.986 0-1.788.309-2.406.927C7.81 5.712 7.5 6.514 7.5 7.5v5c0 .986.309 1.788.927 2.406.618.618 1.42.927 2.406.927H17.5c0 .459-.163.851-.49 1.177-.326.327-.718.49-1.177.49H4.167zm6.666-3.333c-.458 0-.85-.163-1.177-.49a1.605 1.605 0 01-.49-1.177v-5c0-.458.164-.85.49-1.177.327-.326.719-.49 1.177-.49h5.834c.458 0 .85.164 1.177.49.326.326.49.719.49 1.177v5c0 .458-.164.85-.49 1.177-.327.327-.719.49-1.177.49h-5.834zm2.5-2.917c.361 0 .66-.118.896-.354s.354-.535.354-.896-.118-.66-.354-.896a1.214 1.214 0 00-.896-.354c-.36 0-.66.118-.896.354a1.214 1.214 0 00-.354.896c0 .361.118.66.354.896.237.236.535.354.896.354z"
                  ></path>
                </g>
              </svg>
            ),
          },
          isPersonalFinance
            ? null
            : {
                id: ADD_SHORTCUT_ID.item,
                label: "addItem",
                key: `${altKey} M`,
                icon: (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="20"
                    height="20"
                    fill="none"
                    viewBox="0 0 20 20"
                  >
                    <mask
                      id="mask0_6996_89023"
                      style={{ maskType: "alpha" }}
                      width="20"
                      height="20"
                      x="0"
                      y="0"
                      maskUnits="userSpaceOnUse"
                    >
                      <path fill="#D9D9D9" d="M0 0H20V20H0z"></path>
                    </mask>
                    <g mask="url(#mask0_6996_89023)">
                      <path
                        fill="currentColor"
                        d="M9.167 18.104v-7.625L2.5 6.625v6.687a1.624 1.624 0 00.833 1.438l5.834 3.354zm1.666 0l5.834-3.354a1.624 1.624 0 00.833-1.438V6.625l-6.667 3.854v7.625zm3.313-11.458l2.458-1.438-5.77-3.312a1.638 1.638 0 00-.834-.23c-.292 0-.57.077-.833.23l-1.646.937 6.625 3.813zM10 9.04l2.48-1.416-6.605-3.833-2.5 1.437L10 9.041z"
                      ></path>
                    </g>
                  </svg>
                ),
              },
          {
            id: ADD_SHORTCUT_ID.party,
            label: "party",
            key: `${altKey} N`,
            icon: (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                fill="none"
                viewBox="0 0 20 20"
              >
                <path
                  fill="currentColor"
                  d="M15 9.167h-1.667a.806.806 0 01-.593-.24.806.806 0 01-.24-.593c0-.237.08-.435.24-.594.16-.16.357-.24.593-.24H15V5.833c0-.236.08-.434.24-.593.16-.16.357-.24.593-.24.237 0 .434.08.594.24.16.16.24.357.24.593V7.5h1.666c.237 0 .434.08.594.24.16.16.24.357.24.594 0 .236-.08.434-.24.593a.806.806 0 01-.594.24h-1.666v1.667c0 .236-.08.434-.24.593a.806.806 0 01-.594.24.806.806 0 01-.593-.24.806.806 0 01-.24-.593V9.167zM7.5 10a3.21 3.21 0 01-2.354-.979 3.21 3.21 0 01-.98-2.354c0-.917.327-1.702.98-2.354a3.21 3.21 0 012.354-.98 3.21 3.21 0 012.354.98 3.21 3.21 0 01.98 2.354 3.21 3.21 0 01-.98 2.354 3.21 3.21 0 01-2.354.98zM.833 15v-.666c0-.473.122-.907.365-1.303a2.43 2.43 0 01.969-.906 12.37 12.37 0 012.625-.969 11.464 11.464 0 012.708-.322c.917 0 1.82.107 2.708.322a12.37 12.37 0 012.625.97c.403.208.726.51.97.905.242.396.364.83.364 1.303V15c0 .459-.163.85-.49 1.177-.326.327-.719.49-1.177.49h-10c-.458 0-.85-.163-1.177-.49A1.605 1.605 0 01.833 15z"
                ></path>
              </svg>
            ),
          },
          // filter null
        ].filter(Boolean),

    toPages: [
      { label: "dashboard", key: "Shift + D" },
      { label: "parties", key: "Shift + P" },
      isPersonalFinance ? null : { label: "inventory", key: "Shift + I" },
      { label: "expense", key: "Shift + E" },
      { label: "quickPOS", key: "Shift + Q" },
      { label: "settings", key: "Shift + S" },
      { label: "reports", key: "Shift + R" },
      { label: "helpAndSupport", key: "Shift + H" },
      { label: "keyboardShortcuts", key: "Shift + K" },
      { label: "toggleSidebar", key: "Shift + M" },
      { label: "closeDialog", key: "Esc" },
    ].filter(Boolean),
  };
}

function LanguageSwitch() {
  const [selectedLanguage, setSelectedLanguage] = useLanguage();

  // Note: The font's className must be applied to <body>.
  // If useLanguage() is not called anywhere, pages will fall back to system fonts.
  // To prevent this, we ensure useLanguage() is always invoked here.
  if (!region.hasMoreThanOneLanguage) return;

  return (
    <Select
      value={selectedLanguage}
      onValueChange={(language) => {
        setSelectedLanguage(language);
      }}
    >
      <Tooltip>
        <TooltipTrigger asChild>
          <SelectTrigger intent="ghost" hideEndIcon>
            <SelectValue>
              {selectedLanguage && (
                <div className="flex gap-x-2 items-center">
                  <figure className="relative w-4 h-3 overflow-hidden">
                    <Image
                      fill
                      src={selectedLanguage.flag}
                      alt={`${selectedLanguage.name}`}
                    />
                  </figure>
                </div>
              )}
            </SelectValue>
          </SelectTrigger>
        </TooltipTrigger>
        <TooltipContent title="language" />
      </Tooltip>

      <SelectContent>
        {region.languages.map((language) => (
          <SelectItem key={language.name} value={language} className="px-2">
            <div className="flex gap-2 overflow-hidden items-center">
              <figure className="relative w-4 h-3 overflow-hidden">
                <Image src={language.flag} alt={`${language.name}`} fill />
              </figure>
              <p>{language.nativeName}</p>
            </div>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

import React, { useState } from "react";
import { cn } from "@/utils";
import Image from "next/image";
import { BodySm } from "@/components/ui/typography";
import { FormControl } from "@/components/ui/form";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxLoader,
} from "@/components/ui/combobox";
import { useDebounce } from "@/hooks/use-debounce";
import { useFetchNextDataOnBottomReached } from "@/hooks/use-fetch-next-data-on-bottom-reached";
import { PlusIcon } from "./icons";
import { useToast } from "@/hooks/use-toast";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import {
  useCreateOrUpdateParty,
  useInfinitePartiesSearchList,
} from "@/features/parties/queries-mutations";
import { INVOICE_TYPE_TITLE_CASH } from "./sales/create-edit-invoice-form";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import { TABLE_FALLBACK_TEXT } from "@/data/constants";
import mixpanel from "@/lib/mixpanel";
import { useTranslation } from "next-i18next";

const PartiesCombobox = React.forwardRef(function (
  {
    value,
    viewOnCashItem = false,
    disabled,
    onChange,
    placeholder = "Search for party",
    className,
    contentClassname,
    autoFocus = false,
    type,
    ...props
  },
  ref,
) {
  const { t } = useTranslation();
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebounce(query);

  const { data, isLoading, isFetching, fetchNextPage, isFetchingNextPage } =
    useInfinitePartiesSearchList({
      params: {
        search: debouncedQuery,
        ordering: "name",
      },
      gcTime: 0,
    });

  const partiesCount = data?.pages?.[0]?.count ?? 0;
  const partiesData = data?.pages.flatMap((page) => page.results);

  const [selectContainerRef, fetchMoreOnBottomReached] =
    useFetchNextDataOnBottomReached({
      fetchNextPage,
      isFetching,
      totalFetchedCount: partiesData?.length,
      totalDbRowCount: partiesCount,
    });

  const { toast } = useToast();

  const createPartyMutation = useCreateOrUpdateParty({
    mode: "add",
    onSuccess: (response) => {
      mixpanel.trackCreateParty({
        type: response.party_type,
        email: response.email,
        address: response.address,
        category: response.category_name,
        image: response.party_image,
        openingBalanceAmount: response.opening_balance,
        panNumber: response.pan_number,
      });
      onChange(response);
    },

    onError: ({ response }) => {
      const errorMessage =
        response?.data?.detail?.non_field_errors?.[0] ??
        response?.data?.detail?.name?.[0] ??
        response?.data?.detail;
      onChange("");
      return toast({
        intent: "destructiveOutline",
        title: errorMessage || t("somethingWentWrong"),
      });
    },
  });

  const isPermissionCreateCustomer = useStaffPermissionCheck("create_customer");
  const translatedInvoiceTitle = t(INVOICE_TYPE_TITLE_CASH[type]);
  const isPermissionCreateSupplier = useStaffPermissionCheck("create_supplier");

  return (
    <Combobox
      by="idx"
      immediate
      disabled={disabled}
      value={value}
      onChange={(value) => {
        if (query?.length > 100) {
          return toast({
            title: t("partyName100Limit"),
            intent: "destructiveOutline",
          });
        }
        onChange(value);
        if (value?.idx === null) {
          createPartyMutation.mutate({
            formData: {
              name: query,
              party_type: isPermissionCreateCustomer ? "customer" : "supplier",
            },
          });
        }
      }}
    >
      <FormControl>
        <ComboboxInput
          ref={ref}
          intent="transparent"
          autoFocus={autoFocus}
          placeholder={t(placeholder)}
          disabled={disabled}
          displayValue={(val) => val?.name}
          className={cn("pr-8", className)}
          onChange={(event) => {
            const typedValue = event.target.value;
            if (
              viewOnCashItem &&
              typedValue?.toLowerCase() ===
                translatedInvoiceTitle?.toLowerCase()
            ) {
              onChange({
                idx: "cash",
                name: translatedInvoiceTitle,
              });
            }
            setQuery(event.target.value);
          }}
          {...props}
        />
      </FormControl>
      <ComboboxContent
        portal={false}
        ref={selectContainerRef}
        afterLeave={() => setQuery("")}
        className={cn(
          "max-h-[250px] z-50 w-full flex flex-col px-0",
          contentClassname,
        )}
      >
        <div
          onScroll={fetchMoreOnBottomReached}
          className="overflow-y-auto scrollbar-thin flex-1 px-2"
        >
          {query.length > 0 &&
          partiesCount < 1 &&
          !isPermissionCreateCustomer &&
          !isPermissionCreateSupplier ? (
            <ComboboxEmpty />
          ) : isLoading ? (
            <ComboboxLoader />
          ) : partiesCount < 1 && !viewOnCashItem ? (
            <ComboboxEmpty />
          ) : (
            <>
              {viewOnCashItem && !query.length && (
                <ComboboxItem
                  className="break-all"
                  value={{
                    idx: "cash",
                    name: translatedInvoiceTitle,
                  }}
                >
                  <div className="flex justify-start gap-2 items-center">
                    <Image
                      src="/img/cash-sale.png"
                      alt="cash sale"
                      width={24}
                      height={24}
                      className="rounded-3"
                    />
                    <BodySm className="text-default">
                      {translatedInvoiceTitle}
                    </BodySm>
                  </div>
                </ComboboxItem>
              )}
              {partiesData?.map((party) => {
                return (
                  <PartiesListComboboxItem key={party.idx} party={party} />
                );
              })}
            </>
          )}
          {isFetchingNextPage && <ComboboxLoader />}
        </div>
        {(isPermissionCreateCustomer || isPermissionCreateSupplier) &&
          query && (
            <div className="border-t border-disabled bg-secondary sticky bottom-0 z-10">
              <ComboboxItem
                className="break-all"
                value={
                  query?.toLowerCase() === translatedInvoiceTitle?.toLowerCase()
                    ? { idx: "cash", name: translatedInvoiceTitle }
                    : { idx: null, name: debouncedQuery, balance: 0 }
                }
              >
                <span className="mr-2">
                  <PlusIcon />
                </span>
                {t("addPartiesFill", { name: query })}
              </ComboboxItem>
            </div>
          )}
      </ComboboxContent>
    </Combobox>
  );
});

function PartiesListComboboxItem({ party }) {
  const currencyFormatter = useCurrencyPositionFormatter();

  const isPermissionViewParty = useStaffPermissionCheck(
    `view_${party?.party_type}`,
  );
  return (
    <ComboboxItem
      value={isPermissionViewParty ? party : { ...party, balance: null }}
    >
      <div className="flex gap-2 justify-start items-center mr-2">
        <figure className="size-[24px] relative overflow-hidden flex-shrink-0">
          <Image
            src={party?.party_image || "/img/avatar.png"}
            alt={`avatar of ${party.name}`}
            fill
            style={{ objectFit: "cover" }}
            className="rounded-3"
          />
        </figure>
        {party.name}
      </div>
      {isPermissionViewParty ? (
        <BodySm
          className={cn(
            "text-primary ml-auto text-nowrap",
            party.balance === 0 && "text-default",
            party.balance < 0 && "text-error",
          )}
        >
          {currencyFormatter(Math.abs(party?.balance ?? 0))}
        </BodySm>
      ) : (
        <div className="ml-auto">{TABLE_FALLBACK_TEXT}</div>
      )}
    </ComboboxItem>
  );
}

function ComboboxItemEmptyParties({ debouncedQuery, query, type }) {
  const { t } = useTranslation();
  const translatedInvoiceTitle = t(INVOICE_TYPE_TITLE_CASH[type]);
  const isPermissionCreateCustomer = useStaffPermissionCheck("create_customer");
  const isPermissionCreateSupplier = useStaffPermissionCheck("create_supplier");

  return (
    <>
      {isPermissionCreateCustomer || isPermissionCreateSupplier ? (
        <ComboboxItem
          className="break-all"
          value={
            query?.toLowerCase() === translatedInvoiceTitle?.toLowerCase()
              ? { idx: "cash", name: translatedInvoiceTitle }
              : { idx: null, name: debouncedQuery, balance: 0 }
          }
        >
          <span className="mr-2">
            <PlusIcon />
          </span>
          {t("addPartiesFill", { name: query })}
        </ComboboxItem>
      ) : (
        <ComboboxEmpty />
      )}
    </>
  );
}

PartiesCombobox.displayName = "PartiesCombobox";

export { PartiesCombobox };

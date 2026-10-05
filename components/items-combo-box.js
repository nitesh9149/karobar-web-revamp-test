import {
  Combobox,
  ComboboxContent,
  ComboboxInput,
  ComboboxItem,
  ComboboxLoader,
} from "@/components/ui/combobox";
import { FormControl } from "./ui/form";
import React, { Fragment, useState } from "react";
import { BodySm, BodyXs } from "./ui/typography";
import { useDebounce } from "@/hooks/use-debounce";
import { useInfiniteInventorySearchList } from "@/query-mutations/inventory";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { useFetchNextDataOnBottomReached } from "@/hooks/use-fetch-next-data-on-bottom-reached";
import { PlusIcon } from "./icons";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { capitalize, cn, getFirstCharUpperCase } from "@/utils";
import { TABLE_FALLBACK_TEXT } from "@/data/constants";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import { useTranslation } from "@/lib/next-i18next";
import { usePrivacyMode } from "@/hooks/use-privacy-mode";

const ItemsComboBox = React.forwardRef(function ItemsSearchComboBox(
  {
    value,
    onChange,
    className,
    addNewRow,
    isInvoiceInput = false,
    isPurchase,
    ...props
  },
  ref,
) {
  const { t } = useTranslation();
  const [query, setQuery] = useState("");
  const [isContentOpen, setIsContentOpen] = useState(false);
  const currencyFormatter = useCurrencyPositionFormatter();
  const debouncedQuery = useDebounce(query);
  const hasHidePurchasePrice = useStaffPermissionCheck("hide_purchase_price");
  const privacyMode = usePrivacyMode();

  const { data, isFetchingNextPage, fetchNextPage, isFetching } =
    useInfiniteInventorySearchList({
      search: debouncedQuery,
      ordering: "name",
    });

  const itemsCount = data?.pages?.[0]?.count ?? 0;
  const items = data?.pages.flatMap((page) => page.results);

  const [selectContainerRef, fetchMoreOnBottomReached] =
    useFetchNextDataOnBottomReached({
      fetchNextPage,
      isFetching,
      totalFetchedCount: items?.length,
      totalDbRowCount: itemsCount,
    });
  const isPermissionCreatePurchase = useStaffPermissionCheck("create_purchase");

  const isPermissionCreateSale = useStaffPermissionCheck("create_sale");

  const isSaleOrPurchasePermmission =
    !isPermissionCreatePurchase || !isPermissionCreateSale;

  const isPermissionCreateItem = useStaffPermissionCheck("create_item");

  return (
    <Combobox
      immediate
      value={value}
      onChange={onChange}
      className={cn(isInvoiceInput && "h-full")}
    >
      <FormControl>
        <ComboboxInput
          ref={ref}
          className={className}
          isInvoiceInput={isInvoiceInput}
          intent="transparent"
          placeholder={t("enterItemName")}
          onFocus={() => !isContentOpen && setIsContentOpen(true)}
          displayValue={(item) => item?.name}
          onChange={(event) => {
            setQuery(event.target.value);
            addNewRow();
          }}
          isIconDisplay={false}
          {...props}
        />
      </FormControl>
      <ComboboxContent
        anchor="bottom start"
        className="w-[650px] px-0 bg-secondary z-50 !max-h-[300px] flex flex-col"
        ref={selectContainerRef}
        afterLeave={() => setQuery("")}
      >
        <div
          className="overflow-y-auto flex-1 scrollbar-thin"
          onScroll={fetchMoreOnBottomReached}
        >
          {items?.length ? (
            <>
              <ComboboxItem
                disabled
                className="border-b border-disabled rounded-none"
              >
                {/* Table Header */}
                <div
                  className={cn(
                    "grid grid-cols-6 gap-x-3 w-full",
                    isSaleOrPurchasePermmission && "grid-cols-4",
                  )}
                >
                  <BodyXs className="col-span-2 font-medium text-default-secondary">
                    {t("itemName")}
                  </BodyXs>
                  <BodyXs className="font-medium text-default-secondary">
                    {t("quantity")}
                  </BodyXs>
                  {isPermissionCreateSale && (
                    <BodyXs className="font-medium text-default-secondary">
                      {t("salesPrice")}
                    </BodyXs>
                  )}
                  {(isPurchase ||
                    (isPermissionCreatePurchase && !hasHidePurchasePrice)) && (
                    <BodyXs className="font-medium text-default-secondary">
                      {t("purchasePrice")}
                    </BodyXs>
                  )}
                </div>
              </ComboboxItem>
              {items?.map((item) => (
                <ComboboxItem
                  className="border-b border-disabled rounded-none"
                  key={item.idx}
                  value={item}
                >
                  {/* Item row */}
                  <div
                    className={cn(
                      "grid grid-cols-6 gap-x-3 items-center flex-grow",
                      isSaleOrPurchasePermmission && "grid-cols-4",
                    )}
                  >
                    <div className="flex gap-3 items-center col-span-2">
                      <Avatar className="h-6">
                        <AvatarImage src={item?.item_image} alt={item?.name} />
                        <AvatarFallback className="text-14">
                          {getFirstCharUpperCase(item?.name)}
                        </AvatarFallback>
                      </Avatar>
                      <BodySm className="break-all">{item?.name}</BodySm>
                    </div>
                    <div>
                      {item?.item_type === "service" ? (
                        TABLE_FALLBACK_TEXT
                      ) : (
                        <BodySm className="text-default">
                          {item?.net_quantity} {item?.primary_unit_title}
                        </BodySm>
                      )}
                    </div>
                    {isPermissionCreateSale && (
                      <div>
                        <BodySm>{currencyFormatter(item.sales_price)}</BodySm>
                      </div>
                    )}
                    {(isPurchase ||
                      (!hasHidePurchasePrice &&
                        isPermissionCreatePurchase)) && (
                      <div>
                        <BodySm>
                          {currencyFormatter(item.purchase_price, {
                            privacyMode: !isPurchase && privacyMode,
                            formattedStr: TABLE_FALLBACK_TEXT,
                          })}
                        </BodySm>
                      </div>
                    )}
                  </div>
                </ComboboxItem>
              ))}
            </>
          ) : !isPermissionCreateItem ? (
            <ComboboxItem>{t("noItemsFound")}</ComboboxItem>
          ) : null}
          {isFetchingNextPage && <ComboboxLoader />}
        </div>

        {/* Fixed Footer Button */}
        {isPermissionCreateItem && (
          <div className="border-t border-disabled bg-secondary sticky bottom-0 z-10">
            <ComboboxItem
              className="w-full"
              value={{ idx: null, name: debouncedQuery }}
              as="button"
            >
              <Fragment>
                <span className="mr-2">
                  <PlusIcon />
                </span>
                {t(query ? "addToItemsFill" : "addNewItem", { text: query })}
              </Fragment>
            </ComboboxItem>
          </div>
        )}
      </ComboboxContent>
    </Combobox>
  );
});

function ComboboxItemEmpty({ debouncedQuery, query }) {
  const { t } = useTranslation();
  const isPermissionCreateItem = useStaffPermissionCheck("create_item");
  return (
    <>
      {!isPermissionCreateItem ? (
        <ComboboxItem>{t("noItemsFound")}</ComboboxItem>
      ) : (
        <ComboboxItem
          className="border-b border-disabled rounded-none w-full"
          value={{ idx: null, name: debouncedQuery }}
          as="button"
        >
          <Fragment>
            <span className="mr-2">
              <PlusIcon />
            </span>
            {t(query ? "addToItemsFill" : "addNewItem", { text: query })}
          </Fragment>
        </ComboboxItem>
      )}
    </>
  );
}

ItemsComboBox.displayName = "ItemsComboBox";

export { ItemsComboBox };

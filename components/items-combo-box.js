import {
  Combobox,
  ComboboxContent,
  ComboboxInput,
  ComboboxItem,
  ComboboxLoader,
} from "@/components/ui/combobox";
import { FormControl } from "./ui/form";
import React, { useState } from "react";
import { BodySm, BodyXs } from "./ui/typography";
import { useDebounce } from "@/hooks/use-debounce";
import { useInfiniteInventoryList } from "@/query-mutations/inventory";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { useFetchNextDataOnBottomReached } from "@/hooks/use-fetch-next-data-on-bottom-reached";
import { PlusIcon } from "./icons";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";

const ItemsComboBox = React.forwardRef(function ItemsSearchComboBox(
  {
    value,
    onChange,
    className,
    isInvoiceInput = false,
    openAddnewItem,
    fillBillingItem,
    totalFields,
    index,
    append,
    ...props
  },
  ref
) {
  const [query, setQuery] = useState("");
  const [isContentOpen, setIsContentOpen] = useState(false);
  const currencyFormatter = useCurrencyPositionFormatter();
  const debouncedQuery = useDebounce(query);

  const { data, isFetchingNextPage, fetchNextPage, isFetching } =
    useInfiniteInventoryList({
      search: debouncedQuery,
      ordering: "-created_on",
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
  return (
    <Combobox
      immediate
      value={value}
      onChange={(value, e) => {
        onChange(value);
        if (value?.idx === null) {
          openAddnewItem(value?.name);
        } else if (value) {
          fillBillingItem(value);
          if (index === totalFields - 1) {
            append(
              {
                name: "",
                quantity: "",
                rate: "",
                discountPercent: "",
                discountAmount: "",
                taxPercent: "",
                taxAmount: "",
                amount: "",
              },
              { shouldFocus: false }
            );
          }
        }
      }}
    >
      <FormControl>
        <ComboboxInput
          ref={ref}
          className={className}
          isInvoiceInput={isInvoiceInput}
          intent="transparent"
          placeholder="Enter Item Name"
          onFocus={() => !isContentOpen && setIsContentOpen(true)}
          displayValue={(item) => item?.name}
          onChange={(event) => {
            setQuery(event.target.value);
            if (index === totalFields - 1) {
              append(
                {
                  name: "",
                  quantity: "",
                  rate: "",
                  discountPercent: "",
                  discountAmount: "",
                  taxPercent: "",
                  taxAmount: "",
                  amount: "",
                },
                { shouldFocus: false }
              );
            }
          }}
          isIconDisplay={false}
          {...props}
        />
      </FormControl>
      <ComboboxContent
        anchor="bottom start"
        className="min-w-[550px] px-0 bg-secondary scrollbar-thin z-50"
        onScroll={fetchMoreOnBottomReached}
        ref={selectContainerRef}
        afterLeave={() => setQuery("")}
      >
        {items?.length ? (
          <>
            <ComboboxItem className="border-b border-disabled rounded-none">
              <div className="grid grid-cols-5 gap-x-3 w-full">
                <BodyXs className="col-span-2 font-medium text-default-secondary">
                  Item Name
                </BodyXs>
                <BodyXs className="font-medium text-default-secondary">
                  Quantity
                </BodyXs>
                <BodyXs className="font-medium text-default-secondary">
                  Sales Price
                </BodyXs>
                <BodyXs className="font-medium text-default-secondary">
                  Purchase Price
                </BodyXs>
              </div>
            </ComboboxItem>
            {items?.map((item) => (
              <ComboboxItem
                className="border-b border-disabled rounded-none"
                key={item.idx}
                value={item}
              >
                <div className="grid grid-cols-5 gap-x-3 items-center flex-grow">
                  <div className="flex gap-3 items-center col-span-2">
                    <Avatar className="w-6">
                      <AvatarImage
                        src={item?.image_1 || item?.image_2 || item?.image_3}
                        alt={item?.name}
                      />
                      <AvatarFallback className="text-14">
                        {item?.name[0]}
                      </AvatarFallback>
                    </Avatar>
                    <BodySm className="max-w-32 truncate flex-grow">
                      {item?.name}
                    </BodySm>
                  </div>
                  <div>
                    <BodySm className="text-default">
                      {item?.net_quantity} {item?.primary_unit_title}
                    </BodySm>
                  </div>
                  <div>
                    <BodySm>
                      {item?.sales_price
                        ? currencyFormatter(item.sales_price)
                        : TABLE_FALLBACK_TEXT}
                    </BodySm>
                  </div>
                  <div>
                    <BodySm>
                      {item?.purchase_price
                        ? currencyFormatter(item.purchase_price)
                        : TABLE_FALLBACK_TEXT}
                    </BodySm>
                  </div>
                </div>
              </ComboboxItem>
            ))}
          </>
        ) : (
          <ComboboxItem
            className="border-b border-disabled rounded-none w-full"
            value={{ idx: null, name: debouncedQuery }}
            as="button"
          >
            <span className="mr-2">
              <PlusIcon />
            </span>
            Add {query ? `"${query}" to items` : "new item"}
          </ComboboxItem>
        )}
        {isFetchingNextPage && <ComboboxLoader />}
      </ComboboxContent>
    </Combobox>
  );
});
ItemsComboBox.displayName = "ItemsComboBox";
export { ItemsComboBox };

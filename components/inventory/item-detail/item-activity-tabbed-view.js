"use client";

import { DateTooltip } from "@/components/date-tooltip";
import { ExpandableSearch } from "@/components/expandable-search";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableSkeleton,
} from "@/components/ui/table";
import { HeadingLg } from "@/components/ui/typography";
import { TABLE_FALLBACK_TEXT } from "@/data/constants";
import { useInfiniteInventoryTransactions } from "@/query-mutations/inventory";
import { cn } from "@/utils";
import { useState } from "react";
import { TableEmptySection } from "./table-empty";
import { RemarkHoverCard } from "@/components/hover-cards";
import {
  Select,
  SelectContent,
  SelectItemWithItemText,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useDebounce } from "@/hooks/use-debounce";
import { Badge } from "@/components/ui/badge";
import { useQuantityFormatter } from "@/hooks/use-quantity-formatter";
import { useFetchNextDataOnBottomReached } from "@/hooks/use-fetch-next-data-on-bottom-reached";

export function ItemActivityTabbedView({ itemId }) {
  const quantityFormatter = useQuantityFormatter();
  const [itemType, setItemType] = useState(itemTypeOptions[0].value);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search);
  const {
    data: transactions,
    isLoading,
    fetchNextPage,
    isFetching,
    isFetchingNextPage,
  } = useInfiniteInventoryTransactions(itemId, {
    q: debouncedSearch,
    type: itemType === "all" ? "" : itemType,
    ordering: "date",
  });

  const transactionsCount = transactions?.pages?.[0]?.count ?? 0;
  const transactionsData = transactions?.pages.flatMap((page) => page.results);

  const [tableContainerRef, fetchMoreOnBottomReached] =
    useFetchNextDataOnBottomReached({
      fetchNextPage,
      isFetching,
      totalFetchedCount: transactionsData?.length,
      totalDbRowCount: transactionsCount,
    });

  return (
    <div>
      <div className="flex items-center pb-6">
        <HeadingLg>Item Activity ({transactionsCount ?? 0})</HeadingLg>
        <div className="ml-auto flex gap-x-3">
          <ExpandableSearch value={search} onChange={setSearch} />
          <Select value={itemType} onValueChange={setItemType}>
            <SelectTrigger intent="outline">
              <SelectValue placeholder="Type" />
            </SelectTrigger>
            <SelectContent align="end">
              {itemTypeOptions.map(({ label, value }) => (
                <SelectItemWithItemText key={value} value={value}>
                  {label}
                </SelectItemWithItemText>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      {!isLoading && transactionsCount < 1 ? (
        <TableEmptySection title="Item Activity" />
      ) : (
        <Table
          ref={tableContainerRef}
          containerClassName="max-h-[650px] overflow-y-auto"
          onTableContainerScroll={fetchMoreOnBottomReached}
        >
          <TableHeader>
            <TableRow>
              <TableHead>Type</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Change</TableHead>
              <TableHead>Quantity</TableHead>
              <TableHead>Remarks</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableSkeleton col={5} />
            ) : (
              transactionsData?.map(
                ({
                  idx,
                  type_title,
                  net_quantity,
                  quantity,
                  type,
                  date,
                  unit_title,
                  note,
                  low_stock,
                }) => {
                  return (
                    <TableRow key={idx}>
                      <TableCell className="min-w-28">
                        <div>
                          <h3>{type_title}</h3>
                          {/* {isEven ? (
                        <BodyXs className="mt-1">Hari Basnet</BodyXs>
                      ) : (
                        <ImageRow images={images} className="mt-1.5" />
                      )} */}
                        </div>
                      </TableCell>
                      <TableCell className="min-w-28">
                        <DateTooltip date={date} />
                      </TableCell>
                      <TableCell className="min-w-28">
                        <p
                          className={cn(
                            "capitalize text-14 font-medium",
                            type === "reduce"
                              ? "text-secondary-hover"
                              : "text-primary-hover"
                          )}
                        >
                          <span>{type === "reduce" ? "-" : "+"}</span>
                          <span>
                            {quantityFormatter(quantity ?? 0)} {unit_title}
                          </span>
                        </p>
                      </TableCell>
                      <TableCell className="min-w-28">
                        <Badge
                          intent={
                            quantity > low_stock ? "primarySoft" : "errorSoft"
                          }
                        >
                          {quantityFormatter(net_quantity ?? 0)} {unit_title}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {note ? (
                          <RemarkHoverCard className="max-w-40" remark={note} />
                        ) : (
                          TABLE_FALLBACK_TEXT
                        )}
                      </TableCell>
                    </TableRow>
                  );
                }
              )
            )}
            {isFetchingNextPage && <TableSkeleton row={10} col={6} />}
          </TableBody>
        </Table>
      )}
    </div>
  );
}

const itemTypeOptions = [
  {
    label: "All Activity",
    value: "all",
  },
  {
    label: "Sales",
    value: "sales",
  },
  {
    label: "Purchase",
    value: "purchase",
  },
  {
    label: "Added Stock",
    value: "add",
  },
  {
    label: "Reduced Stock",
    value: "reduce",
  },
  {
    label: "Sales Return",
    value: "sales_return",
  },
  {
    label: "Purchase Return",
    value: "purchase_return",
  },
];

const images = [
  "https://images.unsplash.com/photo-1522252234503-e356532cafd5?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8OHx8bWFjYm9va3xlbnwwfHwwfHx8MA%3D%3D",
  "https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8M3x8bGVnb3xlbnwwfHwwfHx8MA%3D%3D",
  "https://images.unsplash.com/photo-1522252234503-e356532cafd5?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8OHx8bWFjYm9va3xlbnwwfHwwfHx8MA%3D%3D",
  "https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8M3x8bGVnb3xlbnwwfHwwfHx8MA%3D%3D",
  "https://images.unsplash.com/photo-1522252234503-e356532cafd5?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8OHx8bWFjYm9va3xlbnwwfHwwfHx8MA%3D%3D",
  "https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8M3x8bGVnb3xlbnwwfHwwfHx8MA%3D%3D",
  "https://images.unsplash.com/photo-1522252234503-e356532cafd5?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8OHx8bWFjYm9va3xlbnwwfHwwfHx8MA%3D%3D",
  "https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8M3x8bGVnb3xlbnwwfHwwfHx8MA%3D%3D",
];

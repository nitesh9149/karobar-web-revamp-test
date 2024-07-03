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
import { useInventoryTransactions } from "@/query-mutations/inventory";
import { cn } from "@/utils";
import Image from "next/image";
import { useState } from "react";
import { TableEmptySection } from "./table-empty";
import RemarkHoverCard from "@/components/remark-hover-card";
import {
  Select,
  SelectContent,
  SelectItemWithItemText,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useDebounce } from "@/hooks/use-debounce";
import { Badge } from "@/components/ui/badge";

export function ItemActivityTabbedView({ itemId }) {
  const [itemType, setItemType] = useState(itemTypeOptions[0].value);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search);
  const { data: transactions, isLoading } = useInventoryTransactions(itemId, {
    q: debouncedSearch,
    type: itemType === "all" ? "" : itemType,
  });

  return (
    <div>
      <div className="flex items-center pb-6">
        <HeadingLg>Item Activity ({transactions?.count ?? 0})</HeadingLg>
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
      {!isLoading && transactions?.count < 1 ? (
        <TableEmptySection title="Item Activity" />
      ) : (
        <Table className="mt-7">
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
              transactions?.count > 0 &&
              transactions?.results?.map(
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
                      <TableCell>
                        <div>
                          <h3>{type_title}</h3>
                          {/* {isEven ? (
                        <BodyXs className="mt-1">Hari Basnet</BodyXs>
                      ) : (
                        <ImageRow images={images} className="mt-1.5" />
                      )} */}
                        </div>
                      </TableCell>
                      <TableCell>
                        <DateTooltip date={date} />
                      </TableCell>
                      <TableCell>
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
                            {parseFloat(quantity ?? 0)} {unit_title}
                          </span>
                        </p>
                      </TableCell>
                      <TableCell>
                        <Badge
                          intent={
                            quantity > low_stock ? "primarySoft" : "errorSoft"
                          }
                        >
                          {parseFloat(net_quantity ?? 0)} {unit_title}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {note ? (
                          <RemarkHoverCard remark={note} />
                        ) : (
                          TABLE_FALLBACK_TEXT
                        )}
                      </TableCell>
                    </TableRow>
                  );
                }
              )
            )}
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

function ImageRow({ noOfPreviews = 3, images, className, ...props }) {
  const totalImagesLeftAfterPreviews = images.length - noOfPreviews;
  return (
    <div className={cn("flex gap-1 ", className)} {...props}>
      {images.slice(0, noOfPreviews).map((image, idx) => (
        <figure
          key={idx}
          className="relative w-6 h-6 rounded-1 overflow-hidden"
        >
          {/* :TODO: fix alt tag */}
          <Image alt="complete" fill className="object-cover" src={image} />
        </figure>
      ))}
      <div className="bg-surface  flex items-center justify-center w-6 h-6 rounded-1">
        <p className="font-medium text-12 text-default">
          +{totalImagesLeftAfterPreviews}
        </p>
      </div>
    </div>
  );
}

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

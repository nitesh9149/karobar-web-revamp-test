"use client";

import DateTooltip from "@/components/date-tooltip";
import { ExpandableSearch } from "@/components/expandable-search";
import { UnfoldIcon } from "@/components/icons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableSkeleton,
} from "@/components/ui/table";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { BodyXs, HeadingLg } from "@/components/ui/typography";
import { TABLE_FALLBACK_TEXT } from "@/data/constants";
import { useInventoryTransactions } from "@/query-mutations/inventory";
import { cn, formatDate } from "@/utils";
import Image from "next/image";
import { useState } from "react";

export function ItemActivityTabbedView({ item }) {
  const [sort, setSort] = useState(sortOptions[0].value);
  const [search, setSearch] = useState("");
  const { data: transactions, isLoading } = useInventoryTransactions({
    id: item?.idx,
    params: { search },
  });
  return (
    <div>
      <div className="flex items-center">
        <HeadingLg>Item Activity ({transactions?.length ?? 0})</HeadingLg>
        <div className="ml-auto flex gap-x-3">
          <ExpandableSearch value={search} onChange={setSearch} />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button size="2" intent="outline" iconStart={UnfoldIcon}>
                Sort
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuRadioGroup value={sort} onValueChange={setSort}>
                {sortOptions.map(({ label, value }) => (
                  <DropdownMenuRadioItem key={value} value={value}>
                    {label}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
      {isLoading ? (
        <TableSkeleton col={6} />
      ) : transactions?.length > 0 ? (
        <Table className="mt-7">
          <TableHeader>
            <TableRow>
              <TableHead>Type</TableHead>
              <TableHead>Batch</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Change</TableHead>
              <TableHead>Quantity</TableHead>
              <TableHead>Remarks</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {transactions.map(
              ({ batch_name, type_title, unit_name, quantity, date, note }) => {
                return (
                  <TableRow key={id}>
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
                    <TableCell>{batch_name || TABLE_FALLBACK_TEXT}</TableCell>
                    <TableCell>
                      <DateTooltip date={date} />
                    </TableCell>
                    <TableCell>
                      <p
                        className={cn(
                          "capitalize text-14 font-medium",
                          isEven ? "text-primary-hover" : "text-secondary-hover"
                        )}
                      >
                        <span>{isEven ? "+" : "-"}</span>
                        <span>10 Box</span>
                      </p>
                    </TableCell>
                    <TableCell>
                      <Badge
                        intent={id % 2 === 0 ? "primarySoft" : "secondarySoft"}
                      >
                        20 PCS
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <HoverCard>
                        <HoverCardTrigger asChild>
                          <button className="max-w-40 truncate">{note}</button>
                        </HoverCardTrigger>
                        <HoverCardContent>
                          <p>{note}</p>
                        </HoverCardContent>
                      </HoverCard>
                    </TableCell>
                  </TableRow>
                );
              }
            )}
          </TableBody>
        </Table>
      ) : (
        <span>not found</span>
      )}
    </div>
  );
}

const sortOptions = [
  {
    label: "All Activity",
    value: "allActivity",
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
    value: "addedStock",
  },
  {
    label: "Reduced Stock",
    value: "reducedStock",
  },
  {
    label: "Sales Return",
    value: "salesReturn",
  },
  {
    label: "Purchase Return",
    value: "purchaseReturn",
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

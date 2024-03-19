"use client";
import React, { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/table";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";
import { formatDate, formatNumber } from "@/lib/utils";
import { Badge } from "../ui/badge";
import { ComponentHeader } from "./component-header";
import { DeleteAllDialog } from "./delete-all-dialog";
import {
  TableActionWrapper,
  TableDeleteAction,
  TableRestoreAction,
} from "./table-actions";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { Button } from "../ui/button";
import { FilterIcon } from "../icons";

export const DeletedSales = () => {
  const [selectedFilter, setSelectedFilter] = useState(salesTypes[0].value);
  return (
    <>
      <ComponentHeader title="Sales">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button intent="outline" size="2" iconStart={FilterIcon}>
              Filter
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuRadioGroup
              value={selectedFilter}
              onValueChange={setSelectedFilter}
            >
              {salesTypes.map(({ label, value }) => (
                <DropdownMenuRadioItem key={value} value={value}>
                  {label}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
        <DeleteAllDialog />
      </ComponentHeader>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Party Name</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Amount</TableHead>
            <TableHead>Deleted Date</TableHead>
            <TableHead>Action</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {new Array(3).fill().map((_, idx) => (
            <TableRow key={idx}>
              <TableCell>Party {idx + 1}</TableCell>
              {/* change based on sales type */}
              <TableCell>
                <Badge intent={idx % 3 !== 2 ? "primarySoft" : "blueSoft"}>
                  {idx % 3 === 0
                    ? "Sales Return #1"
                    : idx % 3 === 1
                    ? "Quotation #1"
                    : "Sales #1"}
                </Badge>
              </TableCell>
              <TableCell>Rs. {formatNumber(7000)}</TableCell>
              <TableCell>
                <Tooltip>
                  <TooltipTrigger>{formatDate(new Date())}</TooltipTrigger>
                  <TooltipContent
                    title={formatDate(new Date(), "dd MMM yyyy h:mm a")}
                  />
                </Tooltip>
              </TableCell>
              <TableCell>
                <TableActionWrapper>
                  <TableRestoreAction
                    title="Restore Invoice?"
                    description="Are you sure you want to restore this invoice?"
                  />
                  <TableDeleteAction description="Are you sure you want to delete this invoice? The invoice cannot be recovered once it has been deleted." />
                </TableActionWrapper>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </>
  );
};

const salesTypes = [
  { label: "All", value: "all" },
  { label: "Sales", value: "sales" },
  { label: "Sales Return", value: "salesReturn" },
  { label: "Quotation", value: "quotation" },
];

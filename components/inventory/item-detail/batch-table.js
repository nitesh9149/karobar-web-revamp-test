import { DateTooltip } from "@/components/date-tooltip";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableSkeleton,
} from "@/components/ui/table";
import React from "react";

export default function BatchTable({ isLoading, batches }) {
  console.log("batches", batches?.results);
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Batch Name</TableHead>
          <TableHead>Stock Quantity</TableHead>
          <TableHead>Mfg Date</TableHead>
          <TableHead>Expiry Date</TableHead>
          <TableHead>Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {isLoading ? (
          <TableSkeleton col={5} />
        ) : (
          batches?.results?.map(
            ({ idx, name, opening_stock, manufacture_date, expiry_date }) => (
              <TableRow key={idx}>
                <TableCell>{name}</TableCell>
                <TableCell>{opening_stock} PCS</TableCell>
                <TableCell>
                  <DateTooltip date={manufacture_date} />
                </TableCell>
                <TableCell>
                  <DateTooltip date={expiry_date} />
                </TableCell>
                <TableCell>
                  <Badge intent="secondarySurface">Expired 3 days go</Badge>
                </TableCell>
              </TableRow>
            )
          )
        )}
      </TableBody>
    </Table>
  );
}

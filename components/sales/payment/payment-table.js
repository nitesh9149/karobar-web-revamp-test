import { PdfIcon } from "@/components/icons";
import { IconButtonLink } from "@/components/ui/icon-button";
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
import React, { useEffect, useRef } from "react";
import { PaymentActions } from "./payment-actions";
import { useInView } from "react-intersection-observer";
import { formatDate } from "date-fns";

const PaymentTable = ({
  type = "Payment In",
  isLoading,
  paymentsData,
  hasNextPage,
  isFetchingNextPage,
  fetchNextPage,
}) => {
  const containerRef = useRef();
  const { ref, inView } = useInView({
    // rootMargin: "0px 0px 100px 0px",
    root: containerRef.current,
  });

  useEffect(() => {
    if (hasNextPage && inView) {
      fetchNextPage();
    }
  }, [fetchNextPage, hasNextPage, inView]);

  return (
    <div ref={containerRef}>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Receipt No.</TableHead>
            <TableHead>Party Name</TableHead>
            <TableHead>Date</TableHead>
            <TableHead>Payment Mode</TableHead>
            <TableHead>Amount</TableHead>
            <TableHead>Action</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading ? (
            <TableSkeleton col={6} />
          ) : (
            paymentsData?.map((payment) => (
              <TableRow key={payment.idx}>
                <TableCell>{payment.number.replace("/", "")}</TableCell>
                <TableCell>{payment?.party_details?.name}</TableCell>
                <TableCell>
                  <Tooltip>
                    <TooltipTrigger>{formatDate(payment.date)}</TooltipTrigger>
                    <TooltipContent
                      title={formatDate(payment.date, "dd MMM yyyy h:mm a")}
                    />
                  </Tooltip>
                </TableCell>
                <TableCell>{payment.from_account_name}</TableCell>
                <TableCell>Rs. {payment.total_amount}</TableCell>
                <TableCell className="flex gap-2">
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <IconButtonLink
                        intent="ghost"
                        href={`/preview-invoice/${payment.type}?invoiceId=${payment.idx}`}
                      >
                        <PdfIcon />
                      </IconButtonLink>
                    </TooltipTrigger>
                    <TooltipContent title="Preview Receipt" />
                  </Tooltip>
                  <PaymentActions type={type} paymentDetails={payment} />
                </TableCell>
              </TableRow>
            ))
          )}
          {isFetchingNextPage && <TableSkeleton cell={6} />}
        </TableBody>
      </Table>
      <div ref={ref}></div>
    </div>
  );
};

export { PaymentTable };

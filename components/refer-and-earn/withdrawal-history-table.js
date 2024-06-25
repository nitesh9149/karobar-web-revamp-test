import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableSkeleton,
} from "@/components/ui/table";
import Image from "next/image";
import { BodySm } from "../ui/typography";
import { Badge } from "../ui/badge";
import { formatDate, formatNumber } from "@/utils";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";

function WithdrawalHistoryTable({ withdrawalList, isLoading }) {
  return (
    <Table containerClassName="border-soft">
      <TableHeader>
        <TableRow>
          <TableHead>Payment Mode</TableHead>
          <TableHead>Requested On</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Amount</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {!isLoading ? (
          withdrawalList?.map(
            ({
              idx,
              payment_mode,
              payment_mode_title,
              created_on,
              status,
              status_title,
              amount,
            }) => {
              return (
                <TableRow key={idx}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      {payment_mode == "esewa" ? (
                        <Image
                          src="/img/esewa.png"
                          width="40"
                          height="40"
                          alt="esewa"
                        />
                      ) : (
                        <Image
                          src="/img/khalti.png"
                          width="40"
                          height="40"
                          alt="khalti"
                        />
                      )}

                      <BodySm className="text-default font-medium">
                        {payment_mode_title}
                      </BodySm>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Tooltip>
                      <TooltipTrigger>{formatDate(created_on)}</TooltipTrigger>
                      <TooltipContent
                        title={formatDate(created_on, "dd MMM yyyy h:mm a")}
                      />
                    </Tooltip>
                  </TableCell>
                  <TableCell>
                    <Badge
                      intent={
                        status === "completed"
                          ? "primarySoft"
                          : status === "pending"
                          ? "orangeSoft"
                          : "errorSoft"
                      }
                    >
                      {status_title}
                    </Badge>
                  </TableCell>
                  <TableCell>Rs. {formatNumber(Number(amount))}</TableCell>
                </TableRow>
              );
            }
          )
        ) : (
          <TableSkeleton col={4} row={5} />
        )}
      </TableBody>
    </Table>
  );
}
export { WithdrawalHistoryTable };

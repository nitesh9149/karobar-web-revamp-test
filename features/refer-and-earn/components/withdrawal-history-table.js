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
import { BodySm } from "@/components/ui/typography";
import { Badge } from "@/components/ui/badge";
import { formatDate, formatNumber } from "@/utils";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { DateTooltip } from "@/components/date-tooltip";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";

function WithdrawalHistoryTable({ withdrawalList, isLoading }) {
  const currencyFormatter = useCurrencyPositionFormatter();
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
                    <DateTooltip date={created_on} />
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
                  <TableCell>{currencyFormatter(Number(amount))}</TableCell>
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

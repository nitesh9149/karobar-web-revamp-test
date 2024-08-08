import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableSkeleton,
} from "@/components/ui/table";
import { BodySm } from "@/components/ui/typography";
import { formatDate, formatNumber } from "@/utils";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { DateTooltip } from "@/components/date-tooltip";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";

function PlanPurchasedTable({ planPurchased }) {
  const currencyFormatter = useCurrencyPositionFormatter();
  return (
    <Table containerClassName="border-soft">
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Purchased On</TableHead>
          <TableHead>My Earning</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {planPurchased?.map(({ idx, full_name, purchased_on, amount }) => {
          return (
            <TableRow key={idx}>
              <TableCell>{full_name}</TableCell>
              <TableCell>
                <DateTooltip date={purchased_on} />
              </TableCell>
              <TableCell>
                <BodySm className="text-primary-hover">
                  +{currencyFormatter(amount)}
                </BodySm>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}

export { PlanPurchasedTable };

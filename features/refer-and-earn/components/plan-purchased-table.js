import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { BodyMd, BodySm } from "@/components/ui/typography";
import { DateTooltip } from "@/components/date-tooltip";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { CrownIcon } from "@/components/icons";

function PlanPurchasedTable({ planPurchased }) {
  const currencyFormatter = useCurrencyPositionFormatter();
  return (
    <Table containerClassName="border-soft">
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Purchased On</TableHead>
          <TableHead>Premium Earned</TableHead>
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
                <BodyMd className="text-orange flex gap-1 font-medium">
                  <CrownIcon />
                  +1 Month
                </BodyMd>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}

export { PlanPurchasedTable };

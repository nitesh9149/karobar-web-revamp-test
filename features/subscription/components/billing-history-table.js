import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableSkeleton,
} from "@/components/ui/table";
import { BodySm, HeadingSm } from "@/components/ui/typography";
import { usePayments } from "../queries-mutations";
import { DateTooltip } from "@/components/date-tooltip";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";

function BillingHistoryTable() {
  const { data: billingData, isLoading } = usePayments();
  const currencyFormatter = useCurrencyPositionFormatter();
  if (!billingData?.length && !isLoading) return null;
  return (
    <section>
      <HeadingSm className="pb-3">Billing History</HeadingSm>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Package Name</TableHead>
            <TableHead>Purchase Date</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Method</TableHead>
            <TableHead>Amount</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {isLoading ? (
            <TableSkeleton col={5} row={10} />
          ) : (
            billingData?.map((item) => (
              <TableRow key={item.idx}>
                <TableCell>
                  <div>
                    <BodySm className="text-default font-medium">
                      {item.package_title} Plan
                    </BodySm>
                    {/* {item.name.plan_detail && (
                  <BodySm>{item.name.plan_detail}</BodySm>
                )} */}
                  </div>
                </TableCell>
                <TableCell>
                  <DateTooltip date={item.date} />
                </TableCell>
                <TableCell>{item.payment_type_title}</TableCell>
                <TableCell>{item.payment_method_title}</TableCell>
                <TableCell>{currencyFormatter(item.amount)}</TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </section>
  );
}
export { BillingHistoryTable };

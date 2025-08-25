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
import { useTranslation } from "next-i18next";

function BillingHistoryTable() {
  const { t } = useTranslation();
  const { data: billingData, isLoading } = usePayments();
  const currencyFormatter = useCurrencyPositionFormatter();
  if (!billingData?.length && !isLoading) return null;
  return (
    <section>
      <HeadingSm className="pb-3">{t("billingHistory")}</HeadingSm>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t("packageName")}</TableHead>
            <TableHead>{t("purchaseDate")}</TableHead>
            <TableHead>{t("type")}</TableHead>
            <TableHead>{t("method")}</TableHead>
            <TableHead>{t("amount")}</TableHead>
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
                      {t("planFill", { plan: item.package_title })}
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

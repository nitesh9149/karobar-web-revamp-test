import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { BodyMd } from "@/components/ui/typography";
import { DateTooltip } from "@/components/date-tooltip";
import { CrownIcon } from "@/components/icons";
import { TablePagination } from "./table-pagination";
import { useTranslation } from "@/lib/next-i18next";
import { TABLE_FALLBACK_TEXT } from "@/data/constants";

function PlanPurchasedTable({
  planPurchased,
  currentPage = 1,
  totalPages = 1,
  onPageChange = () => {},
  isFetching = false,
}) {
  const { t } = useTranslation();

  return (
    <Table containerClassName="border-soft">
      <TableHeader>
        <TableRow>
          <TableHead>{t("name")}</TableHead>
          <TableHead>{t("purchasedOn")}</TableHead>
          <TableHead>{t("premiumEarned")}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {planPurchased?.map(({ idx, user_details, subscription_days }) => {
          const months = Math.round(subscription_days / 30);
          return (
            <TableRow key={idx}>
              <TableCell>
                {user_details?.full_name || t("deletedUser")}
              </TableCell>
              <TableCell>
                {user_details?.date_joined ? (
                  <DateTooltip date={user_details?.date_joined} />
                ) : (
                  TABLE_FALLBACK_TEXT
                )}
              </TableCell>
              <TableCell>
                <BodyMd className="text-orange flex gap-1 font-medium">
                  <CrownIcon />+{months}{" "}
                  {months !== 1 ? t("months") : t("month")}
                </BodyMd>
              </TableCell>
            </TableRow>
          );
        })}
        {totalPages > 1 && (
          <TableRow className="!bg-secondary">
            <TableCell colSpan={3} className="py-2">
              <div className="flex justify-center w-full">
                <TablePagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={onPageChange}
                  isFetching={isFetching}
                />
              </div>
            </TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
  );
}

export { PlanPurchasedTable };

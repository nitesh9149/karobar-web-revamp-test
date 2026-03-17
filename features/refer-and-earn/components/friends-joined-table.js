import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableSkeleton,
} from "@/components/ui/table";
import { KarobarCoin, NotificationIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useSendReminder } from "@/features/refer-and-earn/queries-mutations";
import { DateTooltip } from "@/components/date-tooltip";
import { BodyMd } from "@/components/ui/typography";
import { TablePagination } from "./table-pagination";
import { useTranslation } from "@/lib/next-i18next";
import { TABLE_FALLBACK_TEXT } from "@/data/constants";

function FriendsJoinedTable({
  friendsJoined,
  isLoading,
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
          <TableHead>{t("dateJoined")}</TableHead>
          <TableHead>{t("coinsEarned")}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {!isLoading ? (
          friendsJoined?.map(({ idx, user_details, coins }) => {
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
                  <BodyMd className="flex gap-1 font-medium text-warning-active">
                    <KarobarCoin /> +{coins}
                  </BodyMd>
                </TableCell>
              </TableRow>
            );
          })
        ) : (
          <TableSkeleton col={3} row={5} />
        )}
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

export { FriendsJoinedTable };

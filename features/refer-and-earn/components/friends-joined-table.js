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

function FriendsJoinedTable({ friendsJoined, isLoading }) {
  const { toast } = useToast();
  const sendReminderMutation = useSendReminder({
    onSuccess: (data) => {
      toast({
        intent: "successOutline",
        title: data?.detail,
      });
    },
    onError: (error) => {
      toast({
        intent: "destructiveOutline",
        title: error?.response?.data?.detail || "Something Went Wrong",
      });
    },
  });
  function sendReminder(idx) {
    const payload = { friend_idx: idx };
    sendReminderMutation.mutate(payload);
  }
  return (
    <Table containerClassName="border-soft">
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Date Joined</TableHead>
          <TableHead>Coins Earned</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {!isLoading ? (
          friendsJoined?.map(({ idx, full_name, joined_on, friend_idx }) => {
            return (
              <TableRow key={idx}>
                <TableCell>{full_name}</TableCell>
                <TableCell>
                  <DateTooltip date={joined_on} />
                </TableCell>
                <TableCell>
                  <BodyMd className="flex gap-1 font-medium text-warning-active">
                    <KarobarCoin /> 100+
                  </BodyMd>
                </TableCell>
              </TableRow>
            );
          })
        ) : (
          <TableSkeleton col={3} row={5} />
        )}
        <TableRow className="!bg-secondary">
          <TableCell colSpan={3} className="py-2">
            <div className="flex justify-center w-full">
              <TablePagination />
            </div>
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>
  );
}

export { FriendsJoinedTable };

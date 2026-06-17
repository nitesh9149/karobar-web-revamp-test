import {
  AutoRenewIcon,
  FileCopyIcon,
  VerticalDotIcon,
} from "@/components/icons";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { BodyXs } from "@/components/ui/typography";
import { TABLE_FALLBACK_TEXT } from "@/data/constants";
import { useTranslation } from "@/lib/next-i18next";

type SalesOrder = {
  id: string;
  orderNo: string;
  partyName: string;
  date: string;
  totalAmount: string;
  dueAmount: string | null;
  dueLabel: string | null;
};

// TODO: replace with data from the sales-order API once wired up.
const DUMMY_SALES_ORDERS: SalesOrder[] = [
  {
    id: "1",
    orderNo: "1001",
    partyName: "Sabin Thapa",
    date: "2023 Sep 25",
    totalAmount: "Rs. 70,000",
    dueAmount: null,
    dueLabel: null,
  },
  {
    id: "2",
    orderNo: "1002",
    partyName: "Pratiksha Joshi",
    date: "2023 Sep 25",
    totalAmount: "Rs. 7,000",
    dueAmount: "Rs. 7,000",
    dueLabel: "Due in 7 days",
  },
  {
    id: "3",
    orderNo: "1003",
    partyName: "Sarita Tamang",
    date: "2023 Sep 25",
    totalAmount: "Rs. 10,000",
    dueAmount: "Rs. 5,000",
    dueLabel: "Overdue",
  },
  {
    id: "4",
    orderNo: "1003",
    partyName: "Sarita Tamang",
    date: "2023 Sep 25",
    totalAmount: "Rs. 2,000",
    dueAmount: "Rs. 700",
    dueLabel: "Due in 14 days",
  },
  {
    id: "5",
    orderNo: "1003",
    partyName: "Sarita Tamang",
    date: "2023 Sep 25",
    totalAmount: "Rs. 200",
    dueAmount: "Rs. 100",
    dueLabel: null,
  },
];

function SalesOrderTable({
  salesOrders = DUMMY_SALES_ORDERS,
}: {
  salesOrders?: SalesOrder[];
}) {
  const { t } = useTranslation();

  return (
    <Table>
      <TableHeader className="sticky top-0 z-10">
        <TableRow>
          <TableHead>{t("orderNo")}</TableHead>
          <TableHead>{t("partyName")}</TableHead>
          <TableHead>{t("date")}</TableHead>
          <TableHead>{t("totalAmount")}</TableHead>
          <TableHead>{t("due")}</TableHead>
          <TableHead>{t("action")}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {salesOrders.map((order) => (
          <TableRow key={order.id}>
            <TableCell>{order.orderNo}</TableCell>
            <TableCell className="max-w-[15rem]">{order.partyName}</TableCell>
            <TableCell>{order.date}</TableCell>
            <TableCell>{order.totalAmount}</TableCell>
            <TableCell>
              {order.dueAmount ? (
                <div className="flex flex-col gap-1">
                  {order.dueAmount}
                  {order.dueLabel && (
                    <BodyXs className="text-error-hover font-medium">
                      {order.dueLabel}
                    </BodyXs>
                  )}
                </div>
              ) : (
                TABLE_FALLBACK_TEXT
              )}
            </TableCell>
            <TableCell>
              <div className="flex items-center gap-x-4 w-fit">
                <Button size="2" intent="ghost" iconStart={AutoRenewIcon}>
                  {t("convertToSale")}
                </Button>
                <IconButton
                  label="Duplicate order"
                  intent="ghost"
                  className="bg-transparent"
                >
                  <FileCopyIcon />
                </IconButton>
                <IconButton
                  label="More actions"
                  intent="ghost"
                  className="bg-transparent"
                >
                  <VerticalDotIcon />
                </IconButton>
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

export { SalesOrderTable };

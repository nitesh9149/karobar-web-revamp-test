import React, { useState } from "react";
import { useCashFlow } from "../queries-mutations";
import { useBusinessStore } from "@/stores/business";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import {
  DashboardCard,
  DashboardContent,
  DashboardHeader,
} from "./dashboard-card";
import { BodySm, HeadingMd } from "@/components/ui/typography";
import {
  Select,
  SelectContent,
  SelectItemWithItemText,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from "recharts";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { CalendarIcon } from "@/components/icons";
import {
  cn,
  formatBackendDate,
  formatNumberToMetricPrefix,
  getDateRangeFromFilterKeyword,
} from "@/utils";
import { DATE_FILTERS } from "@/data/constants";

// There are the fields that are not included for date range filter in cash flow section
const EXCLUDED_FIELDS = [DATE_FILTERS.allDate, DATE_FILTERS.lastMonth];

// Rather than defining a whole new object and writing all the properties
// manually. I have chosen to derive it from the existing DATE_FILTERS
// Right now, CASHFLOW_DATE_FILTERS is not type safe but once we introduce
// typescript we can make this typesafe as well.
const CASHFLOW_DATE_FILTERS = Object.entries(DATE_FILTERS).reduce(
  (acc, [key, value]) => {
    if (!EXCLUDED_FIELDS.includes(value)) {
      acc[key] = value;
    }
    return acc;
  },
  {}
);

function CashFlowSection() {
  const currencyPositionFormatter = useCurrencyPositionFormatter();
  const [durationKeyword, setDurationKeyword] = useState(
    CASHFLOW_DATE_FILTERS.thisYear
  );

  const isPersonalFinance = useBusinessStore(
    (state) => state.business.isPersonalFinance
  );

  const dateRange = getDateRangeFromFilterKeyword(durationKeyword);

  const { data, isLoading } = useCashFlow({
    params: {
      start_date: formatBackendDate(dateRange.from),
      end_date: formatBackendDate(dateRange.to),
    },
  });

  const isProfit = data?.pl >= 0;

  const chartData = [
    {
      cashflow: "Income",
      total: data?.income ?? 0,
      fill: "var(--primary-9)",
      additionalInfo: "Payment In + Sales + Purchase Return + Income",
    },
    {
      cashflow: "Expense",
      total: data?.expense ?? 0,
      fill: "var(--secondary-9)",
      additionalInfo: "Payment Out + Purchase + Sales Return + Expense",
    },
  ];

  return (
    <DashboardCard>
      <DashboardHeader>
        <HeadingMd>Cashflow</HeadingMd>

        <Select value={durationKeyword} onValueChange={setDurationKeyword}>
          <SelectTrigger intent="outline" startIcon={<CalendarIcon />}>
            <SelectValue />
          </SelectTrigger>

          <SelectContent>
            {Object.values(CASHFLOW_DATE_FILTERS).map((option) => (
              <SelectItemWithItemText key={option} value={option}>
                {option}
              </SelectItemWithItemText>
            ))}
          </SelectContent>
        </Select>
      </DashboardHeader>
      <DashboardContent className="pb-4">
        <div className="space-y-2">
          <BodySm as="h3">
            {isPersonalFinance ? "Net Balance" : "Profile/Loss"}
          </BodySm>
          <div className="flex gap-x-2">
            <BodySm
              className={cn(
                "text-20 font-semibold",
                isProfit ? "text-default" : "text-error"
              )}
            >
              {currencyPositionFormatter(data?.pl ?? 0)}
            </BodySm>

            {!isLoading && (
              <Badge intent={isProfit ? "primarySoft" : "secondarySoft"}>
                {isProfit
                  ? isPersonalFinance
                    ? "Saved"
                    : "Profit"
                  : isPersonalFinance
                  ? "Overspend"
                  : "Loss"}{" "}
              </Badge>
            )}
          </div>
        </div>
        <div className="pt-8 h-[250px]">
          <ResponsiveContainer>
            <BarChart layout="vertical" data={chartData}>
              <CartesianGrid
                stroke="var(--neutral-alpha-5)"
                strokeDasharray="5 5"
                horizontal={false}
              />
              <XAxis
                type="number"
                stroke="var(--neutral-10)"
                className="text-12"
                tickLine={false}
                axisLine={false}
                dataKey="total"
                tickCount={12}
                domain={[0, (dataMax) => dataMax * 1.1]}
                tickFormatter={formatNumberToMetricPrefix}
              />

              <YAxis
                dataKey="cashflow"
                type="category"
                stroke="var(--neutral-10)"
                className="text-14"
                tickLine={false}
                axisLine={false}
              />

              <Legend
                content={
                  <CustomCashFlowLegend
                    isPersonalFinance={isPersonalFinance}
                    data={chartData}
                  />
                }
              />

              <Bar barSize={32} radius={4} layout="vertical" dataKey="total" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </DashboardContent>
    </DashboardCard>
  );
}

function CustomCashFlowLegend({ isPersonalFinance, data }) {
  const currencyPositionFormatter = useCurrencyPositionFormatter();

  return (
    <div className="flex pt-4">
      {data.map((d) => (
        <div key={d.cashflow} className="flex flex-col items-center flex-grow">
          <div className="text-right">
            <div className="flex items-center">
              <span
                style={{ backgroundColor: d.fill }}
                className="inline-block w-2 h-2 rounded-full"
              ></span>
              <h3 className="ml-3 mr-1">{d.cashflow}</h3>
              {isPersonalFinance ? null : (
                <Tooltip>
                  <TooltipTrigger>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="13"
                      height="12"
                      fill="none"
                      viewBox="0 0 13 12"
                      className="text-icon-icon"
                    >
                      <path
                        fill="currentColor"
                        d="M6.5 8.5c.142 0 .26-.048.356-.144A.484.484 0 007 8V6a.484.484 0 00-.144-.356A.484.484 0 006.5 5.5a.484.484 0 00-.356.144A.484.484 0 006 6v2c0 .142.048.26.144.356A.484.484 0 006.5 8.5zm0-4c.142 0 .26-.048.356-.144A.484.484 0 007 4a.484.484 0 00-.144-.356A.484.484 0 006.5 3.5a.484.484 0 00-.356.144A.484.484 0 006 4c0 .142.048.26.144.356A.484.484 0 006.5 4.5zm0 6.5a4.867 4.867 0 01-1.95-.394 5.048 5.048 0 01-1.587-1.069 5.05 5.05 0 01-1.07-1.587A4.869 4.869 0 011.5 6c0-.692.131-1.342.394-1.95a5.05 5.05 0 011.069-1.587c.45-.45.979-.807 1.587-1.07A4.869 4.869 0 016.5 1c.692 0 1.342.131 1.95.394a5.05 5.05 0 011.588 1.069c.45.45.806.979 1.068 1.587.263.608.394 1.258.394 1.95s-.131 1.342-.394 1.95a5.048 5.048 0 01-1.069 1.587c-.45.45-.979.807-1.587 1.07A4.867 4.867 0 016.5 11zm0-1c1.117 0 2.063-.387 2.838-1.162C10.113 8.063 10.5 7.117 10.5 6s-.387-2.063-1.162-2.837C8.563 2.388 7.617 2 6.5 2s-2.063.388-2.837 1.163C2.888 3.938 2.5 4.883 2.5 6c0 1.117.388 2.063 1.163 2.838C4.438 9.613 5.383 10 6.5 10z"
                      ></path>
                    </svg>
                  </TooltipTrigger>
                  <TooltipContent
                    className="max-w-[160px]"
                    title={d.cashflow}
                    shortCut={d.additionalInfo}
                  />
                </Tooltip>
              )}
            </div>
            <p style={{ color: d.fill }}>
              {currencyPositionFormatter(d.total)}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}

export { CashFlowSection };

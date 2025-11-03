import { useMemo } from "react";
import {
  DashboardCard,
  DashboardContent,
  DashboardHeader,
} from "@/features/dashboard/components/dashboard-card";
import React from "react";
import { BodySm, BodyXs, HeadingXl } from "../../../components/ui/typography";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { cn, formatNumberToMetricPrefix } from "@/utils";
import {
  DURATION_TITLE_MAPPING,
  INSIGHT_DURATIONS,
} from "./insights-page-actions";
import { useInsightsChart } from "../queries-mutations";
import { useTranslation } from "next-i18next";
import { useDateFormatter } from "@/hooks/use-date-formatter";
const TYPE_TITLE_MAPPING = {
  sale: "totalSales",
  purchase: "totalPurchase",
  expense: "totalExpense",
  income: "totalIncome",
};

const INTENT_MAPPINGS_WITH_CSS_VARIABLE = {
  primary: "var(--primary-9)",
  secondary: "var(--secondary-9)",
  blue: "var(--blue-9)",
};

// const QUARTERLY_MAPPING_WITH_MONTH = {
//   "First Quarter": {
//     [CalendarTypeEnum.ad]: "Oct - Dec",
//     [CalendarTypeEnum.bs]: "Kar - Pou",
//   },
//   "Second Quarter": {
//     [CalendarTypeEnum.ad]: "Jan - Mar",
//     [CalendarTypeEnum.bs]: "Mag - Cha",
//   },
//   "Third Quarter": {
//     [CalendarTypeEnum.ad]: "Apr - Jun",
//     [CalendarTypeEnum.bs]: "Bai - Asar",
//   },
//   "Fourth Quarter": {
//     [CalendarTypeEnum.ad]: "Jul - Sep",
//     [CalendarTypeEnum.bs]: "Shr - Ash",
//   },
// };
//

function useTransformedChartData(data = {}) {
  const { dates_list: dates = [], amounts_list: amounts = [], duration } = data;

  const dateFormatter = useDateFormatter();

  const transformedChartData = useMemo(() => {
    // if (INSIGHT_DURATIONS.quarterly === data.duration) {
    //   return labels.map((label, index) => ({
    //     label: QUARTERLY_MAPPING_WITH_MONTH[label][calendarType],
    //     amount: amounts[index],
    //   }));
    // }

    return dates.map((date, index) => {
      let formattedDate;

      switch (duration) {
        case INSIGHT_DURATIONS.daily:
          formattedDate = dateFormatter(date, { formatStr: "MMM dd" });
          break;

        case INSIGHT_DURATIONS.monthly:
          formattedDate = dateFormatter(date, { formatStr: "MMM yyyy" });
          break;

        case INSIGHT_DURATIONS.weekly:
          const [startDate, endDate] = date;
          const formatStr = "MMM dd";
          formattedDate = `${dateFormatter(startDate, { formatStr })} - ${dateFormatter(endDate, { formatStr })}`;
          break;

        case INSIGHT_DURATIONS.quarterly:
          const [startQuarter, endQuarter] = date;
          const formatStrQuarter = "MMM";
          formattedDate = `${dateFormatter(startQuarter, { formatStr: formatStrQuarter })} - ${dateFormatter(endQuarter, { formatStr: formatStrQuarter })}`;
          break;
      }

      return {
        label: formattedDate,
        amount: amounts[index],
      };
    });
  }, [amounts, dateFormatter, dates, duration]);

  return transformedChartData;
}

export function InsightsAnalytics({ duration, type, intent = "primary" }) {
  const { t } = useTranslation();
  const currencyPositionFormatter = useCurrencyPositionFormatter();
  const { data, isPlaceholderData } = useInsightsChart({ type, duration });

  const transformedChartData = useTransformedChartData(data);

  const total = data?.current_amount ?? 0;
  const cssVariable = INTENT_MAPPINGS_WITH_CSS_VARIABLE[intent];

  const [currentAmount, lastAmount] =
    data?.amounts_list?.slice().reverse() ?? [];

  const difference = currentAmount - lastAmount;
  const increaseBy = (difference / Math.abs(lastAmount)) * 100;

  // return null;

  return (
    <DashboardCard
      className="space-y-8"
      style={{ opacity: isPlaceholderData ? 0.6 : 1 }}
    >
      <DashboardHeader>
        <div className="space-y-2">
          <BodySm as="h2" className="text-default-tertiary">
            {t(TYPE_TITLE_MAPPING[type])}{" "}
            {data?.duration
              ? data.duration === INSIGHT_DURATIONS.monthly
                ? `(${data.month_name})`
                : `(${t(DURATION_TITLE_MAPPING[data.duration])})`
              : ""}
          </BodySm>
          <HeadingXl as="p">{currencyPositionFormatter(total)}</HeadingXl>
        </div>

        {isNaN(increaseBy) || !Number.isFinite(increaseBy) ? null : (
          <p className="flex items-center gap-x-1">
            <BodySm
              as="span"
              className={cn(
                "flex gap-1 font-medium ",
                increaseBy >= 0 ? "text-success" : "text-error",
              )}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                fill="none"
                viewBox="0 0 16 16"
                className={increaseBy >= 0 ? "" : "rotate-180"}
              >
                <mask
                  id="mask0_6985_12895"
                  style={{ maskType: "alpha" }}
                  width="16"
                  height="16"
                  x="0"
                  y="0"
                  maskUnits="userSpaceOnUse"
                >
                  <path fill="#D9D9D9" d="M0 0H16V16H0z"></path>
                </mask>
                <g mask="url(#mask0_6985_12895)">
                  <path
                    fill="currentColor"
                    d="M7.333 5.217L4.067 8.484a.61.61 0 01-.467.191.671.671 0 01-.467-.208A.703.703 0 012.942 8a.61.61 0 01.191-.466l4.4-4.4a.585.585 0 01.217-.142A.738.738 0 018 2.95c.089 0 .172.014.25.042.078.028.15.075.217.142l4.4 4.4a.622.622 0 01.183.458.679.679 0 01-.183.475.649.649 0 01-.475.2.649.649 0 01-.475-.2l-3.25-3.25v7.45a.645.645 0 01-.192.475.645.645 0 01-.475.192.645.645 0 01-.475-.192.645.645 0 01-.192-.475v-7.45z"
                  ></path>
                </g>
              </svg>
              {Number(Math.abs(increaseBy).toFixed(2))}%
            </BodySm>

            <BodySm as="span">
              {t(DURATION_TITLE_MAPPING[data.duration])}
            </BodySm>
          </p>
        )}
      </DashboardHeader>

      <DashboardContent className="pb-4 h-72">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={transformedChartData}>
            <CartesianGrid
              vertical={false}
              strokeDasharray="5 5"
              stroke="var(--neutral-alpha-5)"
            />

            <XAxis
              dataKey="label"
              dy={10}
              axisLine={false}
              tickLine={false}
              interval={0}
              className="text-12"
              stroke="var(--neutral-10)"
            />

            <Tooltip cursor={false} content={<CustomToolTip />} />

            <YAxis
              width={50}
              tickLine={false}
              axisLine={false}
              dataKey="amount"
              className="text-12"
              stroke="var(--neutral-10)"
              tickFormatter={formatNumberToMetricPrefix}
            />
            <Bar radius={4} dataKey="amount" fill={cssVariable} />
          </BarChart>
        </ResponsiveContainer>
      </DashboardContent>
    </DashboardCard>
  );
}

function CustomToolTip({ active, payload, label }) {
  const currencyPositionFormatter = useCurrencyPositionFormatter();

  if (payload.length && active) {
    return (
      <div className="flex flex-col gap-1 p-2 shadow-3 rounded-3 bg-background">
        <BodyXs className="text-default-tertiary">{label}</BodyXs>
        <BodySm className="font-medium text-default">
          {currencyPositionFormatter(payload[0].value)}
        </BodySm>
      </div>
    );
  }
}

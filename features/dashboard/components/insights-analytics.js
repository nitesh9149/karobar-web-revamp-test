import {
  DashboardCard,
  DashboardContent,
  DashboardHeader,
} from "@/features/dashboard/components/dashboard-card";
import React from "react";
import { BodySm, BodyXs, HeadingXl } from "../../../components/ui/typography";
import {
  Area,
  AreaChart,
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
import { calendarTypes } from "@/config/region";
import { useUserStore } from "@/stores/user";

const TYPE_TITLE_MAPPING = {
  sale: "Total Sales",
  purchase: "Total Purchase",
  expense: "Total Expense",
};

const INTENT_MAPPINGS_WITH_CSS_VARIABLE = {
  primary: "var(--primary-9)",
  secondary: "var(--secondary-9)",
  blue: "var(--blue-9)",
};

const QUARTERLY_MAPPING_WITH_MONTH = {
  "First Quarter": {
    [calendarTypes.ad]: "Oct - Dec",
    [calendarTypes.bs]: "Kar - Pou",
  },
  "Second Quarter": {
    [calendarTypes.ad]: "Jan - Mar",
    [calendarTypes.bs]: "Mag - Cha",
  },
  "Third Quarter": {
    [calendarTypes.ad]: "Apr - Jun",
    [calendarTypes.bs]: "Bai - Asar",
  },
  "Fourth Quarter": {
    [calendarTypes.ad]: "Jul - Sep",
    [calendarTypes.bs]: "Shr - Ash",
  },
};

export function InsightsAnalytics({
  duration,
  type = "sale",
  intent = "primary",
}) {
  const { data, isPlaceholderData } = useInsightsChart({ type, duration });
  const currencyPositionFormatter = useCurrencyPositionFormatter();
  const calendarType = useUserStore((state) => state.preferences.calendarType);

  const transformedChartData = data?.labels_list.map((label, index) => {
    let displayLabel = label;

    if (INSIGHT_DURATIONS.daily === data.duration) {
      displayLabel = `${displayLabel.slice(0, 3)} ${displayLabel.slice(-2)}`;
    }

    if (INSIGHT_DURATIONS.monthly === data.duration) {
      displayLabel = `${displayLabel.slice(0, 3)} 20${data.years_list[index]}`;
    }

    if (INSIGHT_DURATIONS.quarterly === data.duration) {
      displayLabel = QUARTERLY_MAPPING_WITH_MONTH[label][calendarType];
    }

    return {
      label: displayLabel,
      amount: data.amounts_list[index],
    };
  });

  const total = data?.current_amount ?? 0;
  const cssVariable = INTENT_MAPPINGS_WITH_CSS_VARIABLE[intent];

  const [currentAmount, lastAmount] = data?.amounts_list?.reverse() ?? [];

  console.log({ currentAmount, lastAmount });
  const difference = currentAmount - lastAmount;
  const increaseBy = (difference / lastAmount) * 100;

  return (
    <DashboardCard
      className="space-y-8"
      style={{ opacity: isPlaceholderData ? 0.6 : 1 }}
    >
      <DashboardHeader>
        <div className="space-y-2">
          <BodySm as="h2" className="text-default-tertiary">
            {TYPE_TITLE_MAPPING[type]}{" "}
            {data?.duration
              ? data.duration === INSIGHT_DURATIONS.monthly
                ? `(${data.month_name})`
                : `(${DURATION_TITLE_MAPPING[data.duration]})`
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
                increaseBy >= 0 ? "text-success" : "text-error"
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
            <BodySm as="span">{DURATION_TITLE_MAPPING[data.duration]}</BodySm>
          </p>
        )}
      </DashboardHeader>

      <DashboardContent className="pb-4 h-72">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={transformedChartData}>
            <defs>
              <linearGradient id="gradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={cssVariable} stopOpacity={0.2} />
                <stop offset="95%" stopColor={cssVariable} stopOpacity={0} />
              </linearGradient>
            </defs>
            <Tooltip
              cursor={{
                strokeDasharray: "5 5",
                stroke: "var(--neutral-alpha-5)",
              }}
              content={<CustomToolTip />}
            />

            <CartesianGrid
              vertical={false}
              strokeDasharray="5 5"
              stroke="var(--neutral-alpha-5)"
            />

            <XAxis
              dataKey="label"
              tickLine={false}
              dy={10}
              axisLine={false}
              className="text-12"
              stroke="var(--neutral-10)"
            />

            <YAxis
              tickLine={false}
              axisLine={false}
              width={50}
              className="text-12"
              stroke="var(--neutral-10)"
              tickFormatter={formatNumberToMetricPrefix}
            />
            <Area
              activeDot={{ r: 5 }}
              dataKey="amount"
              stroke={cssVariable}
              fillOpacity={1}
              fill="url(#gradient)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </DashboardContent>
    </DashboardCard>
  );
}

function CustomToolTip({ active, payload, label }) {
  const currencyPositionFormatter = useCurrencyPositionFormatter();

  if (payload.length && active) {
    return (
      <div className="shadow-3 rounded-3 bg-background p-2 flex flex-col gap-1">
        <BodyXs className="text-default-tertiary">{label}</BodyXs>
        <BodySm className="text-default font-medium">
          {currencyPositionFormatter(payload[0].value)}
        </BodySm>
      </div>
    );
  }
}

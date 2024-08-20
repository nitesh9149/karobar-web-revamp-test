import {
  DashboardCard,
  DashboardContent,
  DashboardHeader,
} from "@/features/dashboard/components/dashboard-card";
import React from "react";
import { BodySm, BodyXs, HeadingXl } from "./ui/typography";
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
import { formatNumberToMetricPrefix } from "@/utils";

const INTENT_MAPPINGS_WITH_CSS_VARIABLE = {
  primary: "var(--primary-9)",
  secondary: "var(--secondary-9)",
  blue: "var(--blue-9)",
};

export function InsightsAnalytics({ title, intent = "primary" }) {
  const currencyPositionFormatter = useCurrencyPositionFormatter();
  const cssVariable = INTENT_MAPPINGS_WITH_CSS_VARIABLE[intent];
  return (
    <DashboardCard className="space-y-8">
      <DashboardHeader>
        <div className="space-y-2">
          <BodySm as="h2" className="text-default-tertiary">
            {title}
          </BodySm>
          <HeadingXl as="p">{currencyPositionFormatter(25000)}</HeadingXl>
        </div>
        <p className="flex items-center gap-x-1">
          <BodySm as="span" className="flex gap-1 font-medium text-success">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              fill="none"
              viewBox="0 0 16 16"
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
            20%
          </BodySm>
          <BodySm as="span">This Month</BodySm>
        </p>
      </DashboardHeader>
      <DashboardContent className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="colorUv" x1="0" y1="0" x2="0" y2="1">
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
              dataKey="name"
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
              dataKey="totalSales"
              stroke={cssVariable}
              fillOpacity={1}
              fill="url(#colorUv)"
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

const data = [
  {
    name: "Jan",
    totalSales: 4000,
  },
  {
    name: "Feb",
    totalSales: 3000,
  },
  {
    name: "Mar",
    totalSales: 8000,
  },
  {
    name: "Apr",
    totalSales: 9780,
  },
  {
    name: "Jun",
    totalSales: 10890,
  },
  {
    name: "Jul",
    totalSales: 6390,
  },
  {
    name: "Aug",
    totalSales: 5490,
  },
];

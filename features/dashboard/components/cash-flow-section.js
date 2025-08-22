import React, { useState, useMemo } from "react";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import {
  DashboardCard,
  DashboardContent,
  DashboardHeader,
} from "./dashboard-card";
import { BodyMd, HeadingMd } from "@/components/ui/typography";
import {
  Select,
  SelectContent,
  SelectItemWithItemText,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { CalendarIcon } from "@/components/icons";
import { formatNumberToMetricPrefix, isCurrentBusinessArchived } from "@/utils";
import { useCashFlow } from "../queries-mutations";
import { usePrivacyMode } from "@/hooks/use-privacy-mode";
import { useTranslation } from "next-i18next";
import { useDateFormatter } from "@/hooks/use-date-formatter";

const DURATION = {
  monthly: "monthly",
  daily: "daily",
  yearly: "all",
};

function CashFlowSection() {
  const { t } = useTranslation();
  const dateFormatter = useDateFormatter();
  const [duration, setDuration] = useState(DURATION.daily);
  const { data, isPlaceholderData } = useCashFlow({ duration });

  const transformedChartData = useMemo(
    () =>
      data?.dates_list?.map((date, index) => {
        let dateFormat = "MMM dd";

        if (duration === DURATION.yearly && !isPlaceholderData) {
          dateFormat = "MMMM dd";
        } else if (duration === DURATION.monthly && !isPlaceholderData) {
          dateFormat = "MMM";
        }

        return {
          label: dateFormatter(date, { formatStr: dateFormat }),
          moneyIn: data?.money_in_list[index],
          moneyOut: data?.money_out_list[index],
        };
      }),
    [
      data?.dates_list,
      data?.money_in_list,
      data?.money_out_list,
      dateFormatter,
      duration,
      isPlaceholderData,
    ],
  );

  const totalMoneyIn = data?.total_money_in ?? 0;
  const totalMoneyOut = data?.total_money_out ?? 0;

  const selectOptions = [
    { label: t("daily"), value: DURATION.daily },
    { label: t("monthly"), value: DURATION.monthly },
    // ...(isCurrentBusinessArchived()
    //   ? [{ label: t("yearly"), value: DURATION.yearly }]
    //   : []),
  ];

  return (
    <DashboardCard>
      <DashboardHeader>
        <div className="flex items-center gap-x-2">
          <HeadingMd>{t("cashflow")}</HeadingMd>

          <BodyMd className="text-default-secondary">
            {duration === DURATION.yearly && !isPlaceholderData
              ? ("lastYearsFill", { year: data?.years_list?.length })
              : duration === DURATION.monthly && !isPlaceholderData
                ? `(${t("last12Months")})`
                : `(${t("last7Days")})`}
          </BodyMd>
        </div>

        <Select value={duration} onValueChange={setDuration}>
          <SelectTrigger intent="outline" startIcon={<CalendarIcon />}>
            <SelectValue />
          </SelectTrigger>

          <SelectContent>
            {selectOptions.map(({ label, value }) => (
              <SelectItemWithItemText key={value} value={value}>
                {label}
              </SelectItemWithItemText>
            ))}
          </SelectContent>
        </Select>
      </DashboardHeader>
      <DashboardContent
        className="pb-4"
        style={{ opacity: isPlaceholderData ? 0.6 : 1 }}
      >
        <div className="pt-8 h-[350px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={transformedChartData}>
              <CartesianGrid
                vertical={false}
                strokeDasharray="5 5"
                stroke="var(--neutral-alpha-5)"
              />
              <XAxis
                dataKey="label"
                axisLine={false}
                tickLine={false}
                className="text-14"
                interval={0}
                stroke="var(--neutral-10)"
              />
              <Tooltip cursor={false} content={<CustomCashFlowTooltip />} />
              <YAxis
                axisLine={false}
                tickLine={false}
                className="text-14"
                stroke="var(--neutral-10)"
                tickFormatter={formatNumberToMetricPrefix}
              />

              <Legend
                content={
                  <CustomCashFlowLegend
                    totalMoneyIn={totalMoneyIn}
                    totalMoneyOut={totalMoneyOut}
                  />
                }
              />
              <Bar
                name={t("totalMoneyIn")}
                radius={2}
                barSize={8}
                dataKey="moneyIn"
                fill="#0FCA7A"
                activeBar={false}
                minPointSize={(value) => (value > 0 ? 1 : 0)}
              />
              <Bar
                name={t("totalMoneyOut")}
                radius={2}
                barSize={8}
                activeBar={false}
                dataKey="moneyOut"
                fill="#F75D5F"
                minPointSize={(value) => (value > 0 ? 1 : 0)}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </DashboardContent>
    </DashboardCard>
  );
}

const CustomCashFlowTooltip = ({ payload, active, label }) => {
  const { t } = useTranslation();
  const privacyMode = usePrivacyMode();
  const currencyFormatter = useCurrencyPositionFormatter({ privacyMode });

  if (active && payload && payload.length) {
    return (
      <div className="bg-background rounded-4 shadow-3">
        <div className="px-4 border-b border-soft pt-4 pb-3">{label}</div>
        <div className="space-y-3 pt-3 px-4 pb-4">
          {payload.map(({ dataKey, color, payload }) => (
            <div key={dataKey} className="flex items-center gap-x-1">
              <div className="flex items-center gap-x-2">
                <span
                  style={{ background: color }}
                  className="w-3 h-3 rounded-2 "
                />
                <span className="text-default-secondary text-14 font-normal leading-5">
                  {t(dataKey === "moneyIn" ? "moneyIn" : "moneyOut")}
                </span>
              </div>
              <p className="text-14 font-medium leading-5 text-default">
                {currencyFormatter(payload[dataKey])}
              </p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return null;
};

function CustomCashFlowLegend({ payload, totalMoneyIn, totalMoneyOut }) {
  const privacyMode = usePrivacyMode();
  const currencyFormatter = useCurrencyPositionFormatter({ privacyMode });

  return (
    <div className="flex pt-4">
      {payload.map(({ dataKey, color, value }) => (
        <div
          key={dataKey}
          className="flex-grow flex flex-col items-center gap-y-1"
        >
          <div className="flex gap-1.5 items-center ">
            <span
              style={{ backgroundColor: color }}
              className="inline-block w-2 h-2 rounded-full"
            ></span>
            <span className="text-14 font-normal leading-5 text-default-secondary">
              {value}
            </span>
          </div>
          <p style={{ color }} className="text-16 font-medium">
            {currencyFormatter(
              dataKey === "moneyIn" ? totalMoneyIn : totalMoneyOut,
            )}
          </p>
        </div>
      ))}
    </div>
  );
}

export { CashFlowSection };

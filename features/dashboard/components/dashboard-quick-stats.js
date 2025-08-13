import { cn } from "@/utils";
import { useDashboardOverview } from "../queries-mutations";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { useBusinessStore } from "@/stores/business";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import Link from "next/link";
import mixpanel from "@/lib/mixpanel";
import { Skeleton } from "@/components/ui/skeleton";
import { usePrivacyMode } from "@/hooks/use-privacy-mode";
import { useTranslation } from "@/lib/next-i18next";

function DashboardQuickStatCard({
  href,
  icon,
  label,
  className,
  value = 0,
  additionalInfo,
  isLoading,
}) {
  const { t } = useTranslation();
  const privacyMode = usePrivacyMode();

  const currencyPositionFormatter = useCurrencyPositionFormatter({
    privacyMode,
  });

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        {isLoading ? (
          <Skeleton className="animate-pulse bg-surface h-[126px] flex-grow basis-[204px] p-4 rounded-5" />
        ) : (
          <Link
            href={href}
            className={cn(
              "h-[126px] flex-grow basis-[204px] p-4 rounded-5",
              className,
            )}
            onClick={() => {
              mixpanel.trackBusinessStat({
                stat: value,
                statType: label,
              });
            }}
          >
            {icon}
            <div className="pt-7 flex flex-col gap-1">
              <h2 className="text-12 font-normal text-default-secondary">
                {t(label)}
              </h2>

              <p className="text-18 font-semibold text-default">
                {currencyPositionFormatter(value)}
              </p>
            </div>
          </Link>
        )}
      </TooltipTrigger>
      <TooltipContent side="bottom" title={t(additionalInfo)} />
    </Tooltip>
  );
}

function DashboardQuickStats() {
  const { t } = useTranslation();
  const { data, isLoading } = useDashboardOverview();
  const isPersonalFinance = useBusinessStore(
    (state) => state.business.isPersonalFinance,
  );

  console.log({ data });

  // I am assigning this component to a variable because
  // It is being used in two different places.
  // Doing this will make it easy to make changes
  const expenseStatCard = (
    <DashboardQuickStatCard
      label={t("expenseMonth", { month: data?.month })}
      value={data?.total_expenses}
      className="bg-[#F0004010]"
      isLoading={isLoading}
      href="/expense-insights"
      additionalInfo={t("viewExpenseInsight")}
      icon={
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          fill="none"
          viewBox="0 0 16 16"
        >
          <mask
            id="mask0_12558_8322"
            style={{ maskType: "alpha" }}
            width="16"
            height="16"
            x="0"
            y="0"
            maskUnits="userSpaceOnUse"
          >
            <path fill="#D9D9D9" d="M0 0H16V16H0z"></path>
          </mask>
          <g mask="url(#mask0_12558_8322)">
            <path
              fill="#E54666"
              d="M3.333 14c-.366 0-.68-.13-.941-.392A1.284 1.284 0 012 12.667V3.333c0-.366.13-.68.392-.941.26-.261.575-.392.941-.392h9.334c.366 0 .68.13.941.392.261.26.392.575.392.941H8.667c-.79 0-1.43.248-1.925.742C6.247 4.569 6 5.211 6 6v4c0 .789.247 1.43.742 1.925.494.494 1.136.742 1.925.742H14c0 .366-.13.68-.392.941a1.284 1.284 0 01-.941.392H3.333zm5.334-2.667c-.367 0-.68-.13-.942-.391A1.284 1.284 0 017.333 10V6c0-.367.13-.68.392-.942.261-.26.575-.391.942-.391h4.666c.367 0 .68.13.942.391.261.261.392.575.392.942v4c0 .367-.13.68-.392.942a1.284 1.284 0 01-.942.391H8.667zm2-2.333a.971.971 0 00.716-.283.971.971 0 00.284-.717.971.971 0 00-.284-.717.971.971 0 00-.716-.283.971.971 0 00-.717.283.971.971 0 00-.283.717c0 .289.094.528.283.717a.971.971 0 00.717.283z"
            ></path>
          </g>
        </svg>
      }
    />
  );

  return (
    <div className="grid gap-6 grid-cols-[repeat(auto-fit,minmax(204px,1fr))]">
      {isPersonalFinance ? (
        <DashboardQuickStatCard
          isLoading={isLoading}
          label={t("incomeMonth", { month: data?.month })}
          className="bg-[#00D0681B]"
          additionalInfo={t("viewIncomeInsight")}
          href="/income-insights"
          value={data?.total_income}
          icon={
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              fill="none"
              viewBox="0 0 16 16"
            >
              <path
                fill="#30A46C"
                d="M9 9a1.929 1.929 0 01-1.417-.583A1.929 1.929 0 017 7c0-.556.194-1.028.583-1.417A1.929 1.929 0 019 5c.556 0 1.028.194 1.417.583.389.39.583.861.583 1.417s-.194 1.028-.583 1.417A1.929 1.929 0 019 9zm-5.333 2.333a.963.963 0 01-.707-.293.963.963 0 01-.293-.707V3.667c0-.275.098-.51.293-.707a.963.963 0 01.707-.293h10.666c.275 0 .51.098.707.293a.963.963 0 01.293.707v6.666c0 .275-.098.51-.293.707a.963.963 0 01-.707.293H3.667zm1.666-1h7.334c0-.466.16-.86.483-1.183a1.61 1.61 0 011.183-.483V5.333a1.61 1.61 0 01-1.183-.483 1.61 1.61 0 01-.483-1.183H5.333c0 .466-.16.86-.483 1.183a1.61 1.61 0 01-1.183.483v3.334c.466 0 .86.16 1.183.483.322.322.483.717.483 1.183zm8 3H1.667a.963.963 0 01-.707-.293.963.963 0 01-.293-.707V4.667h1v7.666h11.666v1z"
              ></path>
            </svg>
          }
        />
      ) : null}

      {isPersonalFinance && expenseStatCard}

      <DashboardQuickStatCard
        label="toReceive"
        isLoading={isLoading}
        value={data?.to_receive}
        additionalInfo="viewRecievableParties"
        className="bg-[#00D0681B]"
        href="/parties?party-payment-type=receivable"
        icon={
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="16"
            height="16"
            fill="none"
            viewBox="0 0 16 16"
          >
            <mask
              id="mask0_12539_7195"
              style={{ maskType: "alpha" }}
              width="16"
              height="16"
              x="0"
              y="0"
              maskUnits="userSpaceOnUse"
            >
              <path fill="#D9D9D9" d="M0 0H16V16H0z"></path>
            </mask>
            <g mask="url(#mask0_12539_7195)">
              <path
                fill="#3AB98D"
                d="M6.664 11.39V1.239c0-.35.119-.645.356-.882S7.552 0 7.902 0c.351 0 .645.119.882.356.238.237.356.531.356.882V11.39l3.59-3.59c.228-.227.517-.34.868-.34.35 0 .64.113.866.34.227.227.34.516.34.867 0 .35-.113.64-.34.866L8.77 15.23a1.188 1.188 0 01-.867.371c-.33 0-.619-.124-.866-.371L1.34 9.533C1.113 9.306 1 9.017 1 8.667c0-.351.113-.64.34-.867.227-.227.516-.34.867-.34.35 0 .64.113.867.34l3.59 3.59z"
              ></path>
            </g>
          </svg>
        }
      />

      <DashboardQuickStatCard
        isLoading={isLoading}
        value={Math.abs(data?.to_give ?? 0)}
        label="toGive"
        className="bg-[#F0004010]"
        href="/parties?party-payment-type=payable"
        additionalInfo={t("viewPayableParties")}
        icon={
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="16"
            height="16"
            fill="none"
            viewBox="0 0 16 16"
          >
            <mask
              id="mask0_12539_4096"
              style={{ maskType: "alpha" }}
              width="16"
              height="16"
              x="0"
              y="0"
              maskUnits="userSpaceOnUse"
            >
              <path fill="#D9D9D9" d="M0 0H16V16H0z"></path>
            </mask>
            <g mask="url(#mask0_12539_4096)">
              <path
                fill="#E54666"
                d="M6.664 4.21L3.074 7.8c-.227.227-.516.34-.867.34-.35 0-.64-.113-.867-.34-.227-.227-.34-.516-.34-.867 0-.35.113-.64.34-.866L7.036.37C7.283.124 7.572 0 7.902 0c.33 0 .62.124.867.371l5.695 5.696c.227.227.34.516.34.866 0 .351-.113.64-.34.867-.227.227-.516.34-.866.34-.351 0-.64-.113-.867-.34L9.14 4.21v10.152c0 .35-.12.645-.357.882a1.198 1.198 0 01-.882.356c-.35 0-.645-.119-.882-.356a1.198 1.198 0 01-.356-.882V4.21z"
              ></path>
            </g>
          </svg>
        }
      />

      {isPersonalFinance ? null : (
        <DashboardQuickStatCard
          isLoading={isLoading}
          value={data?.total_sales}
          label={t("salesMonth", { month: data?.month })}
          className="bg-[#00D0681B]"
          href="/sale-insights/"
          additionalInfo="viewSalesInsight"
          icon={
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              fill="none"
              viewBox="0 0 16 16"
            >
              <mask
                id="mask0_12558_9451"
                style={{ maskType: "alpha" }}
                width="16"
                height="16"
                x="0"
                y="0"
                maskUnits="userSpaceOnUse"
              >
                <path fill="#D9D9D9" d="M0 0H16V16H0z"></path>
              </mask>
              <g mask="url(#mask0_12558_9451)">
                <path
                  fill="#3AB98D"
                  d="M9.5 14.266a1.29 1.29 0 01-.95.384 1.29 1.29 0 01-.95-.384L1.733 8.4a1.384 1.384 0 01-.4-.967V2.666c0-.366.13-.68.392-.941.261-.261.575-.392.942-.392h4.766c.19 0 .367.036.534.108.166.073.31.17.433.292l5.867 5.883c.255.256.383.57.383.942s-.128.686-.383.942L9.5 14.266zM4.333 5.333a.964.964 0 00.709-.292.964.964 0 00.291-.708.964.964 0 00-.291-.708.964.964 0 00-.709-.292.964.964 0 00-.708.292.964.964 0 00-.292.708c0 .278.098.514.292.708.194.195.43.292.708.292z"
                ></path>
              </g>
            </svg>
          }
        />
      )}

      {isPersonalFinance ? null : (
        <DashboardQuickStatCard
          isLoading={isLoading}
          label={t("purchaseMonth", { month: data?.month })}
          value={data?.total_purchases}
          href="/purchase-insights"
          className="bg-[#0280FF12]"
          additionalInfo="viewPurchaseInsight"
          icon={
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              fill="none"
              viewBox="0 0 16 16"
            >
              <mask
                id="mask0_12558_8658"
                style={{ maskType: "alpha" }}
                width="16"
                height="16"
                x="0"
                y="0"
                maskUnits="userSpaceOnUse"
              >
                <path fill="#D9D9D9" d="M0 0H16V16H0z"></path>
              </mask>
              <g mask="url(#mask0_12558_8658)">
                <path
                  fill="#0880EA"
                  d="M4.667 14.666c-.367 0-.68-.13-.942-.391a1.284 1.284 0 01-.392-.942c0-.367.13-.68.392-.942.261-.26.575-.391.942-.391.366 0 .68.13.941.391.261.261.392.575.392.942s-.13.68-.392.942a1.284 1.284 0 01-.941.391zm6.666 0c-.366 0-.68-.13-.941-.391a1.284 1.284 0 01-.392-.942c0-.367.13-.68.392-.942.26-.26.575-.391.941-.391.367 0 .68.13.942.391.261.261.392.575.392.942s-.13.68-.392.942a1.284 1.284 0 01-.942.391zm-7.866-12H13.3c.255 0 .45.114.583.342a.672.672 0 01.017.692l-2.367 4.266a1.335 1.335 0 01-.491.517c-.206.122-.43.183-.675.183H5.4L4.667 10H12c.189 0 .347.064.475.191a.645.645 0 01.192.475.645.645 0 01-.192.475.645.645 0 01-.475.192H4.667c-.5 0-.878-.22-1.134-.658-.255-.44-.266-.875-.033-1.309l.9-1.633L2 2.666h-.667a.645.645 0 01-.475-.191A.645.645 0 01.667 2c0-.19.064-.348.191-.475a.645.645 0 01.475-.192h1.084a.67.67 0 01.35.1.622.622 0 01.25.283l.45.95z"
                ></path>
              </g>
            </svg>
          }
        />
      )}

      {!isPersonalFinance && expenseStatCard}
    </div>
  );
}

export { DashboardQuickStats };

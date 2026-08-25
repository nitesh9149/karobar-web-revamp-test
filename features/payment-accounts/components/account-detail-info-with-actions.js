import React from "react";
import { AccountActions } from "./account-actions";
import { ACCOUNT_TYPE_ICON_OBJ } from "./account-card";
import { cn, isCurrentBusinessArchived } from "@/utils";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { usePaymentAccountDetail } from "@/features/payment-accounts/queries-mutations";
import { Skeleton } from "@/components/ui/skeleton";
import { PdfIcon } from "@/components/icons";
import { BodyMd, HeadingLg, HeadingXl } from "@/components/ui/typography";
import { ButtonLink } from "@/components/ui/button";
import { AccountType } from "./add-update-account-form";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import { usePrivacyMode } from "@/hooks/use-privacy-mode";

import { NextSeo } from "@/lib/next-seo";
import { useTranslation } from "@/lib/next-i18next";

function AccountDetailInfoWithActions() {
  const { t } = useTranslation();
  const privacyMode = usePrivacyMode();
  const { data, isLoading } = usePaymentAccountDetail();
  const currencyFormatter = useCurrencyPositionFormatter({ privacyMode });
  const type = data?.account_type;

  const isPermissionViewBusinessStatusReports = useStaffPermissionCheck(
    "view_business_status_reports",
  );
  return (
    <>
      <NextSeo title={data?.account_name} />
      <div className="space-y-6">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span
              className={cn(
                "p-3 bg-secondary rounded-4",
                isLoading && "animate-pulse",
              )}
            >
              {ACCOUNT_TYPE_ICON_OBJ[type || AccountType.enum.cash]}
            </span>
            {isLoading ? (
              <Skeleton className="h-7 w-28 rounded-4" />
            ) : (
              <HeadingLg className="break-all" as="h3">
                {data?.account_name}
              </HeadingLg>
            )}
          </div>
          {!isCurrentBusinessArchived() && (
            <div className="flex-shrink-0">
              <AccountActions
                type={type}
                isDetailLoading={isLoading}
                canDelete={data?.can_delete}
              />
            </div>
          )}
        </div>
        <div className="flex items-center justify-between w-full">
          <div className="space-y-1.5">
            <BodyMd className="text-default-secondary">
              {t("currentBalance")}
            </BodyMd>
            <HeadingXl
              className={cn(
                data?.net_amount < 0
                  ? "text-secondary-hover"
                  : "text-primary-hover",
                data?.net_amount === 0 && "text-default",
                isLoading && "animate-pulse",
              )}
            >
              {currencyFormatter(Math.abs(data?.net_amount ?? 0))}
            </HeadingXl>
          </div>

          {isLoading ||
          !isPermissionViewBusinessStatusReports ||
          isCurrentBusinessArchived() ? null : (
            <ButtonLink
              intent="plain"
              className="p-0"
              iconStart={PdfIcon}
              disabled={isLoading}
              href={
                type === "cash"
                  ? "/reports/cash-in-hand-statement/"
                  : `/reports/bank-statement?paymentAccountId=${data.idx}`
              }
            >
              {t("viewReport")}
            </ButtonLink>
          )}
        </div>
      </div>
    </>
  );
}

export { AccountDetailInfoWithActions };

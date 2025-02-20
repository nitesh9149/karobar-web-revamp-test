import { PlusIcon, SettingsIcon } from "@/components/icons";
import { Button, ButtonLink } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { PageActions } from "@/components/ui/page";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { TRANSACTION_TYPE } from "@/data/constants";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import mixpanel from "@/lib/mixpanel";
import { useTranslation } from "next-i18next";

function SalesReturnPageAction() {
  const { t } = useTranslation();
  const isPermissionCreateSale = useStaffPermissionCheck("create_sale");
  const isPermissionEditTransactionSettings = useStaffPermissionCheck(
    "edit_transaction_settings",
  );

  return (
    <>
      <PageActions className="max-[600px]:ml-auto max-[600px]:flex-row-reverse max-[600px]:flex-grow flex-row">
        {isPermissionEditTransactionSettings && (
          <Tooltip>
            <TooltipTrigger asChild>
              <IconButton
                href="/settings/feature-settings/transactions"
                intent="neutralOutline"
              >
                <SettingsIcon />
              </IconButton>
            </TooltipTrigger>
            <TooltipContent title={t("transactionSettings")} />
          </Tooltip>
        )}
        {isPermissionCreateSale && (
          <ButtonLink
            size="2"
            className="w-full"
            iconStart={PlusIcon}
            href="/sales-return/create"
            onClick={() => {
              mixpanel.trackTransactionCTA({
                type: TRANSACTION_TYPE.saleReturn,
                isBtn: true,
              });
            }}
          >
            {t("createSalesReturn")}
          </ButtonLink>
        )}
      </PageActions>
    </>
  );
}
export { SalesReturnPageAction };

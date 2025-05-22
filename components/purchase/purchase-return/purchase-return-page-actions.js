import { PlusIcon, SettingsIcon } from "@/components/icons";
import { ButtonLink } from "@/components/ui/button";
import { IconButtonLink } from "@/components/ui/icon-button";
import { PageActions } from "@/components/ui/page";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { TRANSACTION_TYPE } from "@/features/transaction/constants";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import mixpanel from "@/lib/mixpanel";
import { useTranslation } from "@/lib/next-i18next";

function PurchaseReturnPageAction() {
  const { t } = useTranslation();
  const isPermissionCreatePurchase = useStaffPermissionCheck("create_purchase");
  const isPermissionEditTransactionSettings = useStaffPermissionCheck(
    "edit_transaction_settings",
  );
  return (
    <>
      <PageActions className="max-[600px]:ml-auto max-[600px]:flex-row-reverse max-[600px]:flex-grow flex-row">
        {isPermissionEditTransactionSettings && (
          <Tooltip>
            <TooltipTrigger asChild>
              <IconButtonLink
                href="/settings/feature-settings/transactions"
                intent="neutralOutline"
              >
                <SettingsIcon />
              </IconButtonLink>
            </TooltipTrigger>
            <TooltipContent title="transactionSettings" />
          </Tooltip>
        )}
        {isPermissionCreatePurchase && (
          <ButtonLink
            size="2"
            className="w-full"
            iconStart={PlusIcon}
            href="/purchase-return/create"
            onClick={() => {
              mixpanel.trackTransactionCTA({
                type: TRANSACTION_TYPE.purchaseReturn,
                isBtn: true,
              });
            }}
          >
            {t("createPurchaseReturn")}
          </ButtonLink>
        )}
      </PageActions>
    </>
  );
}
export { PurchaseReturnPageAction };

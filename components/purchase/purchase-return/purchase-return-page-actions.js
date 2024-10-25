"use client";
import { PlusIcon, SettingsIcon } from "@/components/icons";
import { Button, ButtonLink } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { PageActions } from "@/components/ui/page";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";

function PurchaseReturnPageAction() {
  const isPermissionCreatePurchase = useStaffPermissionCheck("create_purchase");
  const isPermissionEditTransactionSettings = useStaffPermissionCheck(
    "edit_transaction_settings"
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
            <TooltipContent title="Transaction Settings" />
          </Tooltip>
        )}
        {isPermissionCreatePurchase && (
          <ButtonLink
            href="/purchase-return/create"
            className="w-full"
            size="2"
            iconStart={PlusIcon}
          >
            Create Purchase Return
          </ButtonLink>
        )}
      </PageActions>
    </>
  );
}
export { PurchaseReturnPageAction };

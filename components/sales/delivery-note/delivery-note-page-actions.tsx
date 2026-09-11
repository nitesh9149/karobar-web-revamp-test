import { PlusIcon, SettingsIcon } from "@/components/icons";
import { ButtonLink } from "@/components/ui/button";
import { IconButtonLink } from "@/components/ui/icon-button";
import { PageActions } from "@/components/ui/page";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useDeliveryNoteEnabled } from "@/hooks/use-delivery-note-enabled";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import { useTranslation } from "@/lib/next-i18next";

const DeliveryNotePageActions = () => {
  const isPermissionCreateSale = useStaffPermissionCheck("create_sale");
  const isPermissionEditTransactionSettings = useStaffPermissionCheck(
    "edit_transaction_settings",
  );
  const isDeliveryNoteEnabled = useDeliveryNoteEnabled();
  const { t } = useTranslation();

  return (
    <PageActions className="max-[600px]:ml-auto max-[600px]:flex-row-reverse max-[600px]:flex-grow flex-row">
      {isPermissionEditTransactionSettings && (
        <Tooltip>
          <TooltipTrigger asChild>
            <IconButtonLink
              intent="neutralOutline"
              href="/settings/feature-settings/transactions"
            >
              <SettingsIcon />
            </IconButtonLink>
          </TooltipTrigger>
          <TooltipContent title="transactionSettings" />
        </Tooltip>
      )}
      {isPermissionCreateSale && isDeliveryNoteEnabled && (
        <ButtonLink
          size="2"
          className="w-full"
          iconStart={PlusIcon}
          href="/delivery-note/create"
        >
          {t("createNewNote")}
        </ButtonLink>
      )}
    </PageActions>
  );
};

export default DeliveryNotePageActions;

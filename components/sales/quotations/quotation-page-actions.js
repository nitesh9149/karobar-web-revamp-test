import { PlusIcon } from "@/components/icons";
import { ButtonLink } from "@/components/ui/button";
import { PageActions } from "@/components/ui/page";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import mixpanel from "@/lib/mixpanel";
import { useTranslation } from "next-i18next";

function QuotationsPageAction() {
  const { t } = useTranslation();
  const isPermissionCreateSale = useStaffPermissionCheck("create_sale");
  return (
    <>
      <PageActions className="max-[600px]:ml-auto max-[600px]:flex-row-reverse max-[600px]:flex-grow flex-row">
        {isPermissionCreateSale && (
          <ButtonLink
            size="2"
            className="w-full"
            iconStart={PlusIcon}
            href="/quotations/create"
            onClick={() => {
              mixpanel.trackTransactionCTA({
                type: "quotation",
                isBtn: true,
              });
            }}
          >
            {t("createNewQuotation")}
          </ButtonLink>
        )}
      </PageActions>
    </>
  );
}
export { QuotationsPageAction };

"use client";
import { PlusIcon } from "@/components/icons";
import { Button, ButtonLink } from "@/components/ui/button";
import { PageActions } from "@/components/ui/page";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";

function QuotationsPageAction() {
  const isPermissionCreateSale = useStaffPermissionCheck("create_sale");
  return (
    <>
      <PageActions className="max-[600px]:ml-auto max-[600px]:flex-row-reverse max-[600px]:flex-grow flex-row">
        {isPermissionCreateSale && (
          <ButtonLink
            href="/quotations/create"
            className="w-full"
            size="2"
            iconStart={PlusIcon}
          >
            Create New Quotation
          </ButtonLink>
        )}
      </PageActions>
    </>
  );
}
export { QuotationsPageAction };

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

function SalesInvoicesPageAction() {
  return (
    <>
      <PageActions className="max-[600px]:ml-auto max-[600px]:flex-row-reverse max-[600px]:flex-grow flex-row">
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
        <ButtonLink
          href="/sales-invoices/create-sales"
          className="w-full"
          size="2"
          iconStart={PlusIcon}
        >
          Create Sales Invoice
        </ButtonLink>
      </PageActions>
    </>
  );
}
export { SalesInvoicesPageAction };

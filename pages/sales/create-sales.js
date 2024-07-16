import { SettingsIcon } from "@/components/icons";
import { CreateSalesForm } from "@/components/sales/sales-invoices/create-sales-form";
import { IconButton } from "@/components/ui/icon-button";
import { Page, PageActions, PageHeader } from "@/components/ui/page";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { InvoiceLayoutWrapper } from "@/layouts/dashboard";
import { NextSeo } from "next-seo";

export default function CreateSalesPage() {
  return (
    <>
      <NextSeo title="Create Sales Invoice" />
      <Page className="bg-secondary">
        <PageHeader back title="Create Sales Invoice">
          <PageActions>
            <Tooltip>
              <TooltipTrigger asChild>
                <IconButton intent="neutralOutline">
                  <SettingsIcon />
                </IconButton>
              </TooltipTrigger>
              <TooltipContent title="Transaction Settings" />
            </Tooltip>
          </PageActions>
        </PageHeader>
        <div className="min-h-16 mt-7 mb-8">
          <CreateSalesForm />
        </div>
      </Page>
    </>
  );
}

InvoiceLayoutWrapper(CreateSalesPage);

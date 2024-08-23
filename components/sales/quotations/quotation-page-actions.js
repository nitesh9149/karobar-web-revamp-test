"use client";
import { PlusIcon } from "@/components/icons";
import { Button, ButtonLink } from "@/components/ui/button";
import { PageActions } from "@/components/ui/page";

function QuotationsPageAction() {
  return (
    <>
      <PageActions className="max-[600px]:ml-auto max-[600px]:flex-row-reverse max-[600px]:flex-grow flex-row">
        <ButtonLink
          href="/quotations/create-quotation"
          className="w-full"
          size="2"
          iconStart={PlusIcon}
        >
          Create New Quotation
        </ButtonLink>
      </PageActions>
    </>
  );
}
export { QuotationsPageAction };

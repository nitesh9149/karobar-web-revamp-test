import React from "react";
import { DashboardLayout } from "./dashboard";
import { ProtectedLayout } from "./protected";
import { useTransactions } from "@/query-mutations/transactions";
import { EmptyTransactionState } from "@/components/empty-transaction-state";

function InvoiceListLayout({ children, type }) {
  const invoiceListQuery = useTransactions({ type: type });
  const invoiceList = invoiceListQuery?.data?.pages?.flatMap(
    (page) => page.results
  );
  const noInvoiceOnInitialFetch =
    !invoiceListQuery?.isLoading && !invoiceList.length;
  let emptyData = { title: "", description: "", linkTitle: "" };
  switch (type) {
    case "sale":
      emptyData.title = "Create Your First Sales Invoice";
      emptyData.description =
        "Click on the create sales invoice button and start managing your sales invoices.";
      emptyData.linkTitle = "Create Sales Invoice";
      break;
    case "sale-return":
      emptyData.title = "Create Your First Sales Return";
      emptyData.description =
        "Click on the create sales return button and start managing your sales returns.";
      emptyData.linkTitle = "Create Sales Return";
      break;
    case "estimate":
      emptyData.title = "Create Your First Quotation";
      emptyData.description =
        "Click on the create new quotation button and start managing your quotations.";
      emptyData.linkTitle = "Create New Quotation";
      break;
  }
  return (
    <>
      {noInvoiceOnInitialFetch ? (
        <EmptyTransactionState
          title={emptyData?.title}
          description={emptyData?.description}
          linkTitle={emptyData?.linkTitle}
        />
      ) : (
        children
      )}
    </>
  );
}

function InvoiceListLayoutWrapper(component, type) {
  component.getLayout = (page) => (
    <ProtectedLayout>
      <DashboardLayout>
        <InvoiceListLayout type={type}>{page}</InvoiceListLayout>
      </DashboardLayout>
    </ProtectedLayout>
  );
}

export { InvoiceListLayoutWrapper };

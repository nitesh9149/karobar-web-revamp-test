import { QuotationsPageAction } from "@/components/sales/quotations/actions";
import { Filter } from "@/components/sales/quotations/filter";
import { QuotationTable } from "@/components/sales/quotations/quotation-table";
import { Page, PageHeader } from "@/components/ui/page";

export const metadata = {
  title: "Quotations",
};
export default function QuotationListPage() {
  return (
    <Page>
      <PageHeader title="Quotation (12)">
        <QuotationsPageAction />
      </PageHeader>
      <Filter />
      <QuotationTable />
    </Page>
  );
}

import { PartiesLayoutWrapper } from "@/layouts/parties";
import { PartyDetailInfo } from "@/features/parties/components/party-detail-info";
import { PartiesRelatedTransactions } from "@/features/parties/components/parties-related-transactions";

export default function PartyDetailPage() {
  return (
    <section className="p-6 bg-background">
      <PartyDetailInfo />
      <PartiesRelatedTransactions />
    </section>
  );
}

PartiesLayoutWrapper(PartyDetailPage);

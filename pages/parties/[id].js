import { PartiesLayoutWrapper } from "@/layouts/parties";
import { Transactions } from "@/components/parties/transactions";
import { PartyDetailInfo } from "@/components/parties/party-detail-info";

export default function PartyDetailPage() {
  return (
    <section className="p-6 bg-background">
      <PartyDetailInfo />
      <Transactions />
    </section>
  );
}

PartiesLayoutWrapper(PartyDetailPage);

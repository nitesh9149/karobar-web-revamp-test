import { useRouter } from "next/router";
import { PartiesLayoutWrapper } from "@/layouts/parties";
import { PartyDetailInfo } from "@/features/parties/components/party-detail-info";
import { PartiesRelatedTransactions } from "@/features/parties/components/parties-related-transactions";

export default function PartyDetailPage() {
  const router = useRouter();
  const partyId = router.query.id;

  return (
    <section key={partyId} className="p-6 bg-background">
      <PartyDetailInfo />
      <PartiesRelatedTransactions />
    </section>
  );
}

PartiesLayoutWrapper(PartyDetailPage);

import { PartiesLayoutWrapper } from "@/layouts/parties";
import { PartyDetailInfo } from "@/features/parties/components/party-detail-info";
import { PartiesRelatedTransactions } from "@/features/parties/components/parties-related-transactions";
import { useRouter } from "next/router";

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

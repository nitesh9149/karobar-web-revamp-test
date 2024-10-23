import { useRouter } from "next/router";
import { PartiesLayoutWrapper } from "@/layouts/parties";
import { PartyDetailInfo } from "@/features/parties/components/party-detail-info";
import { PartiesRelatedTransactions } from "@/features/parties/components/parties-related-transactions";
import { usePartyDetail } from "@/features/parties/queries-mutations";

export default function PartyDetailPage() {
  const router = useRouter();
  const partyId = router.query.id;
  const { data: partyDetail, isLoading } = usePartyDetail(partyId);

  return (
    <section key={partyId} className="p-6 bg-background">
      <PartyDetailInfo partyDetail={partyDetail} isLoading={isLoading} />
      <PartiesRelatedTransactions partyType={partyDetail?.party_type} />
    </section>
  );
}

PartiesLayoutWrapper(PartyDetailPage);

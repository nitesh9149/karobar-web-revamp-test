import { useRouter } from "next/router";
import { useErrorBoundary } from "react-error-boundary";
import { PartiesLayoutWrapper } from "@/layouts/parties";
import { PartyDetailInfo } from "@/features/parties/components/party-detail-info";
import { PartiesRelatedTransactions } from "@/features/parties/components/parties-related-transactions";
import { usePartyDetail } from "@/features/parties/queries-mutations";

export default function PartyDetailPage() {
  const router = useRouter();
  const partyId = router.query.id;
  const { showBoundary } = useErrorBoundary();
  const { data: partyDetail, isLoading, error } = usePartyDetail(partyId);

  if (error?.response?.status === 404) {
    showBoundary(error);
  }

  return (
    <section key={partyId} className="p-6 bg-background">
      <PartyDetailInfo partyDetail={partyDetail} isLoading={isLoading} />
      <PartiesRelatedTransactions partyType={partyDetail?.party_type} />
    </section>
  );
}

PartiesLayoutWrapper(PartyDetailPage);

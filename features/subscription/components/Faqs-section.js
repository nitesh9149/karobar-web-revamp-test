import { Card, CardBody } from "@/components/ui/card";
import { BodySm, HeadingLg, HeadingSm } from "@/components/ui/typography";
import { useFaqsCategories } from "@/features/support/queries-mutations";

function FaqsSection() {
  const { data, isLoading } = useFaqsCategories({ search: "subscription" });

  const faqList = data?.pages[0]?.results[0]?.faqs;
  if (faqList?.length === 0 || isLoading) return null;
  return (
    <div className="space-y-4">
      {faqList?.length > 0 && <HeadingLg>Frequently Asked Questions</HeadingLg>}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {faqList?.map(({ question, answer, idx, translation }) => (
          <Card key={idx}>
            <CardBody>
              <HeadingSm>{translation?.question || question}</HeadingSm>
              <BodySm>{translation?.answer || answer}</BodySm>
            </CardBody>
          </Card>
        ))}
      </div>
    </div>
  );
}
export { FaqsSection };

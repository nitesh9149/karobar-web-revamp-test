import { Card, CardBody } from "@/components/ui/card";
import { BodySm, HeadingLg, HeadingSm } from "@/components/ui/typography";

function FaqsSection() {
  return (
    <div className="space-y-4">
      <HeadingLg>Frequently Asked Questions</HeadingLg>
      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardBody>
            <HeadingSm>What is Mero Karobar&apos;s refund policy?</HeadingSm>
            <BodySm>
              Karobar app is a Nepali business app from where one can manage
              their business accounting & inventory easily from their mobile
              app.
            </BodySm>
          </CardBody>
        </Card>
        <Card>
          <CardBody>
            <HeadingSm>What is Mero Karobar&apos;s refund policy?</HeadingSm>
            <BodySm>
              Karobar app is a Nepali business app from where one can manage
              their business accounting & inventory easily from their mobile
              app.
            </BodySm>
          </CardBody>
        </Card>
        <Card>
          <CardBody>
            <HeadingSm>What is Mero Karobar&apos;s refund policy?</HeadingSm>
            <BodySm>
              Karobar app is a Nepali business app from where one can manage
              their business accounting & inventory easily from their mobile
              app.
            </BodySm>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
export { FaqsSection };

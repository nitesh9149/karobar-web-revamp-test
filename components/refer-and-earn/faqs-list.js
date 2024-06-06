import { useFaqsCategories } from "@/query-mutations/support";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "../ui/accordion";
import { BodyMd, BodySm, HeadingMd } from "../ui/typography";

function FaqsList() {
  const { data } = useFaqsCategories({ search: "Refer and Earn" });
  const faqList = data?.results[0]?.faqs;
  return (
    <>
      {faqList?.length && (
        <div className="border border-soft rounded-5 p-6 hidden">
          <HeadingMd className="mb-4">FAQs</HeadingMd>
          <Accordion type="single" defaultValue={faqList?.idx} collapsible>
            {faqList?.map(({ question, answer, idx }) => (
              <AccordionItem className="border-soft" key={idx} value={idx}>
                <AccordionTrigger>
                  <BodyMd weight="500">{question}</BodyMd>
                </AccordionTrigger>
                <AccordionContent>
                  <BodySm className="text-default-secondary" weight={"400"}>
                    {answer}
                  </BodySm>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      )}
    </>
  );
}
export { FaqsList };

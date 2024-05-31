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
  console.log(data)
  const faqList = data?.results[2].faqs;
  return (
    <>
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
    </>
  );
}
export { FaqsList };

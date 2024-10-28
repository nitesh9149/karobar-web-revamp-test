import { cn } from "@/utils";
import { UpgradePaymentSection } from "./upgrade-payment-section";
import { FaqsSection } from "./Faqs-section";
import { TestimonialSlider } from "./testimonial-slider";
import { useTestimonials } from "../queries-mutations";

function UpgradePlanSection() {
  const { data: testimonials, isLoading } = useTestimonials();
  return (
    <div className="w-full max-w-7xl mx-auto space-y-8">
      <section
        className={cn(
          "bg-background md:shadow-3 md:p-3 md:rounded-5 grid md:grid-cols-[0.8fr_1fr] gap-3"
        )}
      >
        <UpgradePaymentSection />
        <div className="md:block hidden bg-tertiary rounded-5 p-12">
          {!isLoading && <TestimonialSlider testimonials={testimonials} />}
        </div>
      </section>
      <FaqsSection />
    </div>
  );
}
export { UpgradePlanSection };

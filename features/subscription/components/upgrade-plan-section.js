import { cn } from "@/utils";
import { UpgradePaymentSection } from "./upgrade-payment-section";
import { FaqsSection } from "./Faqs-section";
import { TestimonialSlider } from "./testimonial-slider";
import { RedirectLoader } from "@/components/redirect-loader";
import { useProPlan, useTestimonials } from "../queries-mutations";
import { useUserCountry } from "@/hooks/use-user-country";
import { useTranslation } from "@/lib/next-i18next";

function UpgradePlanSection() {
  const { t } = useTranslation();
  const userCountry = useUserCountry();
  const { data: proPlan, isLoading: isLoadingProPlan } = useProPlan();
  const { data: testimonials, isLoading: isLoadingTestimonials } =
    useTestimonials();

  const testimonialsCountryWise = testimonials?.filter(
    (testimonial) => testimonial.country === userCountry?.name,
  );

  if (isLoadingProPlan || isLoadingTestimonials) {
    return (
      <RedirectLoader portal={false}>{t("gettingThingsReady")}</RedirectLoader>
    );
  }

  return (
    <div className="w-full max-w-7xl mx-auto space-y-8">
      <section
        className={cn(
          "bg-background md:shadow-3 md:p-3 md:rounded-5 grid md:grid-cols-[0.8fr_1fr] gap-3",
        )}
      >
        <UpgradePaymentSection proPlan={proPlan} />
        <div className="md:block hidden bg-tertiary rounded-5 p-12">
          <TestimonialSlider testimonials={testimonialsCountryWise ?? []} />
        </div>
      </section>
      <FaqsSection />
    </div>
  );
}

export { UpgradePlanSection };

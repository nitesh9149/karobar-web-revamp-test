import { ContactSupportDialog } from "@/components/contact-support-dialog";
import { Button, ButtonLink } from "@/components/ui/button";
import { CardBody } from "@/components/ui/card";
import { BodyMd, HeadingLg } from "@/components/ui/typography";
import mixpanel from "@/lib/mixpanel";
import paymentFailedLottie from "@/public/lottie-files/payment-failed.json";
import Lottie from "lottie-react";
import { useEffect } from "react";

function SubscriptionErrorCard({ error, plan, coupon, paymentMethod }) {
  useEffect(() => {
    mixpanel.trackBuySubscriptionFailure({
      plan,
      coupon,
      paymentMethod,
      error,
    });
  }, [coupon, error, paymentMethod, plan]);

  return (
    <CardBody className="items-center text-center p-4">
      <Lottie
        className="w-[220px] h-[220px] mx-auto -my-4"
        animationData={paymentFailedLottie}
        loop={true}
      />
      <HeadingLg>Payment Failed!</HeadingLg>
      <BodyMd className="text-default-secondary">
        There&apos;s a technical problem occurred which resulted to your failed
        payment. Please try again or contact our support center.
      </BodyMd>
      <div className="flex items-center gap-3 pt-2">
        <ButtonLink href="/">Try Again</ButtonLink>
        <ContactSupportDialog>
          <Button intent="outline">Contact Support</Button>
        </ContactSupportDialog>
      </div>
    </CardBody>
  );
}

export { SubscriptionErrorCard };

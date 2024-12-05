import { CardBody } from "@/components/ui/card";
import { BodyMd, HeadingLg } from "@/components/ui/typography";
import mixpanel from "@/lib/mixpanel";
import paymentSuccessLottie from "@/public/lottie-files/payment-success.json";
import Lottie from "lottie-react";
import { useEffect } from "react";

function SubscriptionSuccessCard({ plan, coupon, paymentMethod }) {
  useEffect(() => {
    mixpanel.trackBuySubscriptionSuccess({
      plan,
      coupon,
      payment_method: paymentMethod,
    });
  }, [coupon, paymentMethod, plan]);

  return (
    <CardBody className="items-center text-center p-4">
      <Lottie
        loop={false}
        animationData={paymentSuccessLottie}
        className="w-[220px] h-[220px] mx-auto -my-4"
      />
      <HeadingLg>Congratulations! 🎉</HeadingLg>
      <BodyMd className="text-default-secondary">
        You have successfully subscribed to our premium plan. Now you are able
        to use more features to manage your business. Thank you for choosing &
        supporting us.
      </BodyMd>
      <div className="flex items-center gap-3 p-4">
        <span className="animate-spin">
          <svg
            aria-hidden
            focusable={false}
            xmlns="http://www.w3.org/2000/svg"
            width="19"
            height="19"
            fill="none"
            viewBox="0 0 19 19"
          >
            <path
              fill="#65636D"
              fillRule="evenodd"
              d="M8.698.96a1.25 1.25 0 01-.83 1.561 6.75 6.75 0 108.457 8.335 1.25 1.25 0 012.4.696 9.249 9.249 0 01-17.783-.056A9.25 9.25 0 017.137.13a1.25 1.25 0 011.561.83z"
              clipRule="evenodd"
            ></path>
          </svg>
        </span>
        <BodyMd className="font-medium">Redirecting to Dashboard</BodyMd>
      </div>
    </CardBody>
  );
}

export { SubscriptionSuccessCard };

import { Card } from "@/components/ui/card";
import { Page } from "@/components/ui/page";
import { useVerifyEsewa } from "@/features/subscription/queries-mutations";
import { useRouter } from "next/router";
import { useEffect } from "react";
import { useUserStore } from "@/stores/user";
import { useShallow } from "zustand/react/shallow";
import { SIDEBAR_KEY } from "@/data/constants";
import { SubscriptionSuccessCard } from "@/features/subscription/components/subscription-success-card";
import { SubscriptionErrorCard } from "@/features/subscription/components/subscription-error-card";
import { SubscriptionProcessingCard } from "@/features/subscription/components/subscription-processing-card";

const PaymentProcessPage = () => {
  const router = useRouter();

  const paymentId = router.query.id;
  const paymentData = router.query.data;
  console.log({ router });

  const { user, updateUserInfo } = useUserStore(
    useShallow((state) => ({
      user: state.user,
      updateUserInfo: state.updateUserInfo,
    }))
  );

  const { mutate, isSuccess, isError } = useVerifyEsewa({
    onSuccess: (esewaData) => {
      const data = {
        ...user,
        subscription_expiry: esewaData?.subscription_expiry,
        package: esewaData?.package,
        subscription: esewaData?.subscription,
        package_detail: {
          platform: esewaData?.platform,
        },
      };
      updateUserInfo(data);
      setTimeout(() => {
        router.push("/");
      }, 3000);
    },
    onError: (error) => {},
  });

  useEffect(() => {
    const payload = {
      paymentId: paymentId,
      paymentData: paymentData,
    };

    if (paymentId) {
      setTimeout(() => {
        mutate(payload);
      }, 3000);
    }
  }, [paymentId, paymentData, mutate]);

  useEffect(() => {
    localStorage.setItem(SIDEBAR_KEY, true);
  }, []);

  return (
    <>
      <Page className="h-screen flex flex-col items-center justify-center bg-secondary">
        <Card className="w-[500px] shadow-2 border-none p-8">
          {isSuccess ? (
            <SubscriptionSuccessCard />
          ) : isError ? (
            <SubscriptionErrorCard />
          ) : (
            <SubscriptionProcessingCard />
          )}
        </Card>
      </Page>
    </>
  );
};

export default PaymentProcessPage;

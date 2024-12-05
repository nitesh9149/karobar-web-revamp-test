import { Card } from "@/components/ui/card";
import { Page } from "@/components/ui/page";
import { useVerifyKhalti } from "@/features/subscription/queries-mutations";
import { useRouter } from "next/router";
import { useEffect } from "react";
import { useUserStore } from "@/stores/user";
import { SIDEBAR_KEY } from "@/data/constants";
import { SubscriptionSuccessCard } from "@/features/subscription/components/subscription-success-card";
import { SubscriptionErrorCard } from "@/features/subscription/components/subscription-error-card";
import { SubscriptionProcessingCard } from "@/features/subscription/components/subscription-processing-card";

function getSearchParamsObjFromMalformedAsPath(malformedAsPath) {
  const asPath = malformedAsPath.replace("%3Fpidx%3D", "&pidx=");
  const searchParams = new URLSearchParams(asPath.split("?")[1]);
  return Object.fromEntries(searchParams.entries());
}

const PaymentProcessPage = () => {
  const router = useRouter();
  const updateUserInfo = useUserStore((state) => state.updateUserInfo);
  const searchParamsObj = getSearchParamsObjFromMalformedAsPath(router.asPath);

  const pidx = searchParamsObj.pidx;
  const coupon = searchParamsObj.coupon;
  const plan = searchParamsObj.package;
  const paymentMethod = searchParamsObj.payment_method;
  const purchaseOrderId = searchParamsObj.purchase_order_id;

  const { mutate, isSuccess, isError, error } = useVerifyKhalti({
    onSuccess: (khaltiData) => {
      const data = {
        subscription_expiry: khaltiData?.subscription_expiry,
        package: khaltiData?.package,
        subscription: khaltiData?.subscription,
        package_detail: {
          platform: khaltiData?.platform,
        },
      };
      updateUserInfo(data);
      setTimeout(() => {
        router.push("/");
      }, 3000);
    },
  });

  console.log({
    purchaseOrderId,
    pidx,
    router,
    searchParamsObj,
    isSuccess,
    error,
    isError,
  });

  useEffect(() => {
    if (purchaseOrderId && pidx) {
      mutate({ pidx: pidx, purchaseOrderId: purchaseOrderId });
    }
  }, [purchaseOrderId, pidx, mutate]);

  useEffect(() => {
    localStorage.setItem(SIDEBAR_KEY, true);
  }, []);

  const sharedProperties = { plan, coupon, paymentMethod };
  return (
    <>
      <Page className="h-screen flex flex-col items-center justify-center bg-secondary">
        <Card className="w-[500px] shadow-2 border-none p-8">
          {isSuccess ? (
            <SubscriptionSuccessCard {...sharedProperties} />
          ) : isError ? (
            <SubscriptionErrorCard {...sharedProperties} error={error} />
          ) : (
            <SubscriptionProcessingCard />
          )}
        </Card>
      </Page>
    </>
  );
};

export default PaymentProcessPage;

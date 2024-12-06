import { Card } from "@/components/ui/card";
import { Page } from "@/components/ui/page";
import {
  useVerifyEsewa,
  useVerifyKhalti,
} from "@/features/subscription/queries-mutations";
import { useRouter } from "next/router";
import { useEffect } from "react";
import { useUserStore } from "@/stores/user";
import { useShallow } from "zustand/react/shallow";
import { SIDEBAR_KEY } from "@/data/constants";
import { SubscriptionSuccessCard } from "@/features/subscription/components/subscription-success-card";
import { SubscriptionErrorCard } from "@/features/subscription/components/subscription-error-card";
import { SubscriptionProcessingCard } from "@/features/subscription/components/subscription-processing-card";

function getSearchParamsObjFromMalformedAsPath(malformedAsPath, method) {
  if (method === "khalti") {
    const asPath = malformedAsPath.replace("?pidx", "&pidx");
    const searchParams = new URLSearchParams(asPath.split("?")[1]);
    return Object.fromEntries(searchParams.entries());
  } else if (method === "esewa") {
    const asPath = malformedAsPath.replace("%3Fdata%3D", "&data=");
    const searchParams = new URLSearchParams(asPath.split("?")[1]);
    return Object.fromEntries(searchParams.entries());
  }
}

const PaymentProcessPage = () => {
  const router = useRouter();
  console.log({ router });
  const method = router.query.method;
  const { user, updateUserInfo } = useUserStore(
    useShallow((state) => ({
      user: state.user,
      updateUserInfo: state.updateUserInfo,
    }))
  );

  const verifyEsewaMutation = useVerifyEsewa({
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
  });

  const verifyKhaltiMutation = useVerifyKhalti({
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

  const paymentId = searchParamsObj.pidx;
  const plan = searchParamsObj.plan;
  const coupon = searchParamsObj.coupon;
  const paymentData = searchParamsObj.data;
  const purchaseOrderId = searchParamsObj.purchase_order_id;
  const paymentMethod = searchParamsObj.payment_method;

  const searchParamsObj = getSearchParamsObjFromMalformedAsPath(
    router.asPath,
    method
  );

  // based on the payment method, we will consider the
  // mutation to be used.

  // Since hook can't be conditionally rendered, we need to conditionally render
  // the value returned by the hook
  const mutation =
    method === "khalti" ? verifyKhaltiMutation : verifyEsewaMutation;

  const { mutate, isSuccess, isError, error } = mutation;

  useEffect(() => {
    localStorage.setItem(SIDEBAR_KEY, true);
  }, []);

  useEffect(() => {
    if (method === "esewa" && paymentId) {
      mutate({ paymentId: paymentId, paymentData: paymentData });
    } else if (method === "khalti" && purchaseOrderId && paymentId) {
      mutate({ pidx: paymentId, purchaseOrderId: purchaseOrderId });
    }
  }, [method, paymentId, paymentData, mutate, purchaseOrderId]);

  const sharedProperties = { coupon, plan, paymentMethod };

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

import { Card } from "@/components/ui/card";
import { Page } from "@/components/ui/page";
import {
  useVerifyBkash,
  useVerifyConnectIps,
  useVerifyEsewa,
  useVerifyFlutterwave,
  useVerifyKhalti,
  useVerifyTazapay,
} from "@/features/subscription/queries-mutations";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { useUserStore } from "@/stores/user";
import { useShallow } from "zustand/react/shallow";
import { SIDEBAR_KEY } from "@/data/constants";
import { CardBody } from "@/components/ui/card";
import { BodyMd, HeadingLg, HeadingMd } from "@/components/ui/typography";
import mixpanel from "@/lib/mixpanel";
import paymentSuccessLottie from "@/public/lottie-files/payment-success.json";
import paymentFailedLottie from "@/public/lottie-files/payment-failed.json";
import { Button, ButtonLink } from "@/components/ui/button";
import { ContactSupportDialog } from "@/components/contact-support-dialog";
import { ProtectedLayoutWrapper } from "@/layouts/protected";
import Lottie from "@/lib/lottie";
import { useTranslation } from "@/lib/next-i18next";

function getSearchParamsObjFromMalformedAsPath(malformedAsPath, method) {
  if (method === "khalti") {
    const asPath = malformedAsPath.replace("%3Fpidx%3D", "&pidx=");
    const searchParams = new URLSearchParams(asPath.split("?")[1]);
    return Object.fromEntries(searchParams.entries());
  } else if (method === "esewa") {
    const asPath = malformedAsPath.replace("%3Fdata%3D", "&data=");
    const searchParams = new URLSearchParams(asPath.split("?")[1]);
    return Object.fromEntries(searchParams.entries());
  } else {
    const searchParams = new URLSearchParams(malformedAsPath);
    return Object.fromEntries(searchParams.entries());
  }
}

function PaymentProcessPage() {
  const router = useRouter();
  const { method } = router.query;
  const { t } = useTranslation();

  return (
    <Page className="h-screen flex flex-col items-center justify-center bg-secondary">
      {method === "khalti" ||
      method === "esewa" ||
      method === "tazapay" ||
      method === "flutterwave" ||
      method === "bkash" ||
      method === "connect-ips" ? (
        <PaymentProcess />
      ) : (
        <HeadingLg>{t("unsupportedPaymentMethod")}</HeadingLg>
      )}
    </Page>
  );
}

const PaymentProcess = () => {
  const router = useRouter();
  const method = router.query.method;
  const [showError, setShowError] = useState(false);

  const { user, updateUserInfo } = useUserStore(
    useShallow((state) => ({
      user: state.user,
      updateUserInfo: state.updateUserInfo,
    })),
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

  const verifyTazapayMutation = useVerifyTazapay({
    onSuccess: (tazapayData) => {
      const data = {
        subscription_expiry: tazapayData?.subscription_expiry,
        package: tazapayData?.package,
        subscription: tazapayData?.subscription,
        package_detail: {
          platform: tazapayData?.platform,
        },
      };

      updateUserInfo(data);
      setTimeout(() => {
        router.push("/");
      }, 3000);
    },
  });

  const verifyFlutterwaveMutation = useVerifyFlutterwave({
    onSuccess: (flutterwaveData) => {
      const data = {
        subscription_expiry: flutterwaveData?.subscription_expiry,
        package: flutterwaveData?.package,
        subscription: flutterwaveData?.subscription,
        package_detail: {
          platform: flutterwaveData?.platform,
        },
      };

      updateUserInfo(data);
      setTimeout(() => {
        router.push("/");
      }, 3000);
    },
  });

  const verifyBkashMutation = useVerifyBkash({
    onSuccess: (bkashData) => {
      const data = {
        subscription_expiry: bkashData?.subscription_expiry,
        package: bkashData?.package,
        subscription: bkashData?.subscription,
        package_detail: {
          platform: bkashData?.platform,
        },
      };

      updateUserInfo(data);
      setTimeout(() => {
        router.push("/");
      }, 3000);
    },
  });

  const verifyConnectIpsMutation = useVerifyConnectIps({
    onSuccess: (connectIpsData) => {
      const data = {
        subscription_expiry: connectIpsData?.subscription_expiry,
        package: connectIpsData?.package,
        subscription: connectIpsData?.subscription,
        package_detail: {
          platform: connectIpsData?.platform,
        },
      };

      updateUserInfo(data);
      setTimeout(() => {
        router.push("/");
      }, 3000);
    },
  });

  const searchParamsObj = getSearchParamsObjFromMalformedAsPath(
    router.asPath,
    method,
  );

  const paymentId = searchParamsObj.pidx;
  const plan = searchParamsObj.plan;
  const coupon = searchParamsObj.coupon;
  const paymentData = searchParamsObj.data;
  const purchaseOrderId = searchParamsObj.purchase_order_id;

  // for Tazapay
  const paymentIdxTazapay = searchParamsObj.payment_idx;

  // for Flutterwave: read from router.query rather than searchParamsObj, which
  // mis-parses the first query param when the whole asPath is handed to
  // URLSearchParams
  const flutterwavePaymentIdx = router?.query?.payment_idx;
  const flutterwaveTxRef = router?.query?.tx_ref;
  const flutterwaveTransactionId = router?.query?.transaction_id;
  const flutterwaveStatus = router?.query?.status;
  const isFlutterwavePaymentAborted =
    flutterwaveStatus === "cancelled" || flutterwaveStatus === "failed";

  // for bKash: the redirect appends paymentID and status
  // (success | failure | cancel)
  const bkashPaymentId = router?.query?.paymentID;
  const bkashStatus = router?.query?.status;
  const isBkashPaymentAborted =
    Boolean(bkashStatus) && bkashStatus !== "success";

  // for Connect Ips
  const TXNID = router?.query?.TXNID;

  // based on the payment method, we will consider the
  // mutation to be used.
  // Since hook can't be conditionally rendered, we need to conditionally render
  // the value returned by the hook
  const mutation =
    method === "connect-ips"
      ? verifyConnectIpsMutation
      : method === "tazapay"
        ? verifyTazapayMutation
        : method === "flutterwave"
          ? verifyFlutterwaveMutation
          : method === "bkash"
            ? verifyBkashMutation
            : method === "khalti"
              ? verifyKhaltiMutation
              : verifyEsewaMutation;

  const { mutate, isSuccess, isError, error } = mutation;

  const { t } = useTranslation();

  useEffect(() => {
    localStorage.setItem(SIDEBAR_KEY, true);
  }, []);

  useEffect(() => {
    if (method === "esewa" && paymentId) {
      mutate({ paymentId: paymentId, paymentData: paymentData });
    } else if (method === "khalti" && purchaseOrderId && paymentId) {
      mutate({ pidx: paymentId, purchaseOrderId: purchaseOrderId });
    } else if (method === "tazapay" && paymentIdxTazapay) {
      mutate({ paymentIdx: paymentIdxTazapay });
    } else if (
      method === "flutterwave" &&
      flutterwavePaymentIdx &&
      !isFlutterwavePaymentAborted
    ) {
      mutate({
        paymentIdx: flutterwavePaymentIdx,
        txRef: flutterwaveTxRef,
        transactionId: flutterwaveTransactionId,
      });
    } else if (method === "bkash" && bkashPaymentId && !isBkashPaymentAborted) {
      mutate({ paymentId: bkashPaymentId });
    } else if (method === "connect-ips" && TXNID) {
      mutate({ txnid: TXNID });
    } else {
      setShowError(true);
    }
  }, [
    method,
    paymentId,
    paymentData,
    mutate,
    purchaseOrderId,
    paymentIdxTazapay,
    flutterwavePaymentIdx,
    flutterwaveTxRef,
    flutterwaveTransactionId,
    isFlutterwavePaymentAborted,
    bkashPaymentId,
    isBkashPaymentAborted,
    TXNID,
  ]);

  const sharedProperties = { coupon, plan, paymentMethod: method };

  return (
    <>
      <Card className="w-[500px] shadow-2 border-none p-8">
        {isSuccess ? (
          <SubscriptionSuccessCard {...sharedProperties} />
        ) : isError || showError ? (
          <SubscriptionErrorCard {...sharedProperties} error={error} />
        ) : (
          <CardBody className="flex-row gap-6 items-center">
            <span className="animate-spin w-fit">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="42"
                height="42"
                fill="none"
                viewBox="0 0 42 42"
              >
                <path
                  fill="#65636D"
                  fillRule="evenodd"
                  d="M16.781 1.048a1.5 1.5 0 01-.971 1.878 18.336 18.336 0 00-7.951 5.069 18.505 18.505 0 00-4.408 8.37 18.58 18.58 0 00.295 9.466 18.487 18.487 0 004.92 8.075 18.318 18.318 0 008.25 4.558c3.098.772 6.342.717 9.412-.158 3.07-.875 5.86-2.54 8.095-4.832a18.496 18.496 0 004.65-8.236 1.487 1.487 0 011.817-1.067c.795.21 1.27 1.03 1.06 1.83a21.494 21.494 0 01-5.403 9.57 21.299 21.299 0 01-9.408 5.616 21.196 21.196 0 01-10.937.184 21.288 21.288 0 01-9.59-5.297A21.485 21.485 0 01.896 26.69a21.593 21.593 0 01-.343-11.003 21.506 21.506 0 015.123-9.726A21.31 21.31 0 0114.915.07c.784-.249 1.62.189 1.866.978z"
                  clipRule="evenodd"
                ></path>
              </svg>
            </span>
            <div>
              <HeadingMd>{t("yourSubscriptionBeingProcessed")}</HeadingMd>
              <BodyMd>{t("verifyPayment")}</BodyMd>
            </div>
          </CardBody>
        )}
      </Card>
    </>
  );
};

function SubscriptionSuccessCard({ plan, coupon, paymentMethod }) {
  const { t } = useTranslation();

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
      <HeadingLg>{t("congratulations")}! 🎉</HeadingLg>
      <BodyMd className="text-default-secondary">
        {t("successfullySubscribedToOurPremiumPlan")}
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
        <BodyMd className="font-medium">{t("redirectingToDashboard")}</BodyMd>
      </div>
    </CardBody>
  );
}

function SubscriptionErrorCard({ error, plan, coupon, paymentMethod }) {
  useEffect(() => {
    mixpanel.trackBuySubscriptionFailure({
      plan,
      coupon,
      paymentMethod,
      error,
    });
  }, [coupon, error, paymentMethod, plan]);
  const { t } = useTranslation();

  return (
    <CardBody className="items-center text-center p-4">
      <Lottie
        className="w-[220px] h-[220px] mx-auto -my-4"
        animationData={paymentFailedLottie}
        loop={true}
      />
      <HeadingLg>{t("paymentFailed")}!</HeadingLg>
      <BodyMd className="text-default-secondary">
        {t("technicalProblemOccurred")}
      </BodyMd>
      <div className="flex items-center gap-3 pt-2">
        <ButtonLink href="/">{t("tryAgain")}</ButtonLink>
        <ContactSupportDialog>
          <Button intent="outline">{t("contactSupport")}</Button>
        </ContactSupportDialog>
      </div>
    </CardBody>
  );
}

ProtectedLayoutWrapper(PaymentProcessPage);

export default PaymentProcessPage;

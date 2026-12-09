import { Card, CardBody } from "@/components/ui/card";
import {
  BodyMd,
  BodySm,
  Heading2Xl,
  HeadingLg,
  HeadingMd,
  HeadingSm,
} from "@/components/ui/typography";
import {
  Dialog,
  DialogBack,
  DialogClose,
  DialogContentBasic,
  DialogContentBordered,
  DialogFooterBordered,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button, ButtonWithLoader } from "@/components/ui/button";
import paymentSuccessLottie from "@/public/lottie-files/payment-success.json";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  ButtonRadioGroup,
  ButtonRadioItem,
} from "@/components/ui/button-radio-group";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Image from "next/image";
import {
  cn,
  generateSignature,
  generateTransactionUUID,
  getDaysBetweenDates,
} from "@/utils";
import { Fragment, useEffect, useState, useRef, useCallback } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  useCreatePayment,
  useProPlan,
  useVerifyCoupon,
  useVerifyFonepayQr,
} from "../queries-mutations";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { useUserStore } from "@/stores/user";
import mixpanel from "@/lib/mixpanel";
import Lottie from "@/lib/lottie";
import { useTranslation } from "next-i18next";
import {
  BikasBankLogo,
  SafeBadge,
  TazapayFull,
  TimerRedIcon,
} from "@/components/icons";
import { useUserCountry } from "@/hooks/use-user-country";
import { useRemoteFeatureEnabled } from "@/hooks/use-remote-feature-flag";
import RegionImage from "@/components/region-image";
import { region } from "@/config/region";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogContentBase,
} from "@/components/ui/alert-dialog";
import QRCode from "react-qr-code";
import { useRouter } from "next/router";
import { useToast } from "@/hooks/use-toast";

function ExtendPlanCard() {
  const { t } = useTranslation();
  const user = useUserStore((state) => state.user);
  const [openSubscriptionDialog, setOpenSubscriptionDialog] = useState(false);

  let isTrialuser =
    Boolean(user.trialUser) || Boolean(user.packageDetail?.platform !== "all");

  if (user.packageDetail?.platform === "all") {
    isTrialuser = false;
  }

  const { data: proPlan, isLoading } = useProPlan();

  const expiryDate = isTrialuser
    ? user?.meta?.trialExpiryDate
    : user?.subscriptionExpiry;

  const remainingDays = getDaysBetweenDates(new Date(), new Date(expiryDate));
  return (
    <>
      <Card className="p-6">
        <CardBody className="gap-4 h-full">
          <div className="flex gap-2.5">
            <OrangeCrownIcon />{" "}
            <HeadingSm>
              {isTrialuser
                ? t("appTrialFill", { app: region.appName })
                : t("planFill", { plan: proPlan?.title })}
            </HeadingSm>
          </div>
          <Heading2Xl
            className={
              remainingDays <= 15
                ? "text-error"
                : remainingDays <= 30
                  ? "text-warning-active"
                  : "text-primary-hover"
            }
          >
            {remainingDays}
          </Heading2Xl>
          <div className="flex justify-between items-start w-full">
            <BodySm className="text-default">{t("daysRemaining")}</BodySm>
            <SubscriptionDialog
              proPlan={proPlan}
              type={isTrialuser ? "purchase" : "extend"}
              openSubscriptionDialog={openSubscriptionDialog}
              setOpenSubscriptionDialog={setOpenSubscriptionDialog}
            >
              <Button disabled={isLoading} size="2">
                {t(isTrialuser ? "upgradePlan" : "extendPlan")}
              </Button>
            </SubscriptionDialog>
          </div>
        </CardBody>
      </Card>
    </>
  );
}

function OrangeCrownIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      fill="none"
      viewBox="0 0 24 24"
    >
      <rect width="24" height="24" fill="#F7A23B" rx="12"></rect>
      <path
        fill="#fff"
        d="M6.666 16.667h10.667H6.666zm0-9.333v7.333h10.667V7.334l-2.667 2.667-2.667-2.667-2.666 2.667-2.667-2.667z"
      ></path>
      <path
        stroke="#fff"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.125"
        d="M6.666 16.667h10.667M6.666 7.334v7.333h10.667V7.334l-2.667 2.667-2.667-2.667-2.666 2.667-2.667-2.667z"
      ></path>
    </svg>
  );
}

function SubscriptionDialog({
  type,
  proPlan,
  children,
  openSubscriptionDialog,
  setOpenSubscriptionDialog,
  fromIncreaseLimit = false,
}) {
  const { t } = useTranslation();
  const [showCustomizeDialog, setShowCustomizeDialog] = useState(false);
  const [congratulationsDialogOpen, setCongratulationsDialogOpen] =
    useState(false);

  const [applyCouponCode, setApplyCouponCode] = useState(false);
  const [duration, setDuration] = useState("");
  const [price, setPrice] = useState("");
  const [paymentMode, setPaymentMode] = useState("");

  const [openQrDialog, setOpenQrDialog] = useState(false);

  const [fonePayData, setFonePayData] = useState(null);

  const currentPlan = proPlan?.plans.find((plan) => duration === plan?.idx);

  let dialogTitle = "";

  switch (type) {
    case "extend":
      dialogTitle = t("extendSubscriptionAppFill", { name: region.appName });
      // dialogTitle = t("extendKarobarSubscription");
      break;
    case "purchase":
      // dialogTitle = t("buyKarobarSubscription");
      dialogTitle = t("buySubscriptionAppFill", { name: region.appName });
      break;
    case "renewal":
      // dialogTitle = t("Renew Karobar Subscription");
      dialogTitle = t("renewSubscriptionAppFill", { name: region.appName });
      break;
  }
  useEffect(() => {
    if (currentPlan) {
      setPrice(currentPlan?.price);
    } else {
      setPrice(proPlan?.price);
    }
  }, [currentPlan, proPlan]);

  useEffect(() => {
    setDuration(proPlan?.plans[0]?.idx);
  }, [proPlan]);

  return (
    <>
      <Dialog
        open={openSubscriptionDialog}
        onOpenChange={(value) => {
          setOpenSubscriptionDialog(value);
          if (!value) {
            const defaultPlan = proPlan?.plans[0];
            setApplyCouponCode(false);
            setDuration(defaultPlan?.idx);
            setPrice(defaultPlan ? defaultPlan.price : proPlan?.price);
          }
        }}
      >
        <DialogTrigger asChild>{children}</DialogTrigger>
        <DialogContentBordered
          title={fromIncreaseLimit ? t("upgradeLimit") : dialogTitle}
          className="max-w-[500px]"
          hidden={
            showCustomizeDialog || congratulationsDialogOpen || openQrDialog
          }
          leadingNode={
            fromIncreaseLimit && (
              <DialogBack onClick={() => setOpenSubscriptionDialog(false)} />
            )
          }
        >
          <SubscriptionDialogContent
            type={type}
            proPlan={proPlan}
            fromIncreaseLimit={fromIncreaseLimit}
            showCustomizeDialog={showCustomizeDialog}
            setShowCustomizeDialog={setShowCustomizeDialog}
            congratulationsDialogOpen={congratulationsDialogOpen}
            setCongratulationsDialogOpen={setCongratulationsDialogOpen}
            applyCouponCode={applyCouponCode}
            setApplyCouponCode={setApplyCouponCode}
            showQrContent={(mode) => {
              setPaymentMode(mode);
              setOpenQrDialog(true);
            }}
            passDurationToParent={(duration) => {
              setDuration(duration);
            }}
            setPriceParent={(price) => {
              setPrice(price);
            }}
            setFonePayData={(data) => {
              setFonePayData(data);
            }}
          />
        </DialogContentBordered>
      </Dialog>
      <QrDialog
        openQrDialog={openQrDialog}
        setOpenQrDialog={setOpenQrDialog}
        applyCouponCode={applyCouponCode}
        setApplyCouponCode={setApplyCouponCode}
        proPlan={proPlan}
        currentPlan={currentPlan}
        price={price}
        paymentMode={paymentMode}
        fonePayData={fonePayData}
        setFonePayData={setFonePayData}
        type={type}
      />
    </>
  );
}

function SubscriptionDialogContent({
  type,
  proPlan,
  showCustomizeDialog,
  setShowCustomizeDialog,
  congratulationsDialogOpen,
  setCongratulationsDialogOpen,
  fromIncreaseLimit = false,
  applyCouponCode,
  setApplyCouponCode,
  showQrContent,
  passDurationToParent,
  setPriceParent,
  setFonePayData,
}) {
  const { t } = useTranslation();
  const [showCouponCode, setShowCouponCode] = useState(false);
  const [price, setPrice] = useState(proPlan?.price);

  const [couponIdx, setCouponIdx] = useState("");

  const userCountry = useUserCountry();

  const isConnectIpsEnabled = useRemoteFeatureEnabled("connect_ips");

  // drop methods switched off in the remote config before anything below
  // counts or picks from them
  const availablePaymentMethods = (
    userCountry?.availablePaymentMethods ?? []
  ).filter((method) => isConnectIpsEnabled || method !== "connect_ips");

  const hasOnlyOnePaymentMethod = availablePaymentMethods.length === 1;

  const hasTazapayOnly =
    availablePaymentMethods.length === 1 &&
    availablePaymentMethods[0] === "tazapay";

  const hasFlutterwaveOnly =
    availablePaymentMethods.length === 1 &&
    availablePaymentMethods[0] === "flutterwave";

  const hasQrOnly =
    availablePaymentMethods.length === 1 &&
    availablePaymentMethods[0] === "qr-payment";

  const paymentTypes = usePaymentTypes();

  const filteredPaymentTypes = paymentTypes.filter((method) =>
    availablePaymentMethods.includes(method.value),
  );

  const form = useForm({
    resolver: zodResolver(
      z.object({
        code: z.string().optional(),
        paymentMode: z.string().min(1, { message: t("paymentModeIsRequired") }),
      }),
    ),

    defaultValues: {
      code: "",
      // preselect the country's first method so "Buy now" never submits one
      // the country doesn't offer
      paymentMode: availablePaymentMethods[0] ?? "esewa",
      duration: proPlan?.plans[0]?.idx,
    },
  });

  const { setValue } = form;

  const couponCode = form.watch("code");

  const paymentMode = form.watch("paymentMode");

  const duration = form.watch("duration");

  const currentPlan = proPlan?.plans.find((plan) => duration === plan?.idx);

  useEffect(() => {
    if (currentPlan) {
      setPrice(currentPlan?.price);
      setValue("code", "");
      setShowCouponCode(false);
      setApplyCouponCode(false);
    }
  }, [currentPlan, setApplyCouponCode, setValue]);

  const verifyCouponMutaion = useVerifyCoupon({
    onSuccess: (data) => {
      setApplyCouponCode(true);
      setCouponIdx(data.coupon);
      setPrice(data?.payable_amount);
      setPriceParent(data?.payable_amount);
      if (data.discount === 0 || data.payable_amount === 0) {
        activateSubscription();
      }
    },
    onError: ({ response }) => {
      form.setError("code", {
        type: "custom",
        message:
          response?.data?.detail?.code[0] || t("couponEnteredIsNotValid"),
      });
    },
  });

  async function handleCouponCode() {
    const payload = {
      package: proPlan.idx,
      code: couponCode,
      ...(currentPlan && {
        package_plan: currentPlan.idx,
      }),
    };
    return verifyCouponMutaion.mutateAsync(payload);
  }

  const createPaymentMutation = useCreatePayment({
    // Gateway redirects use location.assign, not window.open(url, "_self"):
    // ad blockers hook window.open and drop calls that don't come straight
    // from a click (this one runs after the create-payment request), while
    // location can't be overridden by page scripts
    onSuccess: (data) => {
      if (data.payment_method === "khalti") {
        window.location.assign(data.khalti_data?.payment_url);
      } else if (data.payment_method === "esewa") {
        const origin = window.location.origin;
        const totalAmount = price;
        const transactionUUID = generateTransactionUUID();
        const productCode = process.env.NEXT_PUBLIC_ESEWA_PRODUCT_CODE;
        const path = process.env.NEXT_PUBLIC_ESEWA_PAYMENT_PATH;

        const params = {
          amount: totalAmount,
          failure_url: `${origin}/payment-process/esewa?pidx=${data.idx}`,
          product_delivery_charge: "0",
          product_service_charge: "0",
          product_code: productCode,
          signature: generateSignature(
            totalAmount,
            transactionUUID,
            productCode,
          ),
          signed_field_names: "total_amount,transaction_uuid,product_code",
          success_url: `${origin}/payment-process/esewa/?pidx=${
            data.idx
          }&payment-method=esewa&plan=${data.package_title}&coupon=${
            data.coupon ?? ""
          }`,
          tax_amount: "0",
          total_amount: totalAmount,
          transaction_uuid: transactionUUID,
        };

        const form = document.createElement("form");

        form.setAttribute("method", "POST");
        form.setAttribute("action", path);

        for (var key in params) {
          var hiddenField = document.createElement("input");
          hiddenField.setAttribute("type", "hidden");
          hiddenField.setAttribute("name", key);
          hiddenField.setAttribute("value", params[key]);
          form.appendChild(hiddenField);
        }

        document.body.appendChild(form);
        form.submit();
      } else if (data.payment_method === "tazapay") {
        window.location.assign(data.tazapay_data?.url);
      } else if (data.payment_method === "flutterwave") {
        window.location.assign(data.flutterwave_data?.link);
      } else if (data.payment_method === "bkash") {
        window.location.assign(data.bkash_data?.link);
      } else if (data?.payment_method === "connect_ips") {
        const path = process.env.NEXT_PUBLIC_CONNECT_IPS_PAYMENT_PATH;
        const form = document.createElement("form");

        form.setAttribute("method", "POST");
        form.setAttribute("action", path);

        const params = data?.connect_ips_data;

        for (let key in params) {
          var hiddenField = document.createElement("input");
          hiddenField.setAttribute("type", "hidden");
          hiddenField.setAttribute("name", key);
          hiddenField.setAttribute("value", params[key]);
          form.appendChild(hiddenField);
        }
        document.body.appendChild(form);
        form.submit();
      } else if (data?.payment_method === "fonepay_dynamic_qr") {
        setFonePayData(data?.fonepay_data);
      }
    },
  });

  function onSubmit({ discountedPrice, coupon } = {}) {
    const { paymentMode } = form.getValues();
    const finalPrice = discountedPrice ?? price;
    const finalCoupon = coupon ?? couponIdx;

    mixpanel.trackBuySubscriptionCTA({
      plan: proPlan.title,
      paymentMethod: paymentMode,
      isExtend: type === "extend",
      applyCoupon: Boolean(finalCoupon),
    });

    createPaymentMutation.mutate({
      amount: finalPrice,
      payment_method: paymentMode,
      payment_type: type,
      package: proPlan.idx,
      ...(currentPlan && {
        package_plan: currentPlan.idx,
      }),
      coupon: finalCoupon || "",
    });
  }

  function activateSubscription() {
    setCongratulationsDialogOpen(true);

    setTimeout(() => {
      window.location.reload();
    }, 3000);
  }

  return (
    <>
      <div className="flex flex-col gap-4 pt-4">
        {!hasOnlyOnePaymentMethod ? (
          <SubscriptionPlanCardPrimary
            proPlan={proPlan}
            currentPlan={currentPlan}
            price={price}
            applyCouponCode={applyCouponCode}
          />
        ) : (
          <SubscriptionPlanCardBackground
            proPlan={proPlan}
            currentPlan={currentPlan}
            price={price}
            applyCouponCode={applyCouponCode}
          />
        )}

        {proPlan?.plans.length > 0 && (
          <section className="space-y-1">
            <Label>{t("selectDuration")}</Label>
            <ButtonRadioGroup
              value={duration}
              className="gap-3"
              aria-labelledby="paymentMode"
              onValueChange={(duration) => {
                setValue("duration", duration);
                passDurationToParent(duration);
              }}
            >
              {proPlan?.plans.map(({ title, discount_from, price, idx }) => {
                const discountPercent =
                  ((Number(discount_from) - Number(price)) /
                    Number(discount_from)) *
                  100;
                return (
                  <ButtonRadioItem
                    intent="neutralAccent"
                    className={cn(
                      "text-14 font-normal px-4 py-2 relative",
                      duration === idx &&
                        "text-primary border border-primary bg-surface-primary hover:bg-surface-primary",
                    )}
                    key={idx}
                    value={idx}
                    disabled={verifyCouponMutaion?.isPending}
                  >
                    {discount_from && (
                      <Badge
                        intent="secondarySolid"
                        className="text-[10px] !px-1 py-[2px] absolute -top-[10px] right-0 left-0 w-fit mx-auto"
                      >
                        {parseInt(discountPercent)}% {t("percentOff")}
                      </Badge>
                    )}
                    {title}
                  </ButtonRadioItem>
                );
              })}
            </ButtonRadioGroup>
          </section>
        )}

        {!showCouponCode && (
          <Button
            intent="plain"
            className="p-0 mr-auto"
            onClick={() => setShowCouponCode(true)}
          >
            {t("applyCouponCode")}
          </Button>
        )}

        {applyCouponCode && (
          <BodyMd className="text-success-hover">
            {t("couponCodeAppliedSuccessfully")}
          </BodyMd>
        )}

        <Form {...form}>
          <form
            className={cn(
              "space-y-4",
              hasOnlyOnePaymentMethod && "mt-0",
              showCouponCode && !applyCouponCode && "mt-0",
            )}
            onSubmit={async (e) => {
              e.preventDefault();
              let couponData;
              if (
                hasQrOnly ||
                (showCouponCode && !applyCouponCode && couponCode)
              ) {
                try {
                  couponData = await handleCouponCode();
                } catch {
                  return;
                }
                if (
                  couponData?.discount === 0 ||
                  couponData?.payable_amount === 0
                ) {
                  return;
                }
              }
              form.handleSubmit(() =>
                onSubmit({
                  discountedPrice: couponData?.payable_amount,
                  coupon: couponData?.coupon,
                }),
              )();
            }}
          >
            {showCouponCode && !applyCouponCode && (
              <FormField
                name="code"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("applyCouponCode")}</FormLabel>
                    <FormControl>
                      <div className="flex gap-1.5">
                        <Input
                          maxLength="100"
                          autoFocus
                          intent="transparent"
                          placeholder="enterCouponCode"
                          {...field}
                          onChange={(e) => {
                            field.onChange(e);
                            if (form.formState.errors.code) {
                              form.clearErrors("code");
                            }
                          }}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              if (field.value) {
                                handleCouponCode().catch(() => {});
                              }
                            }
                          }}
                        />
                        <ButtonWithLoader
                          className="flex-shrink-0"
                          onClick={() => handleCouponCode().catch(() => {})}
                          disabled={field.value ? false : true}
                          disabledAndLoading={verifyCouponMutaion.isPending}
                        >
                          {t("apply")}
                        </ButtonWithLoader>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}
            {Number(price) > 0 && !hasOnlyOnePaymentMethod && (
              <FormField
                name="paymentMode"
                control={form.control}
                render={({ field }) => (
                  <FormItem className="gap-2">
                    <FormLabel className="text-16 font-semibold">
                      {t("selectPaymentMethod")}
                    </FormLabel>
                    <FormControl>
                      <ButtonRadioGroup
                        value={field.value}
                        aria-labelledby="paymentMode"
                        onValueChange={field.onChange}
                        className="flex-wrap"
                      >
                        {filteredPaymentTypes.map(({ label, value, image }) => (
                          <ButtonRadioItem
                            key={value}
                            value={value}
                            intent="outline"
                            className={cn(
                              "hover:border-primary-solid",
                              field.value === value &&
                                "border-primary-solid bg-surface-primary",
                            )}
                          >
                            {image}
                            {label}
                          </ButtonRadioItem>
                        ))}
                      </ButtonRadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}
            <DialogFooterBordered
              className={
                hasOnlyOnePaymentMethod && "flex-col items-center gap-4 mt-0"
              }
            >
              {!hasOnlyOnePaymentMethod ? (
                <Fragment>
                  <DialogClose asChild>
                    <Button intent="outline">{t("cancel")}</Button>
                  </DialogClose>
                  <ButtonWithLoader
                    autoFocus
                    type={paymentMode === "qr-payment" ? "button" : "submit"}
                    onClick={async () => {
                      if (
                        paymentMode === "qr-payment" ||
                        paymentMode === "fonepay_dynamic_qr"
                      ) {
                        if (showCouponCode && !applyCouponCode && couponCode) {
                          let couponData;
                          try {
                            couponData = await handleCouponCode();
                          } catch {
                            return;
                          }
                          if (
                            couponData?.discount === 0 ||
                            couponData?.payable_amount === 0
                          ) {
                            return;
                          }
                        }
                        showQrContent(paymentMode);
                      }
                    }}
                    intent="primary"
                    disabled={verifyCouponMutaion?.isPending}
                    disabledAndLoading={createPaymentMutation?.isPending}
                  >
                    {t("buyNow")}
                  </ButtonWithLoader>
                </Fragment>
              ) : (
                <>
                  <ButtonWithLoader
                    autoFocus
                    className="w-full"
                    type={hasQrOnly ? "button" : "submit"}
                    intent="primary"
                    onClick={async () => {
                      if (hasQrOnly) {
                        if (showCouponCode && !applyCouponCode && couponCode) {
                          let couponData;
                          try {
                            couponData = await handleCouponCode();
                          } catch {
                            return;
                          }
                          if (
                            couponData?.discount === 0 ||
                            couponData?.payable_amount === 0
                          ) {
                            return;
                          }
                        }
                        showQrContent(paymentMode);
                      }
                    }}
                    disabled={verifyCouponMutaion?.isPending}
                    disabledAndLoading={createPaymentMutation?.isPending}
                  >
                    {t(hasQrOnly ? "payViaQr" : "buyNow")}
                  </ButtonWithLoader>
                  {hasTazapayOnly && (
                    <div className="flex items-center gap-1">
                      <SafeBadge />
                      <BodySm>{t("safeAndSecurePaymentVia")}</BodySm>
                      <TazapayFull />
                    </div>
                  )}
                  {hasFlutterwaveOnly && (
                    <div className="flex items-center gap-1">
                      <SafeBadge />
                      <BodySm>{t("safeAndSecurePaymentVia")}</BodySm>
                      <BodySm className="font-semibold">Flutterwave</BodySm>
                    </div>
                  )}
                  {hasQrOnly && (
                    <div className="flex items-center gap-1">
                      <SafeBadge />
                      <BodySm>{t("safeAndSecurePaymentVia")}</BodySm>
                      <BikasBankLogo />
                    </div>
                  )}
                </>
              )}
            </DialogFooterBordered>
          </form>
        </Form>
      </div>
      <CongratulationsDialog
        congratulationsDialogOpen={congratulationsDialogOpen}
        setCongratulationsDialogOpen={setCongratulationsDialogOpen}
      />
    </>
  );
}

function QrDialog({
  openQrDialog,
  setOpenQrDialog,
  applyCouponCode,
  proPlan,
  price,
  currentPlan,
  paymentMode = "fonepay_dynamic_qr",
  fonePayData,
  setFonePayData,
  type,
}) {
  const qrExpiryTime = 1 * 60 * 5; // 5 minutes in seconds
  const { t } = useTranslation();
  const userCountry = useUserCountry();
  const currencyFormatter = useCurrencyPositionFormatter();
  const [timeLeft, setTimeLeft] = useState(qrExpiryTime);
  const [isLoadingDialogOpen, setIsLoadingDialogOpen] = useState(false);
  const [congratulationsDialogOpen, setCongratulationsDialogOpen] =
    useState(false);
  const [isQrScanned, setIsQrScanned] = useState(false);

  const router = useRouter();
  const { toast } = useToast();

  const updateUserInfo = useUserStore((state) => state.updateUserInfo);

  const verifyFonepayQrMutation = useVerifyFonepayQr({
    onSuccess: (fonePayData) => {
      const data = {
        subscription_expiry: fonePayData?.subscription_expiry,
        package: fonePayData?.package,
        subscription: fonePayData?.subscription,
        package_detail: {
          platform: fonePayData?.platform,
        },
      };
      setCongratulationsDialogOpen(true);

      updateUserInfo(data);
      setTimeout(() => {
        router.push("/");
      }, 3000);
    },
    onError: () => {
      toast({
        title: t("paymentHasNotReceivedYet"),
        intent: "destructiveOutline",
      });
    },
  });

  const qrPaymentInstructions =
    paymentMode === "fonepay_dynamic_qr"
      ? [
          t("openMobileBankingPaymentApp"),
          t("scanTheAboveQR"),
          t("completeThePayment"),
          t("checkThePaymentBelow"),
        ]
      : [
          t("openYourMobileBankingOrPaymentApp"),
          t("scanQrAndCompletePaymentFill", {
            price: currencyFormatter(price),
          }),
          t("takeScreenShotAndSendReceiptToWhatsAppNumberFill", {
            whatsAppNumber: userCountry.whatsAppNumber,
          }),
          t("ourTeamWillVerifyTransactionAndProcessYourOrder"),
        ];

  const timeoutRef = useRef(null);

  // Handle QR expiration
  useEffect(() => {
    if (timeLeft === 0) {
      setIsLoadingDialogOpen(true);
      timeoutRef.current = setTimeout(() => {
        setIsLoadingDialogOpen(false);
        setTimeLeft(qrExpiryTime);
      }, 5000);
    }

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [timeLeft]);

  // Reset timer and QR scanned state when dialog closes
  useEffect(() => {
    if (!openQrDialog) {
      setTimeLeft(qrExpiryTime);
      setIsQrScanned(false);
      setFonePayData(null);
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    }
  }, [openQrDialog, setFonePayData]);

  function handleVerifyFonepayPayment() {
    verifyFonepayQrMutation.mutate({ txnid: fonePayData?.txnid });
  }

  return (
    <>
      <Dialog open={openQrDialog} onOpenChange={setOpenQrDialog}>
        <DialogContentBordered
          title="payViaQr"
          hidden={isLoadingDialogOpen || congratulationsDialogOpen}
          className="max-w-[700px]"
          hideCross={isQrScanned}
          onInteractOutside={(e) => {
            if (isQrScanned) e.preventDefault();
          }}
          onEscapeKeyDown={(e) => {
            if (isQrScanned) e.preventDefault();
          }}
        >
          <div className="flex flex-col gap-4 pt-4">
            <SubscriptionPlanCardBackground
              proPlan={proPlan}
              currentPlan={currentPlan}
              price={price}
              applyCouponCode={applyCouponCode}
            />
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col items-center gap-2">
                <figure className="w-full relative aspect-[59/54] flex flex-col justify-between items-center bg-background p-6 gap-2 shadow-2 rounded-3">
                  {paymentMode === "fonepay_dynamic_qr" ? (
                    <>
                      <Image
                        src="/img/fonepay-qr.png"
                        width={83}
                        height={24}
                        alt="fonepay"
                      />
                      {fonePayData ? (
                        <ScanQRCode
                          fonePayData={fonePayData}
                          onQrScanned={() => setIsQrScanned(true)}
                          onPaymentSuccess={(data) => {
                            verifyFonepayQrMutation.mutate({
                              txnid: data.productNumber,
                            });
                          }}
                        />
                      ) : (
                        <div className="border-2 inline-block border-transparent">
                          <div className="animate-pulse bg-surface-disabled w-[200px] aspect-square"></div>
                        </div>
                      )}
                    </>
                  ) : (
                    <RegionImage
                      fill
                      src="subscription-qr.jpeg"
                      alt="subscription qr"
                      className="object-contain"
                    />
                  )}
                </figure>
                {paymentMode === "fonepay_dynamic_qr" && (
                  <div className="flex items-center gap-1">
                    {isQrScanned ? (
                      <>
                        <BodyMd className="text-success">
                          {t("QRScannedProcessingPayment")}
                        </BodyMd>
                      </>
                    ) : (
                      <>
                        <TimerRedIcon />
                        <BodyMd className="text-error">
                          {t("QRWillExpireIn")}
                        </BodyMd>
                        <CountdownTimer
                          timeLeft={timeLeft}
                          setTimeLeft={setTimeLeft}
                        />
                      </>
                    )}
                  </div>
                )}
              </div>

              <div className="space-y-4 py-4">
                <HeadingSm>{t("instructionForQrPayment")}</HeadingSm>
                <ul className="space-y-4">
                  {qrPaymentInstructions?.map((item, index) => (
                    <li key={index} className="flex gap-2">
                      <BodySm className="flex-shrink-0 text-default font-medium">
                        {t("stepFill", { step: index + 1 })}
                      </BodySm>
                      <div
                        className="text-14 font-normal text-default-secondary"
                        dangerouslySetInnerHTML={{
                          __html: item,
                        }}
                      />
                    </li>
                  ))}
                </ul>
                {paymentMode === "fonepay_dynamic_qr" && (
                  <ButtonWithLoader
                    disabledAndLoading={verifyFonepayQrMutation.isPending}
                    onClick={() => {
                      handleVerifyFonepayPayment();
                    }}
                    className="w-full !mt-8"
                  >
                    {t("checkPayment")}
                  </ButtonWithLoader>
                )}
              </div>
            </div>
          </div>
        </DialogContentBordered>
      </Dialog>
      <LoadingDialog
        isLoadingDialogOpen={isLoadingDialogOpen}
        setIsLoadingDialogOpen={setIsLoadingDialogOpen}
        type={type}
        proPlan={proPlan}
        price={price}
        currentPlan={currentPlan}
        setFonePayData={setFonePayData}
      />
      <CongratulationsDialog
        congratulationsDialogOpen={congratulationsDialogOpen}
        setCongratulationsDialogOpen={setCongratulationsDialogOpen}
      />
    </>
  );
}

const ScanQRCode = ({ fonePayData, onPaymentSuccess, onQrScanned }) => {
  const onPaymentSuccessRef = useRef(onPaymentSuccess);
  const onQrScannedRef = useRef(onQrScanned);
  const qrVerifiedRef = useRef(false);

  const { t } = useTranslation();

  const { toast } = useToast();

  // Keep the refs updated with latest callbacks
  useEffect(() => {
    onPaymentSuccessRef.current = onPaymentSuccess;
    onQrScannedRef.current = onQrScanned;
  }, [onPaymentSuccess, onQrScanned]);

  useEffect(() => {
    if (!fonePayData?.socket_url) return;

    // Reset qrVerified state when socket changes
    qrVerifiedRef.current = false;

    const ws = new WebSocket(fonePayData.socket_url);

    ws.addEventListener("open", () => {
      console.log("FonePay WebSocket connection opened");
    });

    ws.addEventListener("message", (event) => {
      try {
        const data = JSON.parse(event.data);

        // Parse the transactionStatus which is a JSON string
        if (data.transactionStatus) {
          const transactionStatus = JSON.parse(data.transactionStatus);

          // Message 1: QR scanned - { success: true, qrVerified: true, message: "VERIFIED" }
          if (transactionStatus.success && transactionStatus.qrVerified) {
            if (!qrVerifiedRef.current) {
              qrVerifiedRef.current = true;
              onQrScannedRef.current?.();
            }
          }

          // Message 2: Payment complete - { success: true, paymentSuccess: true, traceId, ... }
          if (transactionStatus.success && transactionStatus.paymentSuccess) {
            onPaymentSuccessRef.current?.(transactionStatus);
          }

          // Handle explicit payment failure
          if (transactionStatus.success === false) {
            toast({
              intent: "destructiveOutline",
              title: t("paymentFailed"),
            });
          }
        }
      } catch (error) {
        console.error("Error parsing WebSocket message:", error);
      }
    });

    ws.addEventListener("error", (event) => {
      console.error("FonePay WebSocket error:", event);
    });

    ws.addEventListener("close", () => {
      console.log("FonePay WebSocket connection closed");
    });

    return () => {
      ws.close();
    };
  }, [fonePayData?.socket_url, toast]);

  return (
    <div className="inline-block border-2 border-white">
      <QRCode
        style={{
          width: "200px",
          height: "200px",
        }}
        value={fonePayData.qr_code}
      />
    </div>
  );
};

function CongratulationsDialog({
  congratulationsDialogOpen,
  setCongratulationsDialogOpen,
}) {
  const { t } = useTranslation();
  return (
    <AlertDialog
      open={congratulationsDialogOpen}
      onOpenChange={setCongratulationsDialogOpen}
    >
      <AlertDialogContentBase className="max-w-[500px]">
        <CardBody className="items-center text-center p-4">
          <Lottie
            className="w-[220px] h-[220px] mx-auto -my-4"
            animationData={paymentSuccessLottie}
            loop={false}
          />
          <HeadingLg>{t("congratulations")}! 🎉</HeadingLg>
          <BodyMd className="text-default-secondary">
            {t("subscribedToPremiumPlanDesc")}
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
            <BodyMd className="font-medium">
              {t("redirectingToDashboard")}
            </BodyMd>
          </div>
        </CardBody>
      </AlertDialogContentBase>
    </AlertDialog>
  );
}

function CustomizeSubscriptionPlanDialog({
  children,
  proPlan,
  showCustomizeDialog,
  setShowCustomizeDialog,
  setDuration,
  duration,
}) {
  const { t } = useTranslation();
  return (
    <Dialog open={showCustomizeDialog} onOpenChange={setShowCustomizeDialog}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContentBordered
        title={t("customizeAppPlanFill", { app: region.appName })}
        className="max-w-[500px]"
        leadingNode={
          <DialogBack
            onClick={() => {
              setShowCustomizeDialog(false);
            }}
          />
        }
      >
        <CustomizeSubscriptionPlanDialogContent
          onPlanSave={(duration) => {
            setShowCustomizeDialog(false);
            setDuration(duration);
          }}
          proPlan={proPlan}
          durationTypes={proPlan?.plans}
          durationValue={duration}
        />
      </DialogContentBordered>
    </Dialog>
  );
}

function CustomizeSubscriptionPlanDialogContent({
  onPlanSave,
  proPlan,
  durationTypes,
  durationValue,
}) {
  const { t } = useTranslation();
  const [duration, setDuration] = useState(durationValue);
  const currencyFormatter = useCurrencyPositionFormatter();
  const currentPlan = proPlan?.plans.find((plan) => duration === plan?.idx);
  return (
    <div className="flex flex-col gap-4 pt-4">
      <div className="flex justify-between items-center p-4 bg-gradient-to-b from-[#26A579] to-[#129165] rounded-5">
        <div className="flex gap-3">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="44"
            height="44"
            fill="none"
            viewBox="0 0 44 44"
          >
            <path
              fill="#fff"
              d="M41.9 7.06l-2.244 22.455H4.345L2.102 7.86c-.052-.73.86-1.1 1.332-.542L13.97 18.764 21.352 6.63a.756.756 0 011.293 0l7.382 12.134 10.54-12.246c.473-.558 1.384-.189 1.332.542z"
            ></path>
            <path
              fill="#fff"
              d="M41.47 7.06c-.074.747-.151 1.49-.224 2.238-.18 1.792-.357 3.584-.537 5.371-.215 2.157-.43 4.319-.65 6.476-.184 1.865-.373 3.734-.558 5.599-.06.619-.124 1.237-.185 1.852-.03.292-.081.588-.086.88 0 .013-.004.026-.004.04l.43-.43H5.788c-.46 0-.924-.026-1.38 0h-.06l.43.43c-.06-.564-.116-1.13-.176-1.694-.146-1.4-.292-2.801-.434-4.202-.185-1.8-.374-3.6-.559-5.401-.184-1.766-.365-3.528-.55-5.294l-.4-3.872-.102-.996a2.536 2.536 0 01-.022-.19c-.017-.262.142-.403.365-.39a.299.299 0 01.164.068c.03.022.051.052.077.082a.659.659 0 01.052.056c.086.09.167.18.253.275.34.37.679.735 1.014 1.104 1.113 1.208 2.226 2.42 3.339 3.627 1.212 1.315 2.419 2.63 3.63 3.944.714.774 1.427 1.551 2.14 2.325l.104.116c.193.206.537.142.674-.086.864-1.418 1.728-2.836 2.591-4.258 1.337-2.2 2.677-4.396 4.014-6.596.257-.421.49-.877.777-1.28.194-.271.451-.168.615.103l.404.661c1.267 2.084 2.535 4.168 3.802 6.248 1.023 1.676 2.041 3.356 3.064 5.032.017.025.034.055.052.081.133.224.49.301.674.086.387-.451.774-.898 1.16-1.349.916-1.061 1.827-2.123 2.742-3.184l3.21-3.73 2.573-2.99c.232-.271.465-.542.7-.812.048-.056.095-.112.147-.168l.077-.086a.272.272 0 01.172-.073.345.345 0 01.19.039c.12.068.167.18.158.348-.021.554.838.554.86 0 .038-1.1-1.345-1.65-2.076-.834-.15.168-.292.34-.434.507-.778.903-1.551 1.805-2.329 2.707l-3.261 3.79c-.997 1.156-1.99 2.312-2.986 3.468-.336.39-.675.782-1.01 1.173-.16.184-.344.365-.486.563l-.021.025c.223.03.451.056.674.086l-.786-1.293-1.87-3.068c-.738-1.212-1.473-2.423-2.212-3.635-.606-.997-1.212-1.994-1.822-2.99-.176-.293-.357-.585-.533-.877-.128-.215-.245-.43-.447-.585-.597-.468-1.4-.24-1.778.374-.12.193-.237.391-.357.589-.541.885-1.079 1.774-1.62 2.66-.726 1.198-1.457 2.393-2.183 3.592l-2.02 3.321-1.117 1.84-.051.085c.223-.03.451-.056.675-.086-.525-.567-1.049-1.138-1.573-1.706-1.165-1.263-2.329-2.53-3.493-3.794l-3.58-3.888-1.869-2.029c-.245-.266-.584-.442-.954-.416-.64.043-1.173.58-1.134 1.237.008.16.034.322.051.481l.336 3.219c.167 1.675.343 3.364.515 5.053.194 1.856.383 3.712.576 5.564l.49 4.723.258 2.488.012.111c.026.232.177.43.43.43h33.868c.46 0 .92.008 1.38 0h.06c.249 0 .408-.198.43-.43.072-.747.15-1.49.223-2.239.18-1.791.356-3.583.537-5.37.215-2.158.43-4.319.649-6.476.184-1.865.373-3.734.558-5.599.06-.619.125-1.237.185-1.852.03-.292.077-.588.086-.88 0-.013.004-.026.004-.04.022-.231-.215-.429-.43-.429-.244 0-.4.198-.425.43zM4.343 32.433h35.312V36.6c0 .636-.516 1.151-1.152 1.151H5.496a1.152 1.152 0 01-1.152-1.151v-4.168z"
            ></path>
            <path
              fill="#fff"
              d="M4.344 32.863h33.868c.46 0 .924.026 1.38 0h.06l-.43-.43c0 1.388.03 2.78 0 4.168a.73.73 0 01-.73.722H7.146c-.546 0-1.096.013-1.641 0a.727.727 0 01-.727-.722c-.004-.228 0-.455 0-.683v-3.485c0-.554-.859-.554-.859 0v3.58c0 .253-.017.51.013.764.103.868.838 1.405 1.676 1.405H37c.502 0 1.01.013 1.512 0a1.604 1.604 0 001.577-1.49c.017-.241.004-.486.004-.723v-3.532a.437.437 0 00-.43-.43H5.798c-.46 0-.92-.008-1.38 0h-.06c-.567-.004-.567.856-.013.856z"
            ></path>
          </svg>
          <div>
            <HeadingSm className="text-primary-on-bg-fill">
              {t("appProFill", { app: region.appName })}
            </HeadingSm>
            <BodySm className="text-primary-on-bg-fill">
              {t("mobilePlusWeb")}
            </BodySm>
          </div>
        </div>
        <HeadingLg className="text-primary-on-bg-fill">
          {currencyFormatter(currentPlan?.price)}
        </HeadingLg>
      </div>
      <section className="space-y-1">
        <Label>{t("selectDuration")}</Label>
        <ButtonRadioGroup
          value={duration}
          className="gap-3"
          aria-labelledby="paymentMode"
          onValueChange={setDuration}
        >
          {durationTypes.map(({ title, idx }) => (
            <ButtonRadioItem
              intent="neutralAccent"
              className={cn(
                "text-14 font-normal px-3 py-2",
                duration === idx &&
                  "text-primary border border-primary bg-surface-primary hover:bg-surface-primary",
              )}
              key={idx}
              value={idx}
            >
              {title}
            </ButtonRadioItem>
          ))}
        </ButtonRadioGroup>
      </section>
      <DialogFooterBordered>
        <DialogClose asChild>
          <Button intent="outline">{t("cancel")}</Button>
        </DialogClose>
        <Button intent="primary" onClick={() => onPlanSave(duration)}>
          {t("continue")}
        </Button>
      </DialogFooterBordered>
    </div>
  );
}

function SubscriptionPlanCardPrimary({
  proPlan,
  currentPlan,
  price,
  applyCouponCode,
}) {
  const currencyFormatter = useCurrencyPositionFormatter();
  const { t } = useTranslation();
  const usedPlan = currentPlan ? currentPlan : proPlan;
  return (
    <div className="flex justify-between items-center p-4 bg-gradient-to-b from-[#26A579] to-[#129165] rounded-5">
      <div className="flex gap-3">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="44"
          height="44"
          fill="none"
          viewBox="0 0 44 44"
        >
          <path
            fill="#fff"
            d="M41.9 7.06l-2.244 22.455H4.345L2.102 7.86c-.052-.73.86-1.1 1.332-.542L13.97 18.764 21.352 6.63a.756.756 0 011.293 0l7.382 12.134 10.54-12.246c.473-.558 1.384-.189 1.332.542z"
          ></path>
          <path
            fill="#fff"
            d="M41.47 7.06c-.074.747-.151 1.49-.224 2.238-.18 1.792-.357 3.584-.537 5.371-.215 2.157-.43 4.319-.65 6.476-.184 1.865-.373 3.734-.558 5.599-.06.619-.124 1.237-.185 1.852-.03.292-.081.588-.086.88 0 .013-.004.026-.004.04l.43-.43H5.788c-.46 0-.924-.026-1.38 0h-.06l.43.43c-.06-.564-.116-1.13-.176-1.694-.146-1.4-.292-2.801-.434-4.202-.185-1.8-.374-3.6-.559-5.401-.184-1.766-.365-3.528-.55-5.294l-.4-3.872-.102-.996a2.536 2.536 0 01-.022-.19c-.017-.262.142-.403.365-.39a.299.299 0 01.164.068c.03.022.051.052.077.082a.659.659 0 01.052.056c.086.09.167.18.253.275.34.37.679.735 1.014 1.104 1.113 1.208 2.226 2.42 3.339 3.627 1.212 1.315 2.419 2.63 3.63 3.944.714.774 1.427 1.551 2.14 2.325l.104.116c.193.206.537.142.674-.086.864-1.418 1.728-2.836 2.591-4.258 1.337-2.2 2.677-4.396 4.014-6.596.257-.421.49-.877.777-1.28.194-.271.451-.168.615.103l.404.661c1.267 2.084 2.535 4.168 3.802 6.248 1.023 1.676 2.041 3.356 3.064 5.032.017.025.034.055.052.081.133.224.49.301.674.086.387-.451.774-.898 1.16-1.349.916-1.061 1.827-2.123 2.742-3.184l3.21-3.73 2.573-2.99c.232-.271.465-.542.7-.812.048-.056.095-.112.147-.168l.077-.086a.272.272 0 01.172-.073.345.345 0 01.19.039c.12.068.167.18.158.348-.021.554.838.554.86 0 .038-1.1-1.345-1.65-2.076-.834-.15.168-.292.34-.434.507-.778.903-1.551 1.805-2.329 2.707l-3.261 3.79c-.997 1.156-1.99 2.312-2.986 3.468-.336.39-.675.782-1.01 1.173-.16.184-.344.365-.486.563l-.021.025c.223.03.451.056.674.086l-.786-1.293-1.87-3.068c-.738-1.212-1.473-2.423-2.212-3.635-.606-.997-1.212-1.994-1.822-2.99-.176-.293-.357-.585-.533-.877-.128-.215-.245-.43-.447-.585-.597-.468-1.4-.24-1.778.374-.12.193-.237.391-.357.589-.541.885-1.079 1.774-1.62 2.66-.726 1.198-1.457 2.393-2.183 3.592l-2.02 3.321-1.117 1.84-.051.085c.223-.03.451-.056.675-.086-.525-.567-1.049-1.138-1.573-1.706-1.165-1.263-2.329-2.53-3.493-3.794l-3.58-3.888-1.869-2.029c-.245-.266-.584-.442-.954-.416-.64.043-1.173.58-1.134 1.237.008.16.034.322.051.481l.336 3.219c.167 1.675.343 3.364.515 5.053.194 1.856.383 3.712.576 5.564l.49 4.723.258 2.488.012.111c.026.232.177.43.43.43h33.868c.46 0 .92.008 1.38 0h.06c.249 0 .408-.198.43-.43.072-.747.15-1.49.223-2.239.18-1.791.356-3.583.537-5.37.215-2.158.43-4.319.649-6.476.184-1.865.373-3.734.558-5.599.06-.619.125-1.237.185-1.852.03-.292.077-.588.086-.88 0-.013.004-.026.004-.04.022-.231-.215-.429-.43-.429-.244 0-.4.198-.425.43zM4.343 32.433h35.312V36.6c0 .636-.516 1.151-1.152 1.151H5.496a1.152 1.152 0 01-1.152-1.151v-4.168z"
          ></path>
          <path
            fill="#fff"
            d="M4.344 32.863h33.868c.46 0 .924.026 1.38 0h.06l-.43-.43c0 1.388.03 2.78 0 4.168a.73.73 0 01-.73.722H7.146c-.546 0-1.096.013-1.641 0a.727.727 0 01-.727-.722c-.004-.228 0-.455 0-.683v-3.485c0-.554-.859-.554-.859 0v3.58c0 .253-.017.51.013.764.103.868.838 1.405 1.676 1.405H37c.502 0 1.01.013 1.512 0a1.604 1.604 0 001.577-1.49c.017-.241.004-.486.004-.723v-3.532a.437.437 0 00-.43-.43H5.798c-.46 0-.92-.008-1.38 0h-.06c-.567-.004-.567.856-.013.856z"
          ></path>
        </svg>
        <div>
          <HeadingSm className="text-primary-on-bg-fill">
            {currentPlan
              ? `${proPlan?.title} - ${currentPlan?.title}`
              : t("oneYearPlanFill", { plan: proPlan?.title })}
          </HeadingSm>
          <BodySm className="text-primary-on-bg-fill">
            {t("mobilePlusWeb")}
          </BodySm>
        </div>
      </div>
      <div className="text-right">
        <HeadingLg className="text-primary-on-bg-fill">
          {currencyFormatter(price)}
        </HeadingLg>
        {(applyCouponCode || Number(usedPlan?.discount_from) > 0) && (
          <HeadingSm className="text-primary-on-bg-fill opacity-70 line-through font-medium">
            {currencyFormatter(
              applyCouponCode ? usedPlan?.price : usedPlan?.discount_from,
            )}
          </HeadingSm>
        )}
      </div>
    </div>
  );
}

function SubscriptionPlanCardBackground({
  proPlan,
  currentPlan,
  price,
  applyCouponCode,
}) {
  const { t } = useTranslation();
  const currencyFormatter = useCurrencyPositionFormatter();
  const usedPlan = currentPlan ? currentPlan : proPlan;
  return (
    <div className="flex justify-between items-center p-4 bg-background border border-soft rounded-5">
      <div className="flex gap-3">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="44"
          height="44"
          fill="none"
          viewBox="0 0 44 44"
        >
          <rect
            width="44"
            height="44"
            fill="#FFCA95"
            fillOpacity="0.224"
            rx="8"
          ></rect>
          <g fill="#F19438" clipPath="url(#clip0_1427_14266)">
            <path d="M32.854 13.85 31.63 26.1H12.37l-1.224-11.813a.412.412 0 0 1 .727-.296l5.746 6.244 4.027-6.618a.413.413 0 0 1 .706 0l4.026 6.618 5.75-6.68a.412.412 0 0 1 .726.296"></path>
            <path d="m32.62 13.85-.122 1.222q-.147 1.466-.293 2.93-.175 1.765-.354 3.532l-.305 3.053q-.05.507-.1 1.01c-.017.16-.045.322-.048.481l-.002.021.235-.234H13.157c-.25 0-.504-.014-.752 0h-.033l.234.234q-.048-.462-.096-.923-.12-1.146-.237-2.292-.151-1.474-.304-2.947l-.3-2.887-.218-2.112-.068-.647c-.01-.143.077-.22.199-.213a.16.16 0 0 1 .09.038q.021.018.041.044l.028.03.139.15q.278.301.553.603l1.82 1.978q.991 1.075 1.981 2.152c.39.421.778.846 1.167 1.267l.057.064c.105.112.293.077.368-.047l1.413-2.323q1.094-1.798 2.19-3.597c.14-.23.266-.478.423-.699.106-.147.246-.091.335.056l.22.361 2.075 3.408q.836 1.372 1.671 2.745l.028.044c.073.122.267.164.368.047l.633-.736q.748-.869 1.495-1.736l1.751-2.035 1.404-1.631q.19-.221.382-.443.038-.046.08-.091l.042-.047a.15.15 0 0 1 .094-.04.2.2 0 0 1 .103.02c.065.038.091.1.087.19-.012.303.457.303.468 0 .021-.6-.733-.9-1.132-.454q-.122.138-.236.277-.637.738-1.27 1.476l-1.78 2.067q-.814.945-1.629 1.892c-.182.213-.368.426-.55.64-.087.1-.188.199-.265.307q-.006.006-.012.014.184.023.368.047l-.429-.706-1.02-1.673-1.206-1.983q-.495-.816-.994-1.631-.146-.24-.29-.479c-.071-.117-.134-.234-.245-.318-.325-.256-.764-.132-.97.204q-.098.159-.194.32-.443.727-.884 1.452-.596.979-1.19 1.959l-1.102 1.812-.61 1.003-.028.047q.184-.023.368-.047l-.858-.93-1.905-2.07-1.952-2.121-1.02-1.107a.65.65 0 0 0-.52-.227c-.35.023-.64.316-.619.675.005.087.019.176.028.263l.183 1.755c.091.914.188 1.835.281 2.756q.158 1.52.314 3.035l.268 2.576.14 1.357.007.061c.014.127.096.235.235.235h18.473c.25 0 .502.004.752 0h.033c.136 0 .223-.108.235-.235q.061-.61.121-1.221.147-1.466.293-2.93.175-1.765.354-3.532l.305-3.054q.05-.507.1-1.01c.017-.16.043-.32.048-.48l.002-.021c.012-.127-.117-.235-.234-.235-.134 0-.218.108-.232.235M12.37 27.69h19.26v2.274a.63.63 0 0 1-.628.628H12.998a.63.63 0 0 1-.628-.628z"></path>
            <path d="M12.37 27.925h18.473c.25 0 .504.014.752 0h.033l-.234-.235c0 .757.016 1.517 0 2.274a.4.4 0 0 1-.399.393H13.898c-.298 0-.598.007-.896 0a.397.397 0 0 1-.396-.393q-.001-.187 0-.373v-1.9c0-.303-.468-.303-.468 0v1.951c0 .139-.01.28.007.418.056.473.457.766.914.766h17.123c.274 0 .55.007.825 0a.875.875 0 0 0 .86-.813c.01-.131.003-.265.003-.394v-1.927a.24.24 0 0 0-.235-.234H13.162c-.251 0-.502-.005-.753 0h-.032c-.31-.002-.31.466-.007.466"></path>
          </g>
          <defs>
            <clipPath id="clip0_1427_14266">
              <path fill="#fff" d="M10 10h24v24H10z"></path>
            </clipPath>
          </defs>
        </svg>
        <div>
          <HeadingSm className="text-default">
            {/* {t("planFill", { plan: proPlan?.title })}-{" "}
            {t("yearFill", { year: "1" })} */}
            {currentPlan
              ? `${proPlan?.title} - ${currentPlan?.title}`
              : t("oneYearPlanFill", { plan: proPlan?.title })}
          </HeadingSm>
          <BodySm className="text-default">{t("mobilePlusWeb")}</BodySm>
        </div>
      </div>
      <div className="text-right">
        <HeadingLg className="text-default">
          {currencyFormatter(price)}
        </HeadingLg>
        {(applyCouponCode || Number(usedPlan?.discount_from) > 0) && (
          <HeadingSm className="text-default opacity-70 line-through font-medium">
            {currencyFormatter(
              applyCouponCode ? usedPlan?.price : usedPlan?.discount_from,
            )}
          </HeadingSm>
        )}
      </div>
    </div>
  );
}

const schema = z.object({
  code: z.string().optional(),
  paymentMode: z.string().min(1, { message: "Payment mode is required" }),
});

function usePaymentTypes() {
  const { t } = useTranslation();
  return [
    {
      label: "eSewa",
      value: "esewa",
      image: <Image src="/img/esewa.png" width="24" height="24" alt="esewa" />,
    },
    {
      label: "Fonepay QR",
      value: "fonepay_dynamic_qr",
      image: (
        <Image src="/img/fonepay.png" width="24" height="24" alt="fonepay" />
      ),
    },
    {
      label: "Khalti",
      value: "khalti",
      image: (
        <Image src="/img/khalti.png" width="24" height="24" alt="khalti" />
      ),
    },
    {
      label: "Connect IPS",
      value: "connect_ips",
      image: (
        <Image
          src="/img/connect-ips.png"
          width="24"
          height="24"
          alt="connect_ips"
        />
      ),
    },
    {
      label: "Tazapay",
      value: "tazapay",
      image: (
        <Image src="/img/tazapay.png" width="24" height="24" alt="tazapay" />
      ),
    },
    {
      label: "Flutterwave",
      value: "flutterwave",
    },
    {
      label: "bKash",
      value: "bkash",
      image: (
        <Image src="/img/bikas-logo.png" width="54" height="24" alt="bkash" />
      ),
    },
    {
      label: t("qrPayment"),
      value: "qr-payment",
      image: (
        <Image src="/img/qr-icon.png" width="24" height="24" alt="qr-payment" />
      ),
    },
  ];
}

function CountdownTimer({ timeLeft, setTimeLeft }) {
  useEffect(() => {
    if (timeLeft <= 0) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  return (
    <HeadingSm className="text-error-hover">{formatTime(timeLeft)}</HeadingSm>
  );
}

const LoadingDialog = ({
  isLoadingDialogOpen,
  setIsLoadingDialogOpen,
  type,
  proPlan,
  price,
  currentPlan,
  setFonePayData,
}) => {
  return (
    <AlertDialog
      open={isLoadingDialogOpen}
      onOpenChange={setIsLoadingDialogOpen}
    >
      <AlertDialogContentBase className="max-w-[577px]">
        <LoadingDialogContent
          type={type}
          proPlan={proPlan}
          price={price}
          currentPlan={currentPlan}
          setFonePayData={setFonePayData}
        />
      </AlertDialogContentBase>
    </AlertDialog>
  );
};

const LoadingDialogContent = ({
  type,
  proPlan,
  price,
  currentPlan,
  setFonePayData,
}) => {
  const { t } = useTranslation();
  const createPaymentMutation = useCreatePayment({
    onSuccess: (data) => {
      if (data?.payment_method === "fonepay_dynamic_qr") {
        setFonePayData(data?.fonepay_data);
      }
    },
  });

  useEffect(() => {
    mixpanel.trackBuySubscriptionCTA({
      plan: proPlan.title,
      paymentMethod: "fonepay_dynamic_qr",
      isExtend: type === "extend",
    });
    createPaymentMutation.mutate({
      amount: price,
      payment_method: "fonepay_dynamic_qr",
      payment_type: type,
      package: proPlan.idx,
      ...(currentPlan && {
        package_plan: currentPlan.idx,
      }),
    });
  }, []);

  return (
    <div className="flex gap-6 items-center">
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
        <HeadingMd>{t("QRExpired")}</HeadingMd>
        <BodyMd>{t("generatingNewQR")}</BodyMd>
      </div>
    </div>
  );
};
export { ExtendPlanCard, SubscriptionDialog };

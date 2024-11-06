import { Card, CardBody } from "@/components/ui/card";
import {
  BodyMd,
  BodySm,
  Heading2Xl,
  HeadingLg,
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
import { Fragment, useState } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  useCreatePayment,
  useProPlan,
  useVerifyCoupon,
} from "../queries-mutations";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { useUserStore } from "@/stores/user";
import Lottie from "lottie-react";
import { useRouter } from "next/router";
import { useShallow } from "zustand/react/shallow";

function ExtendPlanCard() {
  const user = useUserStore((state) => state.user);

  let isTrialuser =
    Boolean(user.trialUser) || Boolean(user.packageDetail?.platform !== "all");

  if (user.packageDetail?.platform === "all") {
    isTrialuser = false;
  }

  console.log({ isTrialuser });

  const { data: proPlan } = useProPlan();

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
              {isTrialuser ? "Karobar Trial" : `${proPlan?.title} Plan`}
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
            <BodySm className="text-default">Days Remaining</BodySm>

            <SubscriptionDialog
              proPlan={proPlan}
              type={isTrialuser ? "purchase" : "extend"}
            >
              <Button size="2">
                {isTrialuser ? "Upgrade Plan" : "Extend Plan"}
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
  children,
  openSubscriptionDialog,
  setOpenSubscriptionDialog,
  fromIncreaseLimit = false,
  type,
  proPlan,
}) {
  const [showCustomizeDialog, setShowCustomizeDialog] = useState(false);
  const [congratulationsDialogOpen, setCongratulationsDialogOpen] =
    useState(false);
  let dialogTitle = "";
  switch (type) {
    case "extend":
      dialogTitle = "Extend Karobar Subscription";
      break;
    case "purchase":
      dialogTitle = "Buy Karobar Subscription";
      break;
    case "renewal":
      dialogTitle = "Renew Karobar Subscription";
      break;
  }

  return (
    <Dialog
      open={openSubscriptionDialog}
      onOpenChange={setOpenSubscriptionDialog}
    >
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContentBordered
        title={fromIncreaseLimit ? "Upgrade Limit" : dialogTitle}
        className="max-w-[500px]"
        hidden={showCustomizeDialog || congratulationsDialogOpen}
        leadingNode={
          fromIncreaseLimit && (
            <DialogBack
              onClick={() => {
                setOpenSubscriptionDialog(false);
              }}
            />
          )
        }
      >
        <SubscriptionDialogContent
          showCustomizeDialog={showCustomizeDialog}
          setShowCustomizeDialog={setShowCustomizeDialog}
          congratulationsDialogOpen={congratulationsDialogOpen}
          setCongratulationsDialogOpen={setCongratulationsDialogOpen}
          fromIncreaseLimit={fromIncreaseLimit}
          proPlan={proPlan}
          type={type}
        />
      </DialogContentBordered>
    </Dialog>
  );
}

function SubscriptionDialogContent({
  showCustomizeDialog,
  setShowCustomizeDialog,
  congratulationsDialogOpen,
  setCongratulationsDialogOpen,
  fromIncreaseLimit = false,
  proPlan,
  type,
}) {
  const [showCouponCode, setShowCouponCode] = useState(false);
  const [applyCouponCode, setApplyCouponCode] = useState(false);
  const [couponIdx, setCouponIdx] = useState("");
  const [price, setPrice] = useState(proPlan?.price);
  const [updatedExpiryDate, setUpdatedExpiryDate] = useState("");

  const router = useRouter();

  const { user, updateUserInfo } = useUserStore(
    useShallow((state) => ({
      user: state.user,
      updateUserInfo: state.updateUserInfo,
    }))
  );

  const currencyFormatter = useCurrencyPositionFormatter();

  const verifyCouponMutaion = useVerifyCoupon({
    onSuccess: (data) => {
      setApplyCouponCode(true);
      setCouponIdx(data.coupon);
      setPrice(data?.payable_amount);
      if (Number(data?.payable_amount) === 0) {
        setUpdatedExpiryDate(data?.subscription_expiry);
      }
    },
    onError: ({ response }) => {
      form.setError("code", {
        type: "custom",
        message:
          response?.data?.detail?.code[0] ||
          "The Coupon you entered is not valid.",
      });
    },
  });

  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      code: "",
      paymentMode: "esewa",
      duration: "1-y",
    },
  });

  const { setValue } = form;

  const couponCode = form.watch("code");
  const duration = form.watch("duration");

  const { label: durationLabel } = durationTypes.find(
    (type) => type.value === duration
  );

  function handleCouponCode() {
    const payload = { package: proPlan.idx, code: couponCode };
    verifyCouponMutaion.mutate(payload);
  }

  const usePaymentMutation = useCreatePayment({
    onSuccess: (data) => {
      if (data.payment_method === "khalti") {
        window.open(data.khalti_data?.payment_url, "_self");
      }
      if (data.payment_method === "esewa") {
        const totalAmount = price;
        const transactionUUID = generateTransactionUUID();
        const productCode = "EPAYTEST";
        const path = "https://rc-epay.esewa.com.np/api/epay/main/v2/form";
        const params = {
          amount: totalAmount,
          failure_url:
            "https://karobar-updated-revamp.vercel.app/payment-process/",
          product_delivery_charge: "0",
          product_service_charge: "0",
          product_code: "EPAYTEST",
          signature: generateSignature(
            totalAmount,
            transactionUUID,
            productCode
          ),
          signed_field_names: "total_amount,transaction_uuid,product_code",
          success_url: `https://karobar-updated-revamp.vercel.app/payment-process/${data.idx}/`,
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
      }
    },
    onError: (error) => {},
  });

  function onSubmit() {
    const { code, paymentMode, duration } = form.watch();
    const payload = {
      amount: price,
      payment_method: paymentMode,
      payment_type: type,
      package: proPlan.idx,
      coupon: couponIdx || "",
      // date: "",
    };
    usePaymentMutation.mutate(payload);
  }
  function activateSubscription() {
    setCongratulationsDialogOpen(true);
    // const userData = {
    //   ...user,
    //   subscription_expiry: updatedExpiryDate,
    // };
    // updateUserInfo(userData);

    setTimeout(() => {
      window.location.reload();
    }, 3000);
  }
  return (
    <>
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
                {proPlan?.title} Plan - 1 Year
              </HeadingSm>
              <BodySm className="text-primary-on-bg-fill">Mobile + Web</BodySm>
            </div>
          </div>
          <div className="text-right">
            <HeadingLg className="text-primary-on-bg-fill">
              {currencyFormatter(price)}
            </HeadingLg>
            {(applyCouponCode || Number(proPlan?.discount_from) > 0) && (
              <HeadingSm className="text-primary-on-bg-fill opacity-70 line-through font-medium">
                {currencyFormatter(
                  applyCouponCode ? proPlan?.price : proPlan?.discount_from
                )}
              </HeadingSm>
            )}
          </div>
        </div>
        {/* {!fromIncreaseLimit && (
          <div className="border border-soft rounded-5 p-4 flex justify-between">
            <BodyMd>Extend for {durationLabel}</BodyMd>
            <CustomizeSubscriptionPlanDialog
              showCustomizeDialog={showCustomizeDialog}
              setShowCustomizeDialog={setShowCustomizeDialog}
              setValue={setValue}
              duration={duration}
            >
              <Button intent="plain" className="p-0">
                Customize Plan
              </Button>
            </CustomizeSubscriptionPlanDialog>
          </div>
        )} */}

        {!showCouponCode && (
          <Button
            intent="plain"
            onClick={() => {
              setShowCouponCode(true);
            }}
            className="p-0 mr-auto"
          >
            Apply Coupon Code
          </Button>
        )}

        {applyCouponCode && (
          <BodyMd className="text-success-hover">
            Coupon code applied successfully.
          </BodyMd>
        )}

        <Form {...form}>
          <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
            {showCouponCode && !applyCouponCode && (
              <FormField
                name="code"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Apply Coupon Code</FormLabel>
                    <FormControl>
                      <div className="flex gap-1.5">
                        <Input
                          maxLength="100"
                          intent="transparent"
                          placeholder="Enter code here"
                          {...field}
                        />
                        <ButtonWithLoader
                          disabledAndLoading={verifyCouponMutaion.isPending}
                          onClick={handleCouponCode}
                          disabled={field.value ? false : true}
                        >
                          Apply
                        </ButtonWithLoader>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}
            {Number(price) > 0 && (
              <FormField
                name="paymentMode"
                control={form.control}
                render={({ field }) => (
                  <FormItem className="gap-2">
                    <FormLabel className="text-16 font-semibold">
                      Select Payment Method
                    </FormLabel>
                    <FormControl>
                      <ButtonRadioGroup
                        value={field.value}
                        aria-labelledby="paymentMode"
                        onValueChange={field.onChange}
                      >
                        {paymentTypes.map(({ label, value, image }) => (
                          <ButtonRadioItem
                            intent="outline"
                            className={cn(
                              "hover:border-primary-solid",
                              field.value === value &&
                                "border-primary-solid bg-surface-primary"
                            )}
                            key={value}
                            value={value}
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
            <DialogFooterBordered>
              {Number(price) === 0 ? (
                <Button
                  onClick={() => {
                    activateSubscription();
                  }}
                  className="w-full"
                >
                  Activate Subcription
                </Button>
              ) : (
                <Fragment>
                  <DialogClose asChild>
                    <Button intent="outline">Cancel</Button>
                  </DialogClose>
                  <ButtonWithLoader
                    disabledAndLoading={usePaymentMutation?.isPending}
                    type="submit"
                    intent="primary"
                    autoFocus
                  >
                    Buy Now
                  </ButtonWithLoader>
                </Fragment>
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

function CongratulationsDialog({
  congratulationsDialogOpen,
  setCongratulationsDialogOpen,
}) {
  return (
    <Dialog
      open={congratulationsDialogOpen}
      onOpenChange={setCongratulationsDialogOpen}
    >
      <DialogContentBasic title={" "} hideCross className="max-w-[500px]">
        <CardBody className="items-center text-center p-4">
          <Lottie
            className="w-[220px] h-[220px] mx-auto -my-4"
            animationData={paymentSuccessLottie}
            loop={false}
          />
          <HeadingLg>Congratulations! 🎉</HeadingLg>
          <BodyMd className="text-default-secondary">
            You have successfully subscribed to our premium plan. Now you are
            able to use more features to manage your business. Thank you for
            choosing & supporting us.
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
      </DialogContentBasic>
    </Dialog>
  );
}

function CustomizeSubscriptionPlanDialog({
  children,
  showCustomizeDialog,
  setShowCustomizeDialog,
  setValue,
  duration,
}) {
  return (
    <Dialog open={showCustomizeDialog} onOpenChange={setShowCustomizeDialog}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContentBordered
        title="Customize Karobar Plan"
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
            setValue("duration", duration);
          }}
          durationValue={duration}
        />
      </DialogContentBordered>
    </Dialog>
  );
}

function CustomizeSubscriptionPlanDialogContent({ onPlanSave, durationValue }) {
  const [duration, setDuration] = useState(durationValue);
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
              Karobar Pro
            </HeadingSm>
            <BodySm className="text-primary-on-bg-fill">Mobile + Web</BodySm>
          </div>
        </div>
        <HeadingLg className="text-primary-on-bg-fill">Rs. 1600</HeadingLg>
      </div>
      <section className="space-y-1">
        <Label>Select Duration</Label>
        <ButtonRadioGroup
          value={duration}
          className="gap-3"
          aria-labelledby="paymentMode"
          onValueChange={setDuration}
        >
          {durationTypes.map(({ label, value }) => (
            <ButtonRadioItem
              intent="neutralAccent"
              className={cn(
                "text-14 font-normal px-3 py-2",
                duration === value &&
                  "text-primary border border-primary bg-surface-primary hover:bg-surface-primary"
              )}
              key={value}
              value={value}
            >
              {label}
            </ButtonRadioItem>
          ))}
        </ButtonRadioGroup>
      </section>
      <DialogFooterBordered>
        <DialogClose asChild>
          <Button intent="outline">Cancel</Button>
        </DialogClose>
        <Button
          onClick={() => {
            onPlanSave(duration);
          }}
          intent="primary"
        >
          Continue
        </Button>
      </DialogFooterBordered>
    </div>
  );
}

const schema = z.object({
  code: z.string().optional(),
  paymentMode: z.string().min(1, { message: "Payment mode is required" }),
});
const paymentTypes = [
  {
    label: "eSewa",
    value: "esewa",
    image: <Image src="/img/esewa.png" width="24" height="24" alt="esewa" />,
  },
  {
    label: "Khalti",
    value: "khalti",
    image: <Image src="/img/khalti.png" width="24" height="24" alt="khalti" />,
  },
  // {
  //   label: "Connect IPS",
  //   value: "connect_ips",
  //   image: (
  //     <Image
  //       src="/img/connect-ips.png"
  //       width="24"
  //       height="24"
  //       alt="Connect IPS"
  //     />
  //   ),
  // },
];
const durationTypes = [
  {
    label: "6 Months",
    value: "6-m",
  },
  {
    label: "1 Year",
    value: "1-y",
  },
  {
    label: "2 Years",
    value: "2-y",
  },
  {
    label: "3 Years",
    value: "3-y",
  },
  {
    label: "5 Years",
    value: "5-y",
  },
];

export { ExtendPlanCard, SubscriptionDialog };

import { CheckCircle, ChevronDown, ChevronLeft } from "@/components/icons";
import { Button, ButtonWithLoader } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContentBasic,
  DialogContentBordered,
  DialogFooterBordered,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  BodyLg,
  BodyMd,
  BodySm,
  Heading2Xl,
  HeadingLg,
  HeadingMd,
  HeadingSm,
} from "@/components/ui/typography";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import Image from "next/image";
import { forwardRef, Fragment, useEffect, useState } from "react";
import { useActivateTrial, useTrialPackage } from "../queries-mutations";
import { useUserStore } from "@/stores/user";
import { useToast } from "@/hooks/use-toast";
import { SubscriptionDialog } from "./extend-plan-card";
import { useShallow } from "zustand/react/shallow";
import { useLogout } from "@/features/authentication/queries-mutations";
import { RedirectLoader } from "@/components/redirect-loader";
import { cn } from "@/utils";
import { useTranslation } from "next-i18next";
import { region } from "@/config/region";
import { useUserCountry } from "@/hooks/use-user-country";
import { useLanguage } from "@/hooks/use-language";

function UpgradePaymentSection({ proPlan }) {
  const { t } = useTranslation();
  const country = useUserCountry();
  const user = useUserStore((state) => state.user);
  const currencyFormatter = useCurrencyPositionFormatter();
  const { mutate: logout, isSuccess, isPending } = useLogout();
  const [openSubscriptionDialog, setOpenSubscriptionDialog] = useState(false);

  const { data: trialPackage } = useTrialPackage();

  const isPlanExpired =
    user?.subscription === "paid" &&
    user?.subscriptionExpired &&
    user.packageDetail?.platform === "all";

  const isTrialExpired =
    user.packageDetail?.platform !== "all" &&
    user?.trialUser &&
    user?.trialExpired;

  const allFeatures = trialPackage?.features;

  return (
    <Fragment>
      {(isPending || isSuccess) && (
        <RedirectLoader>{t("loggingOut")}.</RedirectLoader>
      )}
      <div className="md:px-[34px] md:py-[20px] flex justify-center">
        <div className="max-w-[472px] w-full">
          <div className="space-y-5">
            <Button
              onClick={() => logout()}
              intent="ghost"
              iconStart={ChevronLeft}
              className="p-0 -mb-2"
            >
              {t("back")}
            </Button>
            <div className="space-y-2">
              <Heading2Xl>
                {t(
                  isTrialExpired
                    ? "trialCompleted"
                    : isPlanExpired
                      ? "subscriptionExpired"
                      : "upgradeToWebVersion",
                )}
              </Heading2Xl>
              <BodyLg className="text-default-secondary font-normal" as="p">
                {t(
                  isTrialExpired
                    ? "trialCompletedDesc"
                    : isPlanExpired
                      ? "subscriptionExpiredDesc"
                      : "upgradeToWebVersionDescAppFill",
                  {
                    app: region.appName,
                  },
                )}
              </BodyLg>
            </div>
            <div className="space-y-4">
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
                      {/* With duration plans, proPlan.price is the 1-month price */}
                      {proPlan?.plans?.length > 0
                        ? t("oneMonthPlanFill", { plan: proPlan?.title })
                        : t("oneYearPlanFill", { plan: proPlan?.title })}
                    </HeadingSm>
                    <BodySm className="text-primary-on-bg-fill">
                      {t("mobilePlusWeb")}
                    </BodySm>
                  </div>
                </div>
                <div className="text-right">
                  <HeadingLg className="text-primary-on-bg-fill">
                    {currencyFormatter(proPlan?.price)}
                  </HeadingLg>

                  {Number(proPlan?.discount_from) > 0 && (
                    <HeadingSm className="text-primary-on-bg-fill opacity-70 line-through font-medium">
                      {currencyFormatter(proPlan?.discount_from)}
                    </HeadingSm>
                  )}
                </div>
              </div>

              <OffersCard offerExpiryDate={proPlan?.offer_expiry} />

              {/* <div className="bg-surface-info border-info rounded-4 p-3 space-y-1.5">
            <HeadingSm>Claim your Refer Discount 🎉</HeadingSm>
            <BodySm className="pb-1">
              Congratulations, you can get 10% off on any Karobar
              subscription as a refer from Yogesh Raya.
            </BodySm>
            <Button intent="ghost" size="2" className="text-info-hover p-0 h-auto">
              Copy Coupon Code
            </Button>
          </div> */}
            </div>

            <div className="space-y-3">
              <HeadingSm>{t("includedFeatures")}</HeadingSm>
              <ul className="space-y-2">
                {mainFeatures?.map((feature, index) => (
                  <li key={index} className="flex gap-2">
                    <CheckCircle />
                    <BodyMd>{t(feature?.title)}</BodyMd>
                  </li>
                ))}
              </ul>
              <ViewFeatureDialog features={allFeatures}>
                <Button intent="plain" iconEnd={ChevronDown} className="p-0">
                  {t("viewAllFeatures")}
                </Button>
              </ViewFeatureDialog>
            </div>
            <hr className="border-soft"></hr>
            <div className="space-y-4">
              <div className="flex justify-center gap-4">
                <div className="flex gap-1">
                  <ShieldIcon /> <BodySm>100% {t("secure")}</BodySm>
                </div>
                <div className="flex gap-1">
                  <EditorChoiceIcon />
                  <BodySm>
                    {t("trustedByBusinessesFill", {
                      count: country.userSubscriptionCount,
                    })}
                  </BodySm>
                </div>
              </div>
              <SubscriptionDialog
                proPlan={proPlan}
                type={isPlanExpired ? "renewal" : "purchase"}
                openSubscriptionDialog={openSubscriptionDialog}
                setOpenSubscriptionDialog={setOpenSubscriptionDialog}
              >
                <ShinyButton className="w-full rounded-5 h-12">
                  {t("upgradeNow")}
                </ShinyButton>
              </SubscriptionDialog>

              {!isTrialExpired && !isPlanExpired && (
                <FreeTrialDialog
                  webTrialDuration={trialPackage?.web_trial_duration}
                >
                  <Button intent="outline" className="w-full h-12 rounded-5">
                    {t("start7DaysFreeTrial", {
                      noOfDays: trialPackage?.web_trial_duration,
                    })}
                  </Button>
                </FreeTrialDialog>
              )}
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
}
function ShieldIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="21"
      height="20"
      fill="none"
      viewBox="0 0 21 20"
    >
      <rect width="20" height="20" x="0.5" fill="#30A46C" rx="10"></rect>
      <g clipPath="url(#clip0_8259_57374)">
        <g clipPath="url(#clip1_8259_57374)">
          <path
            fill="#fff"
            d="M14.908 6.6h-.572c-1.392 0-2.504-.708-3.712-1.564a.208.208 0 00-.232 0C9.18 5.892 8.068 6.6 6.676 6.6h-.572a.2.2 0 00-.2.2v.176c0 1.8-.024 6 4.512 8 .03.015.063.023.096.024a.191.191 0 00.116-.04c4.5-1.992 4.476-6.188 4.476-7.984V6.8a.195.195 0 00-.196-.2zm-4.732 5.084a.4.4 0 01-.564 0L8.22 10.3l.564-.568 1.12 1.104 2.728-2.72.564.568-3.02 3z"
          ></path>
        </g>
      </g>
      <defs>
        <clipPath id="clip0_8259_57374">
          <path
            fill="#fff"
            d="M0 0H10V10H0z"
            transform="translate(5.5 5)"
          ></path>
        </clipPath>
        <clipPath id="clip1_8259_57374">
          <path
            fill="#fff"
            d="M0 0H10V10H0z"
            transform="translate(5.504 5)"
          ></path>
        </clipPath>
      </defs>
    </svg>
  );
}

function EditorChoiceIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="15"
      height="17"
      fill="none"
      viewBox="0 0 15 17"
    >
      <path
        fill="#3E63DD"
        d="M7.5 15.252l-2.435.825a1.523 1.523 0 01-.481.075 1.49 1.49 0 01-1.054-.424c-.302-.283-.453-.644-.453-1.082v-4.221L.783 6.712a1.525 1.525 0 01-.226-.795 1.516 1.516 0 01.226-.795L3.456.795A1.41 1.41 0 014 .268c.226-.123.471-.185.736-.185h5.529c.265 0 .51.062.736.185.226.123.408.298.544.527l2.674 4.327a1.526 1.526 0 01.226.795 1.516 1.516 0 01-.226.795l-2.295 3.713v4.221c0 .438-.151.799-.452 1.082a1.49 1.49 0 01-1.055.425 1.525 1.525 0 01-.48-.075L7.5 15.251zM4.737 10.5h5.529c.043 0 .083-.01.12-.032a.305.305 0 00.096-.088l2.681-4.327a.254.254 0 000-.272l-2.68-4.327a.304.304 0 00-.097-.088.238.238 0 00-.12-.033H4.736a.238.238 0 00-.12.033.304.304 0 00-.096.088L1.839 5.78a.253.253 0 000 .272l2.68 4.327a.304.304 0 00.097.088.238.238 0 00.12.032zm1.89-3.245l3.09-3.11a.542.542 0 01.428-.18c.17.004.318.064.442.18.129.123.194.272.196.445a.6.6 0 01-.184.445L7.153 8.49a.723.723 0 01-.527.226.723.723 0 01-.528-.226L4.416 6.814a.592.592 0 01-.194-.441c0-.17.064-.32.194-.45a.613.613 0 01.445-.194c.168 0 .316.065.446.194l1.319 1.332z"
      ></path>
    </svg>
  );
}

function ViewFeatureDialog({ features, children }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);

  const [language] = useLanguage();

  const languageWiseFeatures = features?.map((feature) => {
    const translation = feature.translations?.find(
      (t) => t.language_code === language.languageCode,
    );

    if (translation) {
      return {
        icon: feature.icon,
        title: translation.title,
        short_description: translation.short_description,
      };
    }

    return feature;
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContentBasic
        title={t("premiumFeatures")}
        className="max-w-[500px] max-h-[calc(100vh-40px)] overflow-y-auto scrollbar-thin"
      >
        <ul>
          {languageWiseFeatures?.map((feature, index) => (
            <Fragment key={index}>
              <li className="flex items-center py-4 gap-4">
                <figure className="relative h-9 aspect-square">
                  <Image fill alt={feature?.title} src={feature?.icon} />
                </figure>
                <div className="space-y-1">
                  <BodyMd className="font-medium">{feature?.title}</BodyMd>
                  <BodySm>{feature?.short_description}</BodySm>
                </div>
              </li>
              <hr className="border-soft w-[89%] ml-auto last:hidden"></hr>
            </Fragment>
          ))}
        </ul>
      </DialogContentBasic>
    </Dialog>
  );
}

function FreeTrialDialog({ children, webTrialDuration }) {
  const { toast } = useToast();
  const { t } = useTranslation();
  const [openDialog, setOpenDialog] = useState(false);
  const [openActivatingDialog, setOpenActivatingDialog] = useState(false);

  const { user, updateUserInfo } = useUserStore(
    useShallow((state) => ({
      user: state.user,
      updateUserInfo: state.updateUserInfo,
    })),
  );

  const useActivateTrialMutation = useActivateTrial({
    onSuccess: (data) => {
      setOpenActivatingDialog(true);
      const updatedUserData = {
        ...user,
        trial_user: data?.trial_user,
        meta: { trial_expiry_date: data?.trial_expiry_date },
      };
      updateUserInfo(updatedUserData);

      setTimeout(() => {
        window.location.reload();
      }, 3000);
    },
    onError: ({ response }) => {
      toast({
        intent: "destructiveOutline",
        title: response?.data?.detail || t("somethingWentWrong"),
      });
    },
  });

  function activateTrial() {
    const payload = { user_idx: user?.idx };
    useActivateTrialMutation.mutate(payload);
  }

  return (
    <>
      <Dialog open={openDialog} onOpenChange={setOpenDialog}>
        <DialogTrigger asChild>{children}</DialogTrigger>
        <DialogContentBordered
          hidden={openActivatingDialog}
          title={t("activateTrialVersion")}
          className="max-w-[500px] max-h-[calc(100vh-40px)] overflow-y-auto scrollbar-thin"
        >
          <div className="space-y-4">
            <BodyMd>
              {t("startingFreeTrialYouAgreeToFollowingConditions")} :
            </BodyMd>
            <ol className="list-decimal ml-4 space-y-1">
              <li>
                <span className="font-medium">{t("duration")} 🕒: </span>
                {t("freeTrialValidFor7DaysFromTheDateOfActivation", {
                  noOfDays: webTrialDuration,
                })}
              </li>
              <li>
                <span className="font-medium">
                  {t("accessToPremiumFeatures")}👑 :{" "}
                </span>
                {t("fullAccessToPremiumFeaturesDuringTrialAppFill", {
                  app: region.appName,
                })}
              </li>
              <li>
                <span className="font-medium">{t("dataSafety")} 🛡️: </span>
                {t("dataWillBeSecurelyStoredThroughoutTrial")}.
              </li>
            </ol>
            <DialogFooterBordered>
              <DialogClose asChild>
                <Button intent="outline">{t("cancel")}</Button>
              </DialogClose>
              <ButtonWithLoader
                autoFocus
                onClick={() => activateTrial()}
                disabledAndLoading={useActivateTrialMutation.isPending}
              >
                {t("startFreeTrial")}
              </ButtonWithLoader>
            </DialogFooterBordered>
          </div>
        </DialogContentBordered>
      </Dialog>
      <ActivatingTrialDialog
        openActivatingDialog={openActivatingDialog}
        setOpenActivatingDialog={setOpenActivatingDialog}
      />
    </>
  );
}

function ActivatingTrialDialog({
  openActivatingDialog,
  setOpenActivatingDialog,
}) {
  const { t } = useTranslation();
  return (
    <Dialog open={openActivatingDialog} onOpenChange={setOpenActivatingDialog}>
      <DialogContentBasic title={" "} className="max-w-[500px]" hideCross>
        <div className="flex items-center gap-3">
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
            <HeadingMd>{t("activatingYourTrial")}</HeadingMd>
            <BodyMd className="text-default-secondary">
              {t("settingUpAccForFreeTrial")}
            </BodyMd>
          </div>
        </div>
      </DialogContentBasic>
    </Dialog>
  );
}

function OffersCard({ offerExpiryDate }) {
  const { t } = useTranslation();
  const [timeLeft, setTimeLeft] = useState("");
  const targetDate = offerExpiryDate;
  const now = new Date();
  const difference = new Date(targetDate) - now;

  useEffect(() => {
    // function to calculate remaining time
    const calculateTimeLeft = () => {
      if (difference > 0) {
        // add days

        const days = Math.floor(difference / (1000 * 60 * 60 * 24));
        const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);
        const minutes = Math.floor((difference / (1000 * 60)) % 60);
        const seconds = Math.floor((difference / 1000) % 60);

        const parts = [];
        const padTimeUnits = (unit) => unit.toString().padStart(2, "0");

        if (days > 0) parts.push(`${days}d`);
        if (hours > 0 || days > 0) parts.push(`${padTimeUnits(hours)}h`);
        if (minutes > 0 || hours > 0 || days > 0)
          parts.push(`${padTimeUnits(minutes)}m`);
        parts.push(`${padTimeUnits(seconds)}s`);

        setTimeLeft(parts.join(":"));
      }
    };

    // Update every second
    const timer = setInterval(calculateTimeLeft, 1000);

    // Cleanup the interval on component unmount
    return () => clearInterval(timer);
  }, [difference]);

  if (!offerExpiryDate || difference <= 0) return null;

  return (
    <div className="flex justify-between bg-surface-error rounded-4 p-3">
      <BodySm className="text-error">{t("limitedTimeOffer")}</BodySm>
      <BodySm className="text-error font-medium">{timeLeft}</BodySm>
    </div>
  );
}

const mainFeatures = [
  { title: "unlimitedTransactionsAndInventory" },
  { title: "fiveBusinessesAndStaffs" },
  { title: "useOnBothMobileAndWeb" },
];

const ShinyButton = forwardRef(function (
  { className, children, ...props },
  ref,
) {
  return (
    <Button
      ref={ref}
      className={cn("relative overflow-hidden", className)}
      {...props}
    >
      <span
        className="absolute top-0 left-0 w-[200px] h-full animate-shiny -translate-x-[100%]"
        style={{
          background:
            "linear-gradient(to right,rgba(255,255,255, 0) 30%,rgba(255,255,255, .4),rgba(255,255,255, 0) 70%)",
        }}
      />
      <span className="relative">{children}</span>
    </Button>
  );
});

ShinyButton.displayName = "ShinyButton";

export { UpgradePaymentSection };

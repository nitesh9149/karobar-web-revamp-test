import { ChevronRight } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Page, PageHeader } from "@/components/ui/page";
import { HeadingSm } from "@/components/ui/typography";
import { BillingHistoryTable } from "@/features/subscription/components/billing-history-table";
import { SubscriptionCards } from "@/features/subscription/components/subscription-cards";
import { SettingsLayoutWrapper } from "@/layouts/settings";
import { useUserStore } from "@/stores/user";
import { NextSeo } from "next-seo";
import Script from "next/script";
import { Fragment } from "react";

export default function Subscriptionpage() {
  const user = useUserStore((state) => state.user);
  const isTrialuser = user?.trialUser && user?.subscription === "free";
  return (
    <Fragment>
      <NextSeo title="Manage Subscription" />
      <Page className="space-y-6">
        <PageHeader title="Manage Subscription" />
        <div className="md:max-w-[916px] flex flex-col gap-8">
          <SubscriptionCards />
          {/* <div className="flex justify-between bg-gradient-to-b from-[#26A579] to-[#129165] p-4 rounded-4">
            <div className="flex gap-2">
              <OrangeRupeesIcon />
              <HeadingSm className="text-primary-on-bg-fill">
                Refer & Earn Upto Rs. 1 Lakh
              </HeadingSm>
            </div>
            <Button
              intent="plain"
              className="text-primary-on-bg-fill p-0"
              iconEndClassName="text-primary-on-bg-fill"
              iconEnd={ChevronRight}
            >
              View Details
            </Button>
          </div> */}
          {!isTrialuser && <BillingHistoryTable />}
        </div>
      </Page>
      <Script src="https://cdnjs.cloudflare.com/ajax/libs/crypto-js/3.1.9-1/crypto-js.min.js" />
      <Script src="https://cdnjs.cloudflare.com/ajax/libs/crypto-js/3.1.9-1/hmac-sha256.min.js" />
      <Script src="https://cdnjs.cloudflare.com/ajax/libs/crypto-js/3.1.9-1/enc-base64.min.js" />
    </Fragment>
  );
}

function OrangeRupeesIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="26"
      height="27"
      fill="none"
      viewBox="0 0 26 27"
    >
      <g filter="url(#filter0_d_8259_59609)">
        <circle
          cx="13"
          cy="12"
          r="10.5"
          fill="#FFBA1A"
          stroke="#FFC53D"
          strokeWidth="3"
        ></circle>
        <g filter="url(#filter1_d_8259_59609)">
          <path
            fill="#fff"
            fillRule="evenodd"
            d="M13.86 17.264a28.298 28.298 0 01-2.95-2.583c.41-.15.77-.328 1.082-.53.08.28.218.565.433.842.44.416 1.015.624 1.725.624.572 0 1.118-.1 1.636-.3l-.513-1.425a2.275 2.275 0 01-.976.213c-.25 0-.45-.059-.602-.176-.147-.117-.22-.291-.22-.521 0-.235.09-.418.271-.55.181-.133.413-.199.697-.199.504 0 .954.181 1.35.543.397.358.862 1.01 1.395 1.96l1.46-.793c-.719-1.242-1.394-2.089-2.025-2.539-.631-.455-1.412-.682-2.341-.682-.354 0-.675.043-.963.13a3.639 3.639 0 00-.12-.62h5.136V9H7.6v1.659h3.632a3.2 3.2 0 01.096.792c0 .592-.267 1.062-.8 1.41-.362-.367-.785-.55-1.27-.55-.381 0-.677.107-.888.322-.205.21-.308.48-.308.807 0 .196.037.4.11.61.078.205.26.494.543.866.284.367.77.88 1.46 1.54.69.661 1.483 1.376 2.378 2.144l1.307-1.336z"
            clipRule="evenodd"
          ></path>
        </g>
      </g>
      <defs>
        <filter
          id="filter0_d_8259_59609"
          width="25.667"
          height="26.5"
          x="0.167"
          y="0"
          colorInterpolationFilters="sRGB"
          filterUnits="userSpaceOnUse"
        >
          <feFlood floodOpacity="0" result="BackgroundImageFix"></feFlood>
          <feColorMatrix
            in="SourceAlpha"
            result="hardAlpha"
            values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
          ></feColorMatrix>
          <feMorphology
            in="SourceAlpha"
            radius="1.667"
            result="effect1_dropShadow_8259_59609"
          ></feMorphology>
          <feOffset dy="1.667"></feOffset>
          <feGaussianBlur stdDeviation="1.25"></feGaussianBlur>
          <feComposite in2="hardAlpha" operator="out"></feComposite>
          <feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.24 0 0 0 0.051 0"></feColorMatrix>
          <feBlend
            in2="BackgroundImageFix"
            result="effect1_dropShadow_8259_59609"
          ></feBlend>
          <feBlend
            in="SourceGraphic"
            in2="effect1_dropShadow_8259_59609"
            result="shape"
          ></feBlend>
        </filter>
        <filter
          id="filter1_d_8259_59609"
          width="15.049"
          height="13.6"
          x="5.6"
          y="5.5"
          colorInterpolationFilters="sRGB"
          filterUnits="userSpaceOnUse"
        >
          <feFlood floodOpacity="0" result="BackgroundImageFix"></feFlood>
          <feColorMatrix
            in="SourceAlpha"
            result="hardAlpha"
            values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
          ></feColorMatrix>
          <feOffset dy="-1.5"></feOffset>
          <feGaussianBlur stdDeviation="1"></feGaussianBlur>
          <feComposite in2="hardAlpha" operator="out"></feComposite>
          <feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.133 0"></feColorMatrix>
          <feBlend
            in2="BackgroundImageFix"
            result="effect1_dropShadow_8259_59609"
          ></feBlend>
          <feBlend
            in="SourceGraphic"
            in2="effect1_dropShadow_8259_59609"
            result="shape"
          ></feBlend>
        </filter>
      </defs>
    </svg>
  );
}

SettingsLayoutWrapper(Subscriptionpage);

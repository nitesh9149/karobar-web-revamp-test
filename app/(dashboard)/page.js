"use client";
import { Button } from "@/components/ui/button";
import { Page } from "@/components/ui/page";
import {
  BodyLg,
  BodyMd,
  Heading2Xl,
  HeadingLg,
} from "@/components/ui/typography";

export default function DashboardPage() {
  return (
    <Page>
      <div className="mb-8 space-y-3">
        <Heading2Xl>Welcome Ram 👋</Heading2Xl>
        <BodyLg className="text-default-secondary font-normal">
          Here’s a guide to get started. As your business grows, you’ll get
          fresh tips and insights here.
        </BodyLg>
      </div>
      <div
        style={{
          background: "linear-gradient(180deg, #26A579 0%, #129165 100%)",
        }}
        className=" flex gap-x-6 p-6 w-full rounded-6"
      >
        <div className="self-center w-[83px] h-[83px] flex-shrink-0 rounded-full"></div>
        <div className="space-y-3">
          <div className="space-y-1.5">
            <HeadingLg className="text-primary-on-bg-fill">
              Complete your Profile
            </HeadingLg>
            <BodyMd className="text-primary-on-bg-fill opacity-80">
              You can use more app features after completing your business
              profile.
            </BodyMd>
          </div>
          <Button
            intent="none"
            className="border border-[#ffffff26] hover:border-[#ffffff33] bg-transparent hover:bg-[#ffffff1a] text-primary-on-bg-fill"
            size="2"
          >
            Complete Profile
          </Button>
        </div>
      </div>
      <div
        style={{
          background: "linear-gradient(180deg, #0880EA 0%, #0B68CB 100%)",
        }}
        className="mt-4 flex gap-x-6 p-6 w-full rounded-6"
      >
        <div className="self-center flex-shrink-0 rounded-full">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="83"
            height="83"
            viewBox="0 0 83 83"
            fill="none"
          >
            <rect
              x="0.5"
              y="0.5"
              width="82"
              height="82"
              rx="41"
              stroke="white"
              stroke-opacity="0.1"
            />
            <path
              d="M33.8446 49.0743C39.4563 54.6769 46.2913 59 51.864 59C54.3689 59 56.5631 58.1276 58.33 56.189C59.3589 55.0453 60 53.7076 60 52.3893C60 51.4201 59.631 50.4895 58.699 49.8304L52.7572 45.6042C51.8446 44.9838 51.0873 44.6737 50.3883 44.6737C49.4951 44.6737 48.7184 45.1777 47.8252 46.0501L46.4465 47.4071C46.2329 47.6204 45.9611 47.7173 45.7087 47.7173C45.398 47.7173 45.1262 47.601 44.9126 47.5041C43.7281 46.8643 41.6699 45.1002 39.7475 43.2004C37.8446 41.3005 36.0776 39.2456 35.4563 38.0436C35.3398 37.8304 35.2427 37.5589 35.2427 37.2682C35.2427 37.0162 35.3204 36.7641 35.534 36.5509L36.8932 35.1357C37.767 34.2439 38.2718 33.4685 38.2718 32.5767C38.2718 31.8789 37.9612 31.1228 37.3203 30.2117L33.1456 24.3377C32.466 23.4071 31.5145 23 30.466 23C29.1844 23 27.8446 23.5816 26.7184 24.6866C24.8349 26.4895 24 28.7189 24 31.1809C24 36.7448 28.2524 43.4911 33.8446 49.0743Z"
              fill="white"
            />
          </svg>
        </div>
        <div className="space-y-3">
          <div className="space-y-1.5">
            <HeadingLg className="text-primary-on-bg-fill">
              Add Phone Number
            </HeadingLg>
            <BodyMd className="text-primary-on-bg-fill opacity-80">
              You can also login with it after you add the phone number.
            </BodyMd>
          </div>
          <Button
            intent="none"
            className="border border-[#ffffff26] hover:border-[#ffffff33] bg-transparent hover:bg-[#ffffff1a] text-primary-on-bg-fill"
            size="2"
          >
            Click Here
          </Button>
        </div>
      </div>
    </Page>
  );
}

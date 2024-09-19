import { ChevronRight } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import {
  Dialog,
  DialogContentBordered,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Page, PageHeader } from "@/components/ui/page";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  BodyMd,
  BodySm,
  Heading2Xl,
  HeadingLg,
  HeadingSm,
} from "@/components/ui/typography";
import { SettingsLayoutWrapper } from "@/layouts/settings";
import { NextSeo } from "next-seo";
import { Fragment } from "react";

const data = [
  {
    name: {
      plan: "Pro Plan Purchased",
      plan_detail: "1 user, 1 business",
    },
    start_date: "19 Dec, 2023",
    end_date: "19 Dec, 2024",
    payment_account: "eSewa",
    amount: "Rs. 1,000",
  },
  {
    name: {
      plan: "Pro Plan Purchased",
      plan_detail: "1 user, 1 business",
    },
    start_date: "19 Dec, 2023",
    end_date: "19 Dec, 2024",
    payment_account: "eSewa",
    amount: "Rs. 1,000",
  },
  {
    name: {
      plan: "Pro Plan Purchased",
      plan_detail: "",
    },
    start_date: "19 Dec, 2023",
    end_date: "19 Dec, 2024",
    payment_account: "eSewa",
    amount: "Rs. 1,000",
  },
  {
    name: {
      plan: "Pro Plan Purchased",
      plan_detail: "",
    },
    start_date: "19 Dec, 2023",
    end_date: "19 Dec, 2024",
    payment_account: "eSewa",
    amount: "Rs. 1,000",
  },
];

export default function Subscriptionpage() {
  return (
    <Fragment>
      <NextSeo title="Manage Subscription" />
      <Page className="space-y-6">
        <PageHeader title="Manage Subscription" />
        <div className="md:max-w-[916px] flex flex-col gap-8">
          <div className="grid grid-cols-2 gap-6">
            <Card className="p-6">
              <CardBody className="gap-4 h-full">
                <div className="flex gap-2.5">
                  <OrangeCrownIcon /> <HeadingSm>Karobar Plus</HeadingSm>
                </div>
                <Heading2Xl className="text-primary-hover">250</Heading2Xl>
                <div className="flex justify-between items-start w-full">
                  <BodySm className="text-default">Days Remaining </BodySm>

                  <SubscriptionDialog>
                    <Button size="2">Extend Plan</Button>
                  </SubscriptionDialog>
                </div>
              </CardBody>
            </Card>
            <Card className="p-6">
              <CardBody className="gap-4 justify-between h-full">
                <div className="grid grid-cols-2 w-full">
                  <div className="flex flex-col">
                    <HeadingLg>1\4</HeadingLg>
                    <BodySm>User Available</BodySm>
                  </div>
                  <div className="flex flex-col">
                    <HeadingLg>1\4</HeadingLg>
                    <BodySm>User Available</BodySm>
                  </div>
                </div>
                <Button intent="plain" className="p-0">
                  Increase Limit
                </Button>
              </CardBody>
            </Card>
          </div>

          <div className="flex justify-between bg-gradient-to-b from-[#26A579] to-[#129165] p-4 rounded-4">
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
          </div>

          <section>
            <HeadingSm className="pb-3">Billing History</HeadingSm>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Plan Name</TableHead>
                  <TableHead>Start Date</TableHead>
                  <TableHead>End Date</TableHead>
                  <TableHead>Payment Method</TableHead>
                  <TableHead>Amount</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.map((item, i) => (
                  <TableRow key={i}>
                    <TableCell>
                      <div>
                        <BodySm className="text-default font-medium">
                          {item.name.plan}
                        </BodySm>
                        {item.name.plan_detail && (
                          <BodySm>{item.name.plan_detail}</BodySm>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>{item.start_date}</TableCell>
                    <TableCell>{item.end_date}</TableCell>
                    <TableCell>{item.payment_account}</TableCell>
                    <TableCell>{item.amount}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </section>
        </div>
      </Page>
    </Fragment>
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

function SubscriptionDialog({ children }) {
  return (
    <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContentBordered
        title="Extend Karobar Subscription"
        className="max-w-[500px]"
      >
        <SubscriptionDialogContent />
      </DialogContentBordered>
    </Dialog>
  );
}

function SubscriptionDialogContent() {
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
                Karobar Pro
              </HeadingSm>
              <BodySm className="text-primary-on-bg-fill">Mobile + Web</BodySm>
            </div>
          </div>
          <HeadingLg className="text-primary-on-bg-fill">Rs. 1600</HeadingLg>
        </div>
        <div className="border border-soft rounded-5 p-4 flex justify-between">
          <BodyMd>Extend for 1 year</BodyMd>
          <Button intent="plain" className="p-0">
            Customize Plan
          </Button>
        </div>
        
        <Button intent="plain" className="p-0 mr-auto">
          Apply Coupon Code
        </Button>
      </div>
    </>
  );
}

SettingsLayoutWrapper(Subscriptionpage);

import { Button, ButtonLink } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Page, PageHeader } from "@/components/ui/page";
import {
  BodyMd,
  BodySm,
  HeadingLg,
  HeadingMd,
  HeadingXl,
} from "@/components/ui/typography";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion";
import { useToast } from "@/hooks/use-toast";
import { copyText, formatNumber } from "@/utils";
import Image from "next/image";
import { useRef } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FriendsJoinedTable } from "@/components/refer-and-earn/friends-joined-table";
import { PlanPurchasedTable } from "@/components/refer-and-earn/plan-purchased-table";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { useReferAndEarn } from "@/query-mutations/refer-and-earn";
import { Skeleton } from "@/components/ui/skeleton";

export default function ReferAndEarnPage() {
  const inputRef = useRef("");
  const { toast } = useToast();
  const { data, isLoading } = useReferAndEarn();
  function handleCopy() {
    let text = inputRef.current.valueOf;
    if (text) {
      copyText(text);
      toast({
        intent: "successOutline",
        title: "Link Copied!",
      });
    } else {
      toast({
        intent: "destructiveOutline",
        title: "There is no link to copy!",
      });
    }
  }
  return (
    <Page>
      <PageHeader title="Refer & Earn" />
      <section className="flex justify-between bg-secondary p-8 mt-6 mb-6 rounded-5 flex-wrap gap-4">
        <div>
          <HeadingXl className="mb-2">Earn up to 1 Lakh Bonus</HeadingXl>
          <BodyMd className="text-default-secondary">
            Share the app with your friends to earn 20% commission when they
            subscribe the plan and they also get 15% discount.
          </BodyMd>
          <div className="mt-6">
            <Label>Referral Link</Label>
            <div className="flex gap-1.5 max-w-[400px] mb-3 mt-1">
              <Input
                value={`https://karobar.link/${data?.code}`}
                readOnly={true}
                ref={inputRef}
                placeholder="Enter the referral link"
              />
              <Button
                onClick={(e) => {
                  handleCopy();
                }}
                intent="primary"
              >
                Copy
              </Button>
            </div>
            <BodySm className="text-default-tertiary">
              *Only successful referral will get you reward.
            </BodySm>
          </div>
        </div>
        <Image
          className="object-contain"
          width={172}
          height={191}
          src="/img/refer-earn.png"
          alt="refer and earn"
        />
      </section>
      <section className="background-bg border border-soft rounded-5 p-6 mb-6">
        <header className="flex flex-wrap gap-2 justify-between items-center mb-6">
          <HeadingMd>Rewards Earned</HeadingMd>
          <ButtonLink
            href="/refer-and-earn/withdrawal-history"
            className="p-0"
            intent="plain"
          >
            View Withdrawal History
          </ButtonLink>
        </header>

        <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          <div className="flex rounded-5 border border-soft gap-3 p-4">
            <CurrencyIcon />
            <div>
              <BodySm className="text-default-secondary">Total Earning</BodySm>
              {isLoading ? (
                <Skeleton className="h-[20px] w-[5rem] mt-1 rounded-5" />
              ) : (
                <HeadingLg>Rs. {formatNumber(data?.total_earnings)}</HeadingLg>
              )}
            </div>
          </div>
          <div className="flex rounded-5 border border-soft gap-3 p-4">
            <PersonIcon />
            <div>
              <BodySm className="text-default-secondary">
                Friends Joinded
              </BodySm>
              {isLoading ? (
                <Skeleton className="h-[20px] w-[5rem] mt-1 rounded-5" />
              ) : (
                <HeadingLg>{data?.friends_joined.length}</HeadingLg>
              )}
            </div>
          </div>
          <div className="flex rounded-5 border border-soft gap-3 p-4">
            <PlanIcon />
            <div>
              <BodySm className="text-default-secondary">Plan Purchased</BodySm>
              {isLoading ? (
                <Skeleton className="h-[20px] w-[5rem] mt-1 rounded-5" />
              ) : (
                <HeadingLg>{data?.plan_purchased.length}</HeadingLg>
              )}
            </div>
          </div>
          <div className="flex rounded-5 border border-soft gap-3 p-4">
            <WithdrawnIcon />
            <div>
              <BodySm className="text-default-secondary">
                Withdrawn Amount
              </BodySm>
              {isLoading ? (
                <Skeleton className="h-[20px] w-[5rem] mt-1 rounded-5" />
              ) : (
                <HeadingLg>
                  Rs. {formatNumber(data?.withdrawal_amount)}
                </HeadingLg>
              )}
            </div>
          </div>
        </div>
        {(isLoading || data?.friends_joined.length > 0) && (
          <Tabs className="mt-6" defaultValue="friendsJoined">
            <TabsList aria-label="Reminders Tab">
              <TabsTrigger value="friendsJoined">Friends Joined</TabsTrigger>
              <TabsTrigger value="planPurchased">Plan Purchased</TabsTrigger>
            </TabsList>
            <div className="mt-6">
              <TabsContent value="friendsJoined">
                <FriendsJoinedTable
                  friendsJoined={data?.friends_joined}
                  isLoading={isLoading}
                />
              </TabsContent>
              <TabsContent value="planPurchased">
                {data?.plan_purchased.length ? (
                  <PlanPurchasedTable
                    planPurchased={data?.plan_purchased}
                    isLoading={isLoading}
                  />
                ) : (
                  <EmptyReferralsState />
                )}
              </TabsContent>
            </div>
          </Tabs>
        )}
      </section>
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div className="border border-soft rounded-5 p-6">
          <HeadingMd className="mb-4">How it works?</HeadingMd>
          <ul className="py-3">
            {howItWorksList.map((list) => (
              <li key={list.id} className="group flex gap-x-4 pb-8 last:pb-0">
                <div className="icon-container mt-1 relative after:content-[''] after:absolute after:h-[calc(100%-10px)] after:w-[1px] after:bg-surface-hover after:left-[18.5px] after:top-[43px] group-last:after:h-0">
                  {list.Icon}
                </div>
                <div>
                  <BodyMd weight="500">{list.title}</BodyMd>
                  <BodySm className="text-default-secondary">
                    {list.subtitle}
                  </BodySm>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <div className="border border-soft rounded-5 p-6">
          <HeadingMd className="mb-4">FAQs</HeadingMd>
          <Accordion
            type="single"
            defaultValue={`item-${faqList[0].id}`}
            collapsible
          >
            {faqList.map(({ title, desc, id }) => (
              <AccordionItem
                className="border-soft"
                key={id}
                value={`item-${id}`}
              >
                <AccordionTrigger>
                  <BodyMd weight="500">{title}</BodyMd>
                </AccordionTrigger>
                <AccordionContent>
                  <BodySm className="text-default-secondary" weight={"400"}>
                    {desc}
                  </BodySm>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>
    </Page>
  );
}

DashboardLayoutWrapper(ReferAndEarnPage);

const howItWorksList = [
  {
    id: 1,
    title: "Share Your Invite Code",
    subtitle:
      "Invite your friends with your referral link  Your friend downloads the app & subscribe to the plan  You get 20% of the plan purchase and your friend also gets 15% discount",
    Icon: <ShareIcon />,
  },
  {
    id: 2,
    title: "Your friends get 10% off Each",
    subtitle: 'Share your Referral Code: "Invite friends, earn rewards!"',
    Icon: <RewardIcon />,
  },
  {
    id: 3,
    title: "You get  percentage of each Refferal",
    subtitle:
      'On each subscription, you get some percentage: "Refer and earn with every subscription!"',
    Icon: <EarnIcon />,
  },
];
const faqList = [
  {
    id: 1,
    title: "How do I invite friends to join Mero Karobar?",
    desc: "Karobar app is a Nepali business app from where one can manage their business accounting & inventory easily from their mobile app.",
  },
  {
    id: 2,
    title: "How can I use my earned rewards?",
    desc: "Karobar app is a Nepali business app from where one can manage their business accounting & inventory easily from their mobile app. Karobar app is a Nepali business app from where one can manage their business accounting & inventory easily from their mobile app.",
  },
  {
    id: 3,
    title: "How can i convert my reward into cash?",
    desc: "Karobar app is a Nepali business app from where one can manage their business accounting & inventory easily from their mobile app.",
  },
  {
    id: 4,
    title: "Is there any limit on Withdrawal Amount at one time?",
    desc: "Karobar app is a Nepali business app from where one can manage their business accounting & inventory easily from their mobile app. Karobar app is a Nepali business app from where one can manage their business accounting & inventory easily from their mobile app.",
  },
];
function EmptyReferralsState() {
  return (
    <div className="h-[304px] flex items-center justify-center flex-col gap-2 text-center">
      <EmptyReferralsIcon />
      <HeadingMd className="pt-1">No Referrals Yet</HeadingMd>
      <BodyMd className="text-default-secondary">
        Share your referral code with more friends to increase your earning with
        Karobar
      </BodyMd>
    </div>
  );
}
function CurrencyIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="50"
      height="51"
      fill="none"
      viewBox="0 0 50 51"
    >
      <g filter="url(#filter0_d_7074_74301)">
        <circle
          cx="25"
          cy="24"
          r="22.5"
          fill="#FFBA1A"
          stroke="#FFC53D"
          strokeWidth="3"
        ></circle>
        <g filter="url(#filter1_d_7074_74301)">
          <path
            fill="#fff"
            fillRule="evenodd"
            d="M26.72 34.528a56.573 56.573 0 01-5.9-5.166 10.72 10.72 0 002.164-1.061c.162.562.437 1.131.867 1.685.88.832 2.03 1.248 3.45 1.248 1.144 0 2.235-.2 3.273-.602l-1.028-2.848a4.55 4.55 0 01-1.952.426c-.5 0-.9-.117-1.204-.352-.293-.235-.44-.582-.44-1.042 0-.47.181-.837.543-1.101.362-.264.827-.396 1.394-.396 1.008 0 1.909.362 2.701 1.086.793.714 1.722 2.02 2.789 3.919l2.921-1.585c-1.439-2.486-2.789-4.179-4.051-5.08-1.262-.91-2.823-1.364-4.683-1.364-.708 0-1.35.087-1.924.26a7.275 7.275 0 00-.24-1.238h10.272V18H14.2v3.317h7.266c.127.5.19 1.028.19 1.586 0 1.184-.533 2.123-1.6 2.818-.723-.734-1.57-1.1-2.539-1.1-.763 0-1.355.215-1.776.645-.41.42-.616.96-.616 1.615 0 .391.073.797.22 1.218.157.411.519.988 1.086 1.732.568.734 1.541 1.762 2.921 3.083 1.38 1.32 2.965 2.75 4.756 4.286l2.613-2.672z"
            clipRule="evenodd"
          ></path>
        </g>
      </g>
      <defs>
        <filter
          id="filter0_d_7074_74301"
          width="49.667"
          height="50.5"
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
            result="effect1_dropShadow_7074_74301"
          ></feMorphology>
          <feOffset dy="1.667"></feOffset>
          <feGaussianBlur stdDeviation="1.25"></feGaussianBlur>
          <feComposite in2="hardAlpha" operator="out"></feComposite>
          <feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.24 0 0 0 0.051 0"></feColorMatrix>
          <feBlend
            in2="BackgroundImageFix"
            result="effect1_dropShadow_7074_74301"
          ></feBlend>
          <feBlend
            in="SourceGraphic"
            in2="effect1_dropShadow_7074_74301"
            result="shape"
          ></feBlend>
        </filter>
        <filter
          id="filter1_d_7074_74301"
          width="26.098"
          height="23.2"
          x="12.2"
          y="14.5"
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
            result="effect1_dropShadow_7074_74301"
          ></feBlend>
          <feBlend
            in="SourceGraphic"
            in2="effect1_dropShadow_7074_74301"
            result="shape"
          ></feBlend>
        </filter>
      </defs>
    </svg>
  );
}
function PersonIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="48"
      height="48"
      fill="none"
      viewBox="0 0 48 48"
    >
      <rect
        width="48"
        height="48"
        fill="#00D068"
        fillOpacity="0.106"
        rx="24"
      ></rect>
      <mask
        id="mask0_7074_74311"
        style={{ maskType: "alpha" }}
        width="24"
        height="24"
        x="12"
        y="12"
        maskUnits="userSpaceOnUse"
      >
        <path fill="#D9D9D9" d="M12 12H36V36H12z"></path>
      </mask>
      <g mask="url(#mask0_7074_74311)">
        <path
          fill="#3AB98D"
          d="M24 24c-1.1 0-2.042-.392-2.825-1.175C20.392 22.042 20 21.1 20 20s.392-2.042 1.175-2.825C21.958 16.392 22.9 16 24 16s2.042.392 2.825 1.175C27.608 17.958 28 18.9 28 20s-.392 2.042-1.175 2.825C26.042 23.608 25.1 24 24 24zm-8 6v-.8c0-.567.146-1.087.438-1.563.291-.474.679-.837 1.162-1.087a14.841 14.841 0 013.15-1.163A13.76 13.76 0 0124 25c1.1 0 2.183.13 3.25.387 1.067.259 2.117.646 3.15 1.163.483.25.87.613 1.163 1.087.291.476.437.996.437 1.563v.8c0 .55-.196 1.02-.587 1.413A1.926 1.926 0 0130 32H18c-.55 0-1.02-.196-1.413-.587A1.926 1.926 0 0116 30z"
        ></path>
      </g>
    </svg>
  );
}
function PlanIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="48"
      height="48"
      fill="none"
      viewBox="0 0 48 48"
    >
      <rect
        width="48"
        height="48"
        fill="#FF9101"
        fillOpacity="0.165"
        rx="24"
      ></rect>
      <path
        fill="#F76808"
        fillRule="evenodd"
        d="M32.486 20.336a1 1 0 011.485 1.1l-2 8a1 1 0 01-.971.758H17c-.46 0-.86-.313-.971-.758l-2-8a1.005 1.005 0 01.375-1.046c.326-.24.764-.26 1.11-.054l4.184 2.51 3.47-5.207c.025-.035.058-.059.09-.082.02-.014.04-.029.059-.046l-.963-.964a.502.502 0 010-.707l1.293-1.293a.502.502 0 01.707 0l1.293 1.293a.502.502 0 010 .707l-.963.964c.018.018.038.032.059.047.033.023.066.046.089.081l3.47 5.207 4.184-2.51zM16 31.194h16v2H16v-2z"
        clipRule="evenodd"
      ></path>
    </svg>
  );
}
function WithdrawnIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="48"
      height="48"
      fill="none"
      viewBox="0 0 48 48"
    >
      <rect
        width="48"
        height="48"
        fill="#0280FF"
        fillOpacity="0.071"
        rx="24"
      ></rect>
      <g clipPath="url(#clip0_7074_74325)">
        <path
          fill="#0091FF"
          d="M25.5 20.25a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zm8.25-4.5v9A2.252 2.252 0 0131.5 27h-15a2.252 2.252 0 01-2.25-2.25v-9a2.252 2.252 0 012.25-2.25h15a2.252 2.252 0 012.25 2.25zm-13.5 4.5a.75.75 0 00-.75-.75H18a.75.75 0 100 1.5h1.5a.75.75 0 00.75-.75zm6.75 0a3 3 0 10-5.999 0 3 3 0 005.999 0zm3.75 0a.75.75 0 00-.75-.75h-1.5a.75.75 0 100 1.5H30a.75.75 0 00.75-.75zm-4.916 11.376l-1.084.722V28.5a.75.75 0 10-1.5 0v3.848l-1.084-.722a.75.75 0 10-.832 1.248l2.25 1.5a.719.719 0 00.082.038.722.722 0 00.335.088.67.67 0 00.334-.088.706.706 0 00.082-.038l2.25-1.5a.75.75 0 10-.833-1.248z"
        ></path>
      </g>
      <defs>
        <clipPath id="clip0_7074_74325">
          <path
            fill="#fff"
            d="M0 0H24V24H0z"
            transform="translate(12 12)"
          ></path>
        </clipPath>
      </defs>
    </svg>
  );
}
function ShareIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="40"
      height="40"
      fill="none"
      viewBox="0 0 40 40"
    >
      <g clipPath="url(#clip0_7074_73589)">
        <path
          fill="#00D068"
          fillOpacity="0.106"
          d="M0 8a8 8 0 018-8h24a8 8 0 018 8v24a8 8 0 01-8 8H8a8 8 0 01-8-8V8z"
        ></path>
        <path
          stroke="#3AB98D"
          strokeWidth="1.5"
          d="M17.237 18.881l5.523-2.761m.003 7.761l-5.518-2.759M27.5 15a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0zm-10 5a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0zm10 5a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z"
        ></path>
      </g>
      <defs>
        <clipPath id="clip0_7074_73589">
          <path
            fill="#fff"
            d="M0 20C0 8.954 8.954 0 20 0s20 8.954 20 20-8.954 20-20 20S0 31.046 0 20z"
          ></path>
        </clipPath>
      </defs>
    </svg>
  );
}
function RewardIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="40"
      height="40"
      fill="none"
      viewBox="0 0 40 40"
    >
      <g clipPath="url(#clip0_7074_73605)">
        <path
          fill="#00D068"
          fillOpacity="0.106"
          d="M0 8a8 8 0 018-8h24a8 8 0 018 8v24a8 8 0 01-8 8H8a8 8 0 01-8-8V8z"
        ></path>
        <mask
          id="mask0_7074_73605"
          style={{ maskType: "alpha" }}
          width="20"
          height="20"
          x="10"
          y="10"
          maskUnits="userSpaceOnUse"
        >
          <path fill="#D9D9D9" d="M10 10H30V30H10z"></path>
        </mask>
        <g fill="#3AB98D" mask="url(#mask0_7074_73605)">
          <path d="M21.625 27l4.958-1.542a.951.951 0 00-.302-.322.774.774 0 00-.448-.136h-4.208a7.57 7.57 0 01-.896-.042 3.292 3.292 0 01-.687-.166l-1.188-.396a.754.754 0 01-.479-.417.867.867 0 01-.042-.646.796.796 0 01.407-.49.809.809 0 01.635-.051l.875.291c.236.07.503.125.802.167.299.042.705.07 1.219.083h.229a.79.79 0 00-.135-.437.627.627 0 00-.323-.27l-4.875-1.793h-1.334v4.584L21.625 27zm-.438 1.625l-5.354-1.5c-.11.361-.33.653-.656.875a1.773 1.773 0 01-1.01.333H12.5c-.458 0-.85-.163-1.177-.49a1.605 1.605 0 01-.49-1.176v-5.834c0-.458.163-.85.49-1.177.326-.326.719-.49 1.177-.49h4.667c.097 0 .194.011.291.032.098.02.188.045.271.073l4.896 1.812c.458.167.83.459 1.115.875.284.417.427.875.427 1.375h1.666c.695 0 1.285.23 1.771.688.486.458.73 1.062.73 1.812 0 .306-.08.546-.24.72-.16.173-.407.315-.74.426l-5.208 1.625a1.39 1.39 0 01-.48.084c-.166 0-.326-.021-.479-.063zM12.5 26.667h1.667v-5.834H12.5v5.834zM23.333 19.792c-.951 0-1.744-.327-2.38-.98-.635-.652-.953-1.465-.953-2.437 0-.43.097-.861.292-1.292.194-.43.437-.843.729-1.24.291-.395.607-.767.948-1.114.34-.347.656-.65.948-.906a.486.486 0 01.192-.12.703.703 0 01.448 0 .487.487 0 01.193.12c.292.257.608.559.948.906.34.348.656.719.948 1.115.291.396.535.809.729 1.24.194.43.292.86.292 1.291 0 .972-.318 1.785-.954 2.438-.635.652-1.428.979-2.38.979zm1.042-1.667c.174 0 .321-.06.443-.182A.603.603 0 0025 17.5a.603.603 0 00-.182-.443.602.602 0 00-.443-.182.602.602 0 00-.443.182.603.603 0 00-.182.443c0 .174.06.321.182.443.122.121.27.182.443.182zm-2.396-.312a.4.4 0 00.584 0l2.125-2.125a.4.4 0 000-.584.406.406 0 00-.297-.125.406.406 0 00-.297.125l-2.115 2.115a.405.405 0 00-.125.297c0 .114.042.213.125.297zm.313-1.771c.173 0 .32-.061.442-.183a.603.603 0 00.183-.442.603.603 0 00-.183-.443.603.603 0 00-.442-.182.603.603 0 00-.443.182.603.603 0 00-.182.443c0 .173.06.32.182.443.122.121.27.182.443.182z"></path>
        </g>
      </g>
      <defs>
        <clipPath id="clip0_7074_73605">
          <path
            fill="#fff"
            d="M0 20C0 8.954 8.954 0 20 0s20 8.954 20 20-8.954 20-20 20S0 31.046 0 20z"
          ></path>
        </clipPath>
      </defs>
    </svg>
  );
}
function EarnIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="40"
      height="40"
      fill="none"
      viewBox="0 0 40 40"
    >
      <g clipPath="url(#clip0_7074_73622)">
        <path
          fill="#00D068"
          fillOpacity="0.106"
          d="M0 8a8 8 0 018-8h24a8 8 0 018 8v24a8 8 0 01-8 8H8a8 8 0 01-8-8V8z"
        ></path>
        <path
          fill="#3AB98D"
          d="M19.092 13.384l-3.475 4.95h-.967a.833.833 0 01-.733-.45.833.833 0 01.05-.834l2.925-4.166a.832.832 0 01.533-.383.835.835 0 01.625.133l1.042.75zm7.216 1.3l-4.091-2.867a.834.834 0 00-1.159.208l-1.291 1.834-3.1 4.475h7.708a.834.834 0 00.625-.358l1.517-2.142a.833.833 0 00-.209-1.159v.009z"
          opacity="0.5"
        ></path>
        <path
          fill="#3AB98D"
          d="M25.833 16.666h-12.5c-.92 0-1.666.747-1.666 1.667v8.333c0 .92.746 1.667 1.666 1.667h12.5c.92 0 1.667-.746 1.667-1.667v-8.333c0-.92-.746-1.667-1.667-1.667z"
        ></path>
        <path
          fill="#3AB98D"
          d="M27.5 20.834h-3.333a.833.833 0 00-.834.833v1.667c0 .46.373.833.834.833H27.5c.46 0 .833-.373.833-.833v-1.667a.833.833 0 00-.833-.833z"
          opacity="0.5"
        ></path>
      </g>
      <defs>
        <clipPath id="clip0_7074_73622">
          <path
            fill="#fff"
            d="M0 20C0 8.954 8.954 0 20 0s20 8.954 20 20-8.954 20-20 20S0 31.046 0 20z"
          ></path>
        </clipPath>
      </defs>
    </svg>
  );
}
function EmptyReferralsIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="100"
      height="100"
      fill="none"
      viewBox="0 0 100 100"
    >
      <path
        fill="#1C0037"
        fillOpacity="0.11"
        d="M50 49.375c9.09 0 16.458-7.369 16.458-16.458 0-9.09-7.368-16.459-16.458-16.459-9.09 0-16.458 7.369-16.458 16.459S40.91 49.375 50 49.375zM62.5 58.125h-25c-6.042 0-11.042 5-11.042 11.042v26.041C33.75 97.5 41.667 98.542 50 98.542c8.333 0 16.25-1.25 23.542-3.334V69.167c0-6.042-5-11.042-11.042-11.042zM75.417 1.25c-7.5 0-13.959 5.208-15.834 12.083 7.292 3.542 12.292 11.042 12.292 19.584v.833c1.25.208 2.292.417 3.75.417 9.167 0 16.458-7.292 16.458-16.459 0-9.166-7.708-16.458-16.666-16.458z"
      ></path>
      <path
        fill="#1C0037"
        fillOpacity="0.11"
        d="M87.917 42.917H69.375c-2.292 4.375-6.042 7.916-10.625 10h3.75c8.958 0 16.458 7.291 16.458 16.458V83.75c7.084-.208 13.75-1.458 20-3.333V53.958c0-6.041-5-11.041-11.041-11.041zM28.333 33.75v-.833c0-8.542 5-16.042 12.292-19.584C38.75 6.25 32.292 1.25 24.792 1.25c-9.167 0-16.459 7.292-16.459 16.458 0 9.167 7.292 16.459 16.459 16.459 1.041 0 2.291-.209 3.541-.417zm-7.291 35.417c0-8.959 7.291-16.459 16.458-16.459h3.958c-4.583-2.083-8.333-5.625-10.625-10h-18.75c-6.041 0-11.041 5-11.041 11.042v26.042c6.25 1.875 13.125 3.125 20 3.333V69.167z"
      ></path>
    </svg>
  );
}

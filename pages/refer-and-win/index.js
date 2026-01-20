import { Page, PageHeader } from "@/components/ui/page";
import { BodyMd, BodySm, HeadingMd } from "@/components/ui/typography";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { FaqsList } from "@/features/refer-and-earn/components/faqs-list";
import { ReferralLinkSection } from "@/features/refer-and-earn/components/referral-link-section";
import { RewardsEarnedSection } from "@/features/refer-and-earn/components/rewards-earned-section";
import { useReferAndEarn } from "@/features/refer-and-earn/queries-mutations";

export default function ReferAndEarnPage() {
  // const { data, isLoading } = useReferAndEarn();
  const { data, isLoading } = {
    data: {
      discount_percentage: 20,
      commission_percentage: 10,
      code: "REFER123ABC",
      total_earnings: 15750,
      friends_joined: [
        {
          idx: 1,
          full_name: "John Smith",
          joined_on: "2025-12-15",
          friend_idx: 1,
        },
        {
          idx: 2,
          full_name: "Sarah Johnson",
          joined_on: "2025-12-18",
          friend_idx: 2,
        },
        {
          idx: 3,
          full_name: "Michael Chen",
          joined_on: "2025-12-20",
          friend_idx: 3,
        },
        {
          idx: 4,
          full_name: "Emma Wilson",
          joined_on: "2026-01-05",
          friend_idx: 4,
        },
        {
          idx: 5,
          full_name: "David Brown",
          joined_on: "2026-01-10",
          friend_idx: 5,
        },
        {
          idx: 6,
          full_name: "Lisa Anderson",
          joined_on: "2026-01-12",
          friend_idx: 6,
        },
      ],
      plan_purchased: [
        {
          idx: 1,
          full_name: "John Smith",
          purchased_on: "2026-01-08",
          amount: 2500,
        },
        {
          idx: 2,
          full_name: "Sarah Johnson",
          purchased_on: "2026-01-10",
          amount: 2500,
        },
        {
          idx: 3,
          full_name: "Michael Chen",
          purchased_on: "2026-01-12",
          amount: 3250,
        },
        {
          idx: 4,
          full_name: "Emma Wilson",
          purchased_on: "2026-01-14",
          amount: 2750,
        },
        {
          idx: 5,
          full_name: "David Brown",
          purchased_on: "2026-01-15",
          amount: 2500,
        },
        {
          idx: 6,
          full_name: "Lisa Anderson",
          purchased_on: "2026-01-16",
          amount: 2250,
        },
      ],
      withdrawal_amount: 10000,
    },
    isLoading: false,
  };
  const discountPercentage = data?.discount_percentage || "";
  const commissionPercentage = data?.commission_percentage || "";
  const howItWorksList = [
    {
      id: 1,
      title: "Share your invite code",
      subtitle: "Invite your friends with your referral link",
      Icon: <ShareIcon />,
    },
    {
      id: 2,
      title: `Friend gets ${Number(discountPercentage)}% off subscription`,
      subtitle: "When they download the app & subscribe to the plan",
      Icon: <RewardIcon />,
    },
    {
      id: 3,
      title: `You earn ${Number(commissionPercentage)}% commission on referral`,
      subtitle: "When friend buys any subscription of the app",
      Icon: <EarnIcon />,
    },
  ];

  return (
    <Page>
      <PageHeader title="Refer & Earn" />
      <ReferralLinkSection
        code={data?.code}
        commissionPercentage={commissionPercentage}
        discountPercentage={discountPercentage}
      />
      <RewardsEarnedSection
        totalEarnings={data?.total_earnings}
        friendsJoined={data?.friends_joined}
        planPurchased={data?.plan_purchased}
        withdrawalAmount={data?.withdrawal_amount}
        isLoading={isLoading}
      />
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
                  <BodyMd className="font-medium">{list.title}</BodyMd>
                  <BodySm className="text-default-secondary">
                    {list.subtitle}
                  </BodySm>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <FaqsList />
      </section>
    </Page>
  );
}

DashboardLayoutWrapper(ReferAndEarnPage);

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

import { formatNumber } from "@/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { BodySm, HeadingLg } from "@/components/ui/typography";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";

function TotalEarningsCard({ totalEarnings, isLoading }) {
  const currencyFormatter = useCurrencyPositionFormatter();
  return (
    <div className="flex rounded-5 border border-soft gap-3 p-4">
      <CurrencyIcon />
      <div>
        <BodySm className="text-default-secondary">Total Earning</BodySm>
        {isLoading ? (
          <Skeleton className="h-[20px] w-[5rem] mt-1 rounded-5" />
        ) : (
          <HeadingLg>{currencyFormatter(totalEarnings)}</HeadingLg>
        )}
      </div>
    </div>
  );
}
function FriendsJoinedCard({ friendsJoined, isLoading }) {
  return (
    <div className="flex rounded-5 border border-soft gap-3 p-4">
      <PersonIcon />
      <div>
        <BodySm className="text-default-secondary">Friends Joined</BodySm>
        {isLoading ? (
          <Skeleton className="h-[20px] w-[5rem] mt-1 rounded-5" />
        ) : (
          <HeadingLg>{friendsJoined.length}</HeadingLg>
        )}
      </div>
    </div>
  );
}
function PlanPurchasedCard({ planPurchased, isLoading }) {
  return (
    <div className="flex rounded-5 border border-soft gap-3 p-4">
      <PlanIcon />
      <div>
        <BodySm className="text-default-secondary">Plan Purchased</BodySm>
        {isLoading ? (
          <Skeleton className="h-[20px] w-[5rem] mt-1 rounded-5" />
        ) : (
          <HeadingLg>{planPurchased.length}</HeadingLg>
        )}
      </div>
    </div>
  );
}
function WithdrawalAmountCard({ withdrawalAmount, isLoading }) {
  const currencyFormatter = useCurrencyPositionFormatter();
  return (
    <div className="flex rounded-5 border border-soft gap-3 p-4">
      <WithdrawnIcon />
      <div>
        <BodySm className="text-default-secondary">Withdrawn Amount</BodySm>
        {isLoading ? (
          <Skeleton className="h-[20px] w-[5rem] mt-1 rounded-5" />
        ) : (
          <HeadingLg>{currencyFormatter(withdrawalAmount)}</HeadingLg>
        )}
      </div>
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
export {
  TotalEarningsCard,
  FriendsJoinedCard,
  PlanPurchasedCard,
  WithdrawalAmountCard,
};

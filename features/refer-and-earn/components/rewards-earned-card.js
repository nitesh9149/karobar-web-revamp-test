import { Skeleton } from "@/components/ui/skeleton";
import { BodySm, HeadingLg } from "@/components/ui/typography";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { useTranslation } from "@/lib/next-i18next";

function TotalEarningsCard({ totalEarnings, isLoading }) {
  const { t } = useTranslation();
  if (!totalEarnings) return null;
  return (
    <div className="flex rounded-5 border border-soft gap-3 p-4">
      <KarobarCoinIcon />
      <div>
        <BodySm className="text-default-secondary">
          {t("totalCoinsEarned")}
        </BodySm>
        {isLoading ? (
          <Skeleton className="h-[20px] w-[5rem] mt-1 rounded-5" />
        ) : (
          <HeadingLg>{totalEarnings}</HeadingLg>
        )}
      </div>
    </div>
  );
}
function FriendsJoinedCard({ friendsJoined, isLoading }) {
  const { t } = useTranslation();
  if (!friendsJoined) return null;
  return (
    <div className="flex rounded-5 border border-soft gap-3 p-4">
      <PersonIcon />
      <div>
        <BodySm className="text-default-secondary">{t("friendsJoined")}</BodySm>
        {isLoading ? (
          <Skeleton className="h-[20px] w-[5rem] mt-1 rounded-5" />
        ) : (
          <HeadingLg>{friendsJoined}</HeadingLg>
        )}
      </div>
    </div>
  );
}
function PlanPurchasedCard({ planPurchased, isLoading }) {
  const { t } = useTranslation();
  if (!planPurchased) return null;
  const months = Math.round(planPurchased / 30);

  return (
    <div className="flex rounded-5 border border-soft gap-3 p-4">
      <PlanIcon />
      <div>
        <BodySm className="text-default-secondary">{t("premiumEarned")}</BodySm>
        {isLoading ? (
          <Skeleton className="h-[20px] w-[5rem] mt-1 rounded-5" />
        ) : (
          <HeadingLg>
            {months} {t("months")}
          </HeadingLg>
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
const KarobarCoinIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="48"
    height="48"
    fill="none"
    viewBox="0 0 48 48"
  >
    <path
      fill="#FEDA2C"
      d="M24 45.375c11.805 0 21.375-9.57 21.375-21.375S35.805 2.625 24 2.625 2.625 12.195 2.625 24 12.195 45.375 24 45.375"
    ></path>
    <path
      fill="#FCAA17"
      d="M24 40.478c9.1 0 16.478-7.378 16.478-16.478S33.1 7.522 24 7.522 7.522 14.9 7.522 24 14.9 40.478 24 40.478"
    ></path>
    <path
      fill="#FFFF86"
      fillOpacity="0.4"
      d="M20.454 15.864v16.283l-1.51.23a1.157 1.157 0 0 1-1.325-1.143V16.774c0-.705.628-1.245 1.325-1.141z"
    ></path>
    <path
      fill="#FFFF86"
      d="m29.398 15.236-7.617-1.154a1.152 1.152 0 0 0-1.325 1.138v17.57c0 .704.628 1.244 1.325 1.138l7.617-1.15c.563-.084.98-.57.98-1.139V16.377c0-.57-.417-1.055-.98-1.141m-3.983 16.325a1.075 1.075 0 0 1-1.078-1.078 1.077 1.077 0 1 1 1.078 1.078"
    ></path>
  </svg>
);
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

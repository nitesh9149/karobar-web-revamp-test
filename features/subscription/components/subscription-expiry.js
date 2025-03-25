import { Button } from "@/components/ui/button";
import { HeadingLg } from "@/components/ui/typography";
import Image from "next/image";
import { LogoutAlertDialog } from "@/components/logout-alert-dialog";
import { LogoutIcon } from "@/components/icons";
import { useRouter } from "next/router";
import Cookies from "js-cookie";
import { BUSINESS_IDX } from "@/data/constants";
import { useTranslation } from "next-i18next";

function SubscriptionExpiry() {
  const router = useRouter();
  const { t } = useTranslation();

  return (
    <article className="md:p-12 md:border md:border-soft rounded-4 w-full max-w-[550px] bg-background mx-auto">
      <figure className="mx-auto relative size-[150px]">
        <Image
          fill
          alt="Subscription Expiry Illustration"
          src="/img/subscription-expiry.png"
          className="object-contain"
        />
      </figure>
      <HeadingLg className="mt-10 text-center">
        {t("businessUpgradeNeeded")}
      </HeadingLg>

      <div className="space-y-4 text-default-secondary mt-4 mb-6">
        <p>{t("cannotAccessBusinessForFollowingReasons")}:</p>
        <ol className="space-y-2.5 list-decimal list-inside">
          <li>
            The business subscription has expired, and you need to ask the admin
            to renew it .
          </li>
          <li>
            Alternatively, the business is currently on the Gold plan, but the
            Karobar web version requires a Diamond plan, so you need to request
            the admin to upgrade.
          </li>
          <li>
            Lastly, the web version trial has expired, and the business admin
            needs to upgrade to a paid web version plan.
          </li>
        </ol>
      </div>

      {/* <BodyMd as="p" className="mt-3 mb-6 text-default-secondary">
        Your current business subscription has been expired. Please ask the
        business admin to renew its subscription to keep using the app.
      </BodyMd> */}
      <div className="flex flex-col gap-4">
        <Button
          iconStart={SwitchBusinessIcon}
          onClick={() => {
            Cookies.remove(BUSINESS_IDX);
            router.replace("/choose-account");
          }}
        >
          {t("switchBusiness")}
        </Button>

        <LogoutAlertDialog>
          <Button iconStart={LogoutIcon} intent="plainError">
            {t("logOut")}
          </Button>
        </LogoutAlertDialog>
      </div>
    </article>
  );
}
export { SubscriptionExpiry };

const SwitchBusinessIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="16"
    height="16"
    fill="none"
    viewBox="0 0 16 16"
  >
    <path
      fill="currentColor"
      stroke="currentColor"
      strokeWidth="0.167"
      d="M9.402 10.988a.48.48 0 0 1-.01.313.4.4 0 0 1-.21.225m.22-.538-.256.463m.256-.463v-.003a1.2 1.2 0 0 1-.053-.228 2 2 0 0 1-.015-.24q0-.774.534-1.312.482-.484 1.148-.533l-.14.14a.39.39 0 0 0-.112.283.386.386 0 0 0 .395.394c.11 0 .207-.036.282-.112l.831-.83a.39.39 0 0 0 0-.565l-.83-.831a.39.39 0 0 0-.283-.112.386.386 0 0 0-.395.395q0 .167.112.282l.149.149a2.52 2.52 0 0 0-1.73.772 2.58 2.58 0 0 0-.767 1.88q0 .197.029.395t.095.388m.75-.312-.67.287m.45.25v.001l-.036-.075m.037.075-.037-.075m.037.075a.372.372 0 0 1-.531-.226m.494.15a.29.29 0 0 1-.415-.175m-.08.025.001.002.08-.027m-.08.025v-.002l.08-.023m4.42-1.8a.4.4 0 0 0-.21.224.48.48 0 0 0-.01.314l.255-.463m-.036-.075h.001l.035.075m-.036-.075.036.075m-.036-.075a.372.372 0 0 1 .531.225m-.495-.15a.29.29 0 0 1 .416.176m.079-.026v-.002l-.08.028m.08-.026v.002l-.08.024m.08-.026-.08.026m-2.435 3.33h-.056l.056.056.027.027.115-.003-.08-.08zm0-.695-.056.056h.056l.063-.001.088-.088-.123.005z"
    ></path>
    <path
      fill="currentColor"
      fillRule="evenodd"
      d="M2.077 13.233a.71.71 0 0 0 .524.211H7v-1.472H3.337V9.028H7V7.556H2.638l.442-2.209h8.612l.197.986h1.502l-.374-1.869a.73.73 0 0 0-.258-.423.7.7 0 0 0-.46-.166H2.472a.7.7 0 0 0-.46.166.73.73 0 0 0-.257.423l-.737 3.68q-.074.351.148.617a.7.7 0 0 0 .57.267h.129v3.68q0 .313.212.525m0-10.306a.71.71 0 0 0 .524.212h9.57q.312 0 .524-.212a.71.71 0 0 0 .212-.524.71.71 0 0 0-.212-.525.71.71 0 0 0-.524-.211H2.6a.71.71 0 0 0-.524.211.71.71 0 0 0-.212.525q0 .312.212.524"
      clipRule="evenodd"
    ></path>
  </svg>
);

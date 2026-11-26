import Link from "next/link";
import { cn, isCurrentBusinessArchived } from "@/utils";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { HeadingLg } from "@/components/ui/typography";
import { GoBackButton } from "@/components/ui/go-back-button";
import { useRouter } from "next/router";
import { useBusinessStore } from "@/stores/business";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import { useTranslation } from "next-i18next";
import { useUserCountry } from "@/hooks/use-user-country";
import { PercentIcon } from "@/components/icons";
import { useRemoteFeatureEnabled } from "@/hooks/use-remote-feature-flag";

const SIDEBAR_WIDTH = 260;

function Sidebar() {
  const { t } = useTranslation();
  const { pathname } = useRouter();
  const business = useBusinessStore((state) => state.business);
  const role = useBusinessStore((state) => state.role);
  const [activeHref, setActiveHref] = useState(pathname);

  const userCountry = useUserCountry();

  function updateActiveHref(href, isExpandable) {
    setActiveHref((prevHref) => {
      if (isExpandable) return prevHref === href ? null : href;
      return href;
    });
  }

  useEffect(() => {
    if (pathname) {
      setActiveHref(pathname);
    }
  }, [pathname]);

  const isPermissionEditInvoiceSettings = useStaffPermissionCheck(
    "edit_invoice_settings",
  );

  const isPermissionEditItemSettings =
    useStaffPermissionCheck("edit_item_settings");

  const isPermissionEditPartySettings = useStaffPermissionCheck(
    "edit_party_settings",
  );

  const isPermissionEditTransactionSettings = useStaffPermissionCheck(
    "edit_transaction_settings",
  );

  const isShowFeatureSettings =
    isPermissionEditInvoiceSettings ||
    isPermissionEditItemSettings ||
    isPermissionEditPartySettings ||
    isPermissionEditTransactionSettings;

  // tax rates only exist for item-wise tax, which the remote config gates
  const isItemWiseTaxRemoteEnabled = useRemoteFeatureEnabled("item_wise_tax");

  return (
    <aside
      className="min-h-0 overflow-y-auto scrollbar-thin scrollbar-track-track md:block hidden flex-shrink-0 bg-background px-[18px] py-6"
      style={{ width: SIDEBAR_WIDTH }}
    >
      <div className="flex mb-6 gap-2 items-center ">
        <GoBackButton />
        <HeadingLg>{t("settings")}</HeadingLg>
      </div>
      <ul className="flex flex-col gap-1.5">
        {getSettingLinks(business, userCountry, {
          isPermissionEditInvoiceSettings: isPermissionEditInvoiceSettings,
          isPermissionEditItemSettings: isPermissionEditItemSettings,
          isPermissionEditPartySettings: isPermissionEditPartySettings,
          isPermissionEditTransactionSettings:
            isPermissionEditTransactionSettings,
          isShowFeatureSettings: isShowFeatureSettings,
          isAdmin: role === "admin",
          isItemWiseTaxRemoteEnabled,
        }).map((props) =>
          props ? (
            <SettingSidebarItem
              key={props.title}
              activeHref={activeHref}
              updateActiveHref={updateActiveHref}
              {...props}
            />
          ) : null,
        )}
      </ul>
    </aside>
  );
}

function SettingSidebarItem({
  href,
  title,
  Icon,
  categories,
  activeHref,
  updateActiveHref,
}) {
  const { t } = useTranslation();
  const isExpandable = !!categories?.length;
  const findFirstHref =
    isExpandable && categories.find((category) => category?.href)?.href;

  const isActive = isExpandable
    ? categories.map((category) => category?.href).includes(activeHref)
    : href === activeHref;

  const appropriateHref = isExpandable ? findFirstHref : href;

  return (
    <li key={href}>
      <Link
        className={cn(
          "flex font-normal hover:bg-surface text-default-secondary items-center gap-x-3 rounded-4 px-4 py-2.5",
          isActive && "bg-surface text-default font-medium",
        )}
        href={appropriateHref}
        onClick={() => updateActiveHref(appropriateHref, isExpandable)}
      >
        {Icon && (
          <span
            aria-hidden
            className={cn(isActive ? "text-icon-active" : "text-icon-icon")}
          >
            <Icon useFill={isActive} />
          </span>
        )}

        {t(title)}
        {isExpandable && (
          <span
            className={cn(
              "text-default-secondary transition ml-auto",
              isActive && "rotate-90",
            )}
          >
            <svg
              aria-hidden
              focusable={false}
              xmlns="http://www.w3.org/2000/svg"
              width="18"
              height="18"
              fill="none"
              viewBox="0 0 18 18"
            >
              <mask
                id="mask0_3066_29440"
                style={{ maskType: "alpha" }}
                width="18"
                height="18"
                x="0"
                y="0"
                maskUnits="userSpaceOnUse"
              >
                <path fill="#D9D9D9" d="M0 0H18V18H0z"></path>
              </mask>
              <g mask="url(#mask0_3066_29440)">
                <path
                  fill="currentColor"
                  d="M9.45 9L6.525 6.075a.711.711 0 01-.206-.525c0-.212.069-.387.206-.525a.711.711 0 01.525-.206c.213 0 .388.069.525.206l3.45 3.45a.659.659 0 01.16.244.831.831 0 01.046.281c0 .1-.015.194-.046.281a.659.659 0 01-.16.244l-3.45 3.45a.711.711 0 01-.525.206.711.711 0 01-.525-.206.711.711 0 01-.206-.525c0-.212.069-.387.206-.525L9.45 9z"
                ></path>
              </g>
            </svg>
          </span>
        )}
      </Link>
      <AnimatePresence>
        {isExpandable && isActive && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{
              height: "auto",
              opacity: 1,
              transition: {
                duration: 0.2,
                opacity: {
                  delay: 0.1,
                },
              },
            }}
            exit={{
              height: 0,
              opacity: 0,
              transition: {
                delay: 0.1,
                duration: 0.2,
                opacity: {
                  duration: 0.2,
                },
              },
            }}
          >
            <ul className="pt-2.5 flex flex-col gap-y-1.5">
              {categories.map((category) => {
                const isActive = category?.href === activeHref;

                return category ? (
                  <li key={category.href}>
                    <Link
                      className={cn(
                        "block py-2.5 pr-4 hover:text-default  pl-[47px] rounded-4 text-default-secondary font-normal text-16",
                        isActive && "text-default font-medium",
                      )}
                      href={category.href}
                      onClick={() => updateActiveHref(category.href)}
                    >
                      {t(category.title)}
                    </Link>
                  </li>
                ) : null;
              })}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
}

const getSettingLinks = (business, userCountry, permission) => {
  const isPersonalFinance = business.isPersonalFinance;

  const availablePaymentMethods = userCountry?.availablePaymentMethods;

  const hasAnyPaymentMethod =
    availablePaymentMethods && availablePaymentMethods.length > 0;

  return [
    {
      Icon({ useFill }) {
        return useFill ? (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="18"
            height="18"
            fill="none"
            viewBox="0 0 18 18"
          >
            <mask
              id="mask0_3045_101677"
              style={{ maskType: "alpha" }}
              width="18"
              height="18"
              x="0"
              y="0"
              maskUnits="userSpaceOnUse"
            >
              <path fill="#D9D9D9" d="M0 0H18V18H0z"></path>
            </mask>
            <g mask="url(#mask0_3045_101677)">
              <path
                fill="currentColor"
                d="M7.594 16.5a.7.7 0 01-.488-.188.748.748 0 01-.243-.468L6.638 14.1a2.847 2.847 0 01-.46-.225 6.181 6.181 0 01-.422-.281l-1.631.675a.738.738 0 01-.937-.3L1.8 11.55a.705.705 0 01-.094-.525.72.72 0 01.282-.45l1.406-1.069a1.79 1.79 0 01-.019-.253v-.506c0-.081.006-.166.019-.253L1.988 7.425a.72.72 0 01-.282-.45.705.705 0 01.094-.525l1.388-2.419a.738.738 0 01.937-.3l1.631.675c.138-.1.282-.193.432-.281.15-.088.3-.163.45-.225l.225-1.744a.747.747 0 01.243-.469.7.7 0 01.488-.187h2.812a.7.7 0 01.488.188.747.747 0 01.243.468l.226 1.744c.162.063.315.137.459.225.144.088.284.181.422.281l1.631-.675a.738.738 0 01.938.3L16.2 6.45c.1.162.131.337.094.525a.72.72 0 01-.282.45l-1.406 1.069c.013.087.019.172.019.253v.506a.92.92 0 01-.037.253l1.406 1.069a.72.72 0 01.281.45.705.705 0 01-.094.525l-1.387 2.4a.78.78 0 01-.422.338.718.718 0 01-.534-.02l-1.594-.674c-.138.1-.281.194-.431.281-.15.088-.3.162-.45.225l-.226 1.744a.747.747 0 01-.243.469.7.7 0 01-.488.187H7.594zm1.444-4.875a2.53 2.53 0 001.856-.769A2.53 2.53 0 0011.662 9a2.53 2.53 0 00-.768-1.856 2.53 2.53 0 00-1.856-.769c-.738 0-1.36.256-1.866.769A2.545 2.545 0 006.412 9c0 .725.254 1.344.76 1.856.506.513 1.128.769 1.866.769z"
              ></path>
            </g>
          </svg>
        ) : (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="18"
            height="18"
            fill="none"
            viewBox="0 0 18 18"
          >
            <mask
              id="mask0_3045_95452"
              style={{ maskType: "alpha" }}
              width="18"
              height="18"
              x="0"
              y="0"
              maskUnits="userSpaceOnUse"
            >
              <path fill="#D9D9D9" d="M0 0H18V18H0z"></path>
            </mask>
            <g mask="url(#mask0_3045_95452)">
              <path
                fill="currentColor"
                d="M7.594 16.5a.7.7 0 01-.488-.188.748.748 0 01-.243-.468L6.638 14.1a2.847 2.847 0 01-.46-.225 6.181 6.181 0 01-.422-.281l-1.631.675a.738.738 0 01-.937-.3L1.8 11.55a.705.705 0 01-.094-.525.72.72 0 01.282-.45l1.406-1.069a1.79 1.79 0 01-.019-.253v-.506c0-.081.006-.166.019-.253L1.988 7.425a.72.72 0 01-.282-.45.705.705 0 01.094-.525l1.388-2.419a.738.738 0 01.937-.3l1.631.675c.138-.1.282-.193.432-.281.15-.088.3-.163.45-.225l.225-1.744a.747.747 0 01.243-.469.7.7 0 01.488-.187h2.812a.7.7 0 01.488.188.747.747 0 01.243.468l.226 1.744c.162.063.315.137.459.225.144.088.284.181.422.281l1.631-.675a.738.738 0 01.938.3L16.2 6.45c.1.162.131.337.094.525a.72.72 0 01-.282.45l-1.406 1.069c.013.087.019.172.019.253v.506a.92.92 0 01-.037.253l1.406 1.069a.72.72 0 01.281.45.705.705 0 01-.094.525l-1.387 2.4a.78.78 0 01-.422.338.718.718 0 01-.534-.02l-1.594-.674c-.138.1-.281.194-.431.281-.15.088-.3.162-.45.225l-.226 1.744a.747.747 0 01-.243.469.7.7 0 01-.488.187H7.594zM8.25 15h1.481l.263-1.988c.387-.1.747-.246 1.078-.44.331-.194.634-.428.91-.703l1.856.768.73-1.274-1.612-1.22c.063-.174.107-.359.132-.552a4.61 4.61 0 000-1.182 2.647 2.647 0 00-.132-.553l1.613-1.218-.732-1.276-1.856.788a4.167 4.167 0 00-.91-.722 4.204 4.204 0 00-1.077-.44L9.75 3H8.269l-.263 1.987c-.387.1-.747.247-1.078.441a4.482 4.482 0 00-.91.703l-1.855-.769-.732 1.276 1.613 1.2a3.052 3.052 0 00-.131.562 4.545 4.545 0 000 1.181c.025.188.068.375.13.563l-1.612 1.219.732 1.274 1.856-.787c.275.287.578.528.91.722.33.194.69.34 1.077.44L8.25 15zm.788-3.375a2.53 2.53 0 001.856-.769A2.53 2.53 0 0011.662 9a2.53 2.53 0 00-.768-1.856 2.53 2.53 0 00-1.856-.769c-.738 0-1.36.256-1.866.769A2.545 2.545 0 006.412 9c0 .725.254 1.344.76 1.856.506.513 1.128.769 1.866.769z"
              ></path>
            </g>
          </svg>
        );
      },
      title: "general",
      href: "/settings/general-settings",
    },
    {
      Icon({ useFill }) {
        return useFill ? (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="18"
            height="18"
            fill="none"
            viewBox="0 0 18 18"
          >
            <mask
              id="mask0_3045_95460"
              style={{ maskType: "alpha" }}
              width="18"
              height="18"
              x="0"
              y="0"
              maskUnits="userSpaceOnUse"
            >
              <path fill="#D9D9D9" d="M0 0H18V18H0z"></path>
            </mask>
            <g mask="url(#mask0_3045_95460)">
              <path
                fill="currentColor"
                d="M9 9a2.889 2.889 0 01-2.119-.881A2.889 2.889 0 016 6c0-.825.294-1.531.881-2.119A2.889 2.889 0 019 3c.825 0 1.531.294 2.119.881C11.706 4.47 12 5.175 12 6c0 .825-.294 1.531-.881 2.119A2.889 2.889 0 019 9zm-6 4.5v-.6c0-.425.11-.816.328-1.172.219-.356.51-.628.872-.816a11.138 11.138 0 012.362-.871 10.32 10.32 0 014.875 0c.8.193 1.588.484 2.363.871.362.188.653.46.872.816.219.356.328.747.328 1.172v.6c0 .412-.147.766-.44 1.06-.294.293-.648.44-1.06.44h-9c-.412 0-.766-.147-1.06-.44A1.445 1.445 0 013 13.5z"
              ></path>
            </g>
          </svg>
        ) : (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="18"
            height="18"
            fill="none"
            viewBox="0 0 18 18"
          >
            <mask
              id="mask0_3045_86965"
              style={{ maskType: "alpha" }}
              width="18"
              height="18"
              x="0"
              y="0"
              maskUnits="userSpaceOnUse"
            >
              <path fill="#D9D9D9" d="M0 0H18V18H0z"></path>
            </mask>
            <g mask="url(#mask0_3045_86965)">
              <path
                fill="currentColor"
                d="M9 9a2.889 2.889 0 01-2.119-.881A2.889 2.889 0 016 6c0-.825.294-1.531.881-2.119A2.889 2.889 0 019 3c.825 0 1.531.294 2.119.881C11.706 4.47 12 5.175 12 6c0 .825-.294 1.531-.881 2.119A2.889 2.889 0 019 9zm-6 4.5v-.6c0-.425.11-.816.328-1.172.219-.356.51-.628.872-.816a11.138 11.138 0 012.362-.871 10.32 10.32 0 014.875 0c.8.193 1.588.484 2.363.871.362.188.653.46.872.816.219.356.328.747.328 1.172v.6c0 .412-.147.766-.44 1.06-.294.293-.648.44-1.06.44h-9c-.412 0-.766-.147-1.06-.44A1.445 1.445 0 013 13.5zm1.5 0h9v-.6a.73.73 0 00-.375-.638 9.78 9.78 0 00-2.044-.759 8.703 8.703 0 00-4.162 0 9.78 9.78 0 00-2.044.76.73.73 0 00-.375.637v.6zm4.5-6c.412 0 .766-.147 1.06-.44.293-.294.44-.647.44-1.06 0-.412-.147-.766-.44-1.06A1.444 1.444 0 009 4.5c-.412 0-.766.147-1.06.44-.293.294-.44.647-.44 1.06 0 .412.147.766.44 1.06.294.293.647.44 1.06.44z"
              ></path>
            </g>
          </svg>
        );
      },
      title: "myAccount",
      href: "/settings/my-account",
    },

    isCurrentBusinessArchived()
      ? null
      : {
          Icon({ useFill }) {
            return useFill ? (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="18"
                height="18"
                fill="none"
                viewBox="0 0 18 18"
              >
                <mask
                  id="mask0_3045_87079"
                  style={{ maskType: "alpha" }}
                  width="18"
                  height="18"
                  x="0"
                  y="0"
                  maskUnits="userSpaceOnUse"
                >
                  <path fill="#D9D9D9" d="M0 0H18V18H0z"></path>
                </mask>
                <g mask="url(#mask0_3045_87079)">
                  <path
                    fill="currentColor"
                    d="M3.769 15.75c-.413 0-.766-.147-1.06-.44a1.445 1.445 0 01-.44-1.06V8.287c-.288-.262-.51-.6-.666-1.012-.156-.413-.16-.863-.01-1.35l.788-2.55c.1-.325.278-.594.534-.806.257-.213.554-.319.891-.319h10.425c.338 0 .631.103.881.31.25.206.432.478.544.815l.788 2.55c.15.487.146.931-.01 1.331-.156.4-.378.744-.665 1.031v5.963c0 .412-.147.766-.441 1.06-.294.293-.647.44-1.06.44h-10.5zm6.9-8.25c.337 0 .593-.116.768-.347.175-.231.244-.49.207-.778L11.23 3.75H9.77v2.775c0 .262.087.49.262.684.175.194.388.291.638.291zm-3.375 0a.92.92 0 00.703-.29.969.969 0 00.272-.685V3.75H6.806l-.412 2.625a.95.95 0 00.196.787.862.862 0 00.704.338zm-3.338 0a.825.825 0 00.59-.244c.17-.162.273-.369.31-.619L5.27 3.75H3.806l-.75 2.513c-.075.25-.034.518.122.806.156.287.416.431.778.431zm10.125 0c.363 0 .625-.144.788-.431.162-.288.2-.556.112-.806l-.787-2.513h-1.425l.412 2.888c.038.25.14.456.31.618a.825.825 0 00.59.244z"
                  ></path>
                </g>
              </svg>
            ) : (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="18"
                height="18"
                fill="none"
                viewBox="0 0 18 18"
              >
                <mask
                  id="mask0_3045_86975"
                  style={{ maskType: "alpha" }}
                  width="18"
                  height="18"
                  x="0"
                  y="0"
                  maskUnits="userSpaceOnUse"
                >
                  <path fill="#D9D9D9" d="M0 0H18V18H0z"></path>
                </mask>
                <g mask="url(#mask0_3045_86975)">
                  <path
                    fill="currentColor"
                    d="M3.769 15.75c-.413 0-.766-.147-1.06-.44a1.445 1.445 0 01-.44-1.06V8.287c-.288-.262-.51-.6-.666-1.012-.156-.413-.16-.863-.01-1.35l.788-2.55c.1-.325.278-.594.534-.806.257-.213.554-.319.891-.319h10.425c.338 0 .631.103.881.31.25.206.432.478.544.815l.788 2.55c.15.487.146.931-.01 1.331-.156.4-.378.744-.665 1.031v5.963c0 .412-.147.766-.441 1.06-.294.293-.647.44-1.06.44h-10.5zm6.9-8.25c.337 0 .593-.116.768-.347.175-.231.244-.49.207-.778L11.23 3.75H9.77v2.775c0 .262.087.49.262.684.175.194.388.291.638.291zm-3.375 0a.92.92 0 00.703-.29.969.969 0 00.272-.685V3.75H6.806l-.412 2.625a.95.95 0 00.196.787.862.862 0 00.704.338zm-3.338 0a.825.825 0 00.59-.244c.17-.162.273-.369.31-.619L5.27 3.75H3.806l-.75 2.513c-.075.25-.034.518.122.806.156.287.416.431.778.431zm10.125 0c.363 0 .625-.144.788-.431.162-.288.2-.556.112-.806l-.787-2.513h-1.425l.412 2.888c.038.25.14.456.31.618a.825.825 0 00.59.244zM3.77 14.25h10.5V8.963a.452.452 0 01-.122.037h-.066c-.337 0-.634-.056-.89-.169a2.531 2.531 0 01-.76-.543c-.225.224-.481.4-.769.524a2.28 2.28 0 01-.918.188 2.393 2.393 0 01-1.725-.713c-.213.225-.46.4-.741.525a2.214 2.214 0 01-.91.188 2.49 2.49 0 01-.984-.188 2.443 2.443 0 01-.778-.524c-.262.262-.522.446-.778.553-.256.106-.547.159-.872.159h-.084a.19.19 0 01-.103-.037v5.287z"
                  ></path>
                </g>
              </svg>
            );
          },
          title: isPersonalFinance ? "personalProfile" : "businessProfile",
          href: "/settings/business-profile",
        },
    !permission?.isAdmin || !hasAnyPaymentMethod
      ? null
      : {
          Icon({ useFill }) {
            return useFill ? (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="18"
                height="18"
                fill="none"
                viewBox="0 0 18 18"
              >
                <path
                  fill="currentColor"
                  d="M3 14.25h12H3zm0-10.5V12h12V3.75l-3 3-3-3-3 3-3-3z"
                ></path>
                <path
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.5"
                  d="M3 14.25h12M3 3.75V12h12V3.75l-3 3-3-3-3 3-3-3z"
                ></path>
              </svg>
            ) : (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="18"
                height="18"
                fill="none"
                viewBox="0 0 18 18"
              >
                <path
                  fill="var(--neutral-1)"
                  d="M3 14.25h12H3zm0-10.5V12h12V3.75l-3 3-3-3-3 3-3-3z"
                ></path>
                <path
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.5"
                  d="M3 14.25h12M3 3.75V12h12V3.75l-3 3-3-3-3 3-3-3z"
                ></path>
              </svg>
            );
          },
          title: "subscription",
          href: "/settings/subscription",
        },
    !permission?.isShowFeatureSettings || isCurrentBusinessArchived()
      ? null
      : {
          Icon({ useFill }) {
            return useFill ? (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="18"
                height="18"
                fill="none"
                viewBox="0 0 18 18"
              >
                <mask
                  id="mask0_3045_99014"
                  style={{ maskType: "alpha" }}
                  width="18"
                  height="18"
                  x="0"
                  y="0"
                  maskUnits="userSpaceOnUse"
                >
                  <path fill="#D9D9D9" d="M0 0H18V18H0z"></path>
                </mask>
                <g mask="url(#mask0_3045_99014)">
                  <path
                    fill="currentColor"
                    d="M4.162 7.875a5.315 5.315 0 01-.422-.197 3.264 3.264 0 01-.403-.253l-.543.169a.753.753 0 01-.844-.319l-.15-.263a.735.735 0 01-.094-.487.66.66 0 01.244-.431l.412-.357a3.202 3.202 0 010-.974l-.412-.357a.654.654 0 01-.244-.422.715.715 0 01.094-.478l.169-.281a.759.759 0 01.356-.3.67.67 0 01.469-.019l.543.169c.138-.1.272-.184.403-.253.132-.069.272-.135.422-.197l.113-.544a.718.718 0 01.712-.581h.3c.175 0 .328.056.46.169A.762.762 0 016 2.1l.112.525c.15.063.291.128.422.197s.266.153.403.253l.544-.169a.753.753 0 01.844.319l.15.263c.087.15.119.312.094.487a.66.66 0 01-.244.431l-.413.357a3.202 3.202 0 010 .974l.413.357a.654.654 0 01.244.422.715.715 0 01-.094.478l-.169.281a.759.759 0 01-.356.3.67.67 0 01-.469.019l-.544-.169c-.137.1-.272.184-.403.253a5.315 5.315 0 01-.422.197L6 8.419A.719.719 0 015.287 9h-.3a.684.684 0 01-.459-.169.762.762 0 01-.253-.431l-.113-.525zm.975-1.125c.413 0 .766-.147 1.06-.44.293-.294.44-.647.44-1.06 0-.412-.147-.766-.44-1.06a1.444 1.444 0 00-1.06-.44c-.412 0-.765.147-1.059.44-.294.294-.44.647-.44 1.06 0 .412.146.766.44 1.06.294.293.647.44 1.06.44zm5.625 8.925a3.404 3.404 0 01-.59-.272 4.765 4.765 0 01-.535-.366l-.712.225c-.225.075-.45.072-.675-.009a.98.98 0 01-.525-.44l-.206-.357a1.009 1.009 0 01-.132-.684.98.98 0 01.338-.61l.562-.487a6.108 6.108 0 010-1.35l-.562-.506a.975.975 0 01-.338-.6.99.99 0 01.132-.675l.206-.357a.98.98 0 01.525-.44c.225-.081.45-.085.675-.01l.712.226c.175-.138.353-.26.535-.366.181-.106.378-.197.59-.272l.17-.769a.999.999 0 01.993-.806h.45a.999.999 0 01.994.806l.168.769c.213.075.41.166.591.272.181.106.36.228.534.366l.713-.225c.225-.075.45-.072.675.009a.98.98 0 01.525.44l.206.357c.125.212.169.44.131.684a.98.98 0 01-.337.61l-.563.487a6.108 6.108 0 010 1.35l.563.506c.187.163.3.363.337.6a.99.99 0 01-.13.675l-.207.357a.98.98 0 01-.525.44c-.225.081-.45.085-.675.01l-.713-.226c-.175.138-.353.26-.534.366a3.405 3.405 0 01-.59.272l-.17.769a.999.999 0 01-.993.806h-.45a.999.999 0 01-.994-.806l-.169-.769zm1.388-1.425a2.17 2.17 0 001.594-.656A2.17 2.17 0 0014.4 12a2.17 2.17 0 00-.656-1.594 2.17 2.17 0 00-1.594-.656 2.17 2.17 0 00-1.594.656A2.17 2.17 0 009.9 12c0 .625.219 1.156.656 1.594a2.17 2.17 0 001.594.656z"
                  ></path>
                </g>
              </svg>
            ) : (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="18"
                height="18"
                fill="none"
                viewBox="0 0 18 18"
              >
                <mask
                  id="mask0_3045_100920"
                  style={{ maskType: "alpha" }}
                  width="18"
                  height="18"
                  x="0"
                  y="0"
                  maskUnits="userSpaceOnUse"
                >
                  <path fill="#D9D9D9" d="M0 0H18V18H0z"></path>
                </mask>
                <g mask="url(#mask0_3045_100920)">
                  <path
                    fill="currentColor"
                    d="M4.163 7.875a5.315 5.315 0 01-.422-.197 3.264 3.264 0 01-.403-.253l-.544.169a.753.753 0 01-.844-.319l-.15-.263a.735.735 0 01-.094-.487.66.66 0 01.244-.431l.413-.357a3.202 3.202 0 010-.974l-.413-.357a.654.654 0 01-.244-.422.715.715 0 01.094-.478l.169-.281a.759.759 0 01.356-.3.67.67 0 01.469-.019l.544.169c.137-.1.271-.184.403-.253.131-.069.272-.135.422-.197l.112-.544a.718.718 0 01.713-.581h.3c.175 0 .328.056.459.169A.762.762 0 016 2.1l.113.525c.15.063.29.128.421.197.132.069.266.153.404.253l.543-.169a.753.753 0 01.844.319l.15.263c.088.15.119.312.094.487a.66.66 0 01-.244.431l-.412.357a3.202 3.202 0 010 .974l.412.357a.654.654 0 01.244.422.715.715 0 01-.094.478l-.169.281a.759.759 0 01-.356.3.67.67 0 01-.469.019l-.543-.169c-.138.1-.272.184-.404.253a5.315 5.315 0 01-.421.197L6 8.419A.719.719 0 015.288 9h-.3a.684.684 0 01-.46-.169.762.762 0 01-.253-.431l-.112-.525zm.975-1.125c.412 0 .765-.147 1.059-.44.294-.294.44-.647.44-1.06 0-.412-.146-.766-.44-1.06a1.444 1.444 0 00-1.06-.44c-.412 0-.765.147-1.059.44-.294.294-.44.647-.44 1.06 0 .412.146.766.44 1.06.294.293.647.44 1.06.44zm5.625 8.925a3.4 3.4 0 01-.591-.272 4.76 4.76 0 01-.534-.366l-.713.225c-.225.075-.45.072-.675-.009a.98.98 0 01-.525-.44l-.206-.357a1.009 1.009 0 01-.131-.684.98.98 0 01.337-.61l.563-.487a6.108 6.108 0 010-1.35l-.563-.506a.975.975 0 01-.337-.6.99.99 0 01.13-.675l.207-.357a.98.98 0 01.525-.44c.225-.081.45-.085.675-.01l.713.226c.175-.138.353-.26.534-.366.181-.106.378-.197.59-.272l.17-.769a1 1 0 01.993-.806h.45a.999.999 0 01.994.806l.169.769c.212.075.409.166.59.272.181.106.36.228.535.366l.712-.225c.225-.075.45-.072.675.009a.98.98 0 01.525.44l.206.357c.125.212.17.44.132.684a.98.98 0 01-.338.61l-.562.487a6.108 6.108 0 010 1.35l.562.506c.188.163.3.363.338.6a.99.99 0 01-.132.675l-.206.357a.98.98 0 01-.525.44c-.225.081-.45.085-.675.01l-.712-.226a4.76 4.76 0 01-.535.366 3.4 3.4 0 01-.59.272l-.17.769a.999.999 0 01-.993.806h-.45a.999.999 0 01-.994-.806l-.168-.769zm1.387-1.425a2.17 2.17 0 001.594-.656A2.17 2.17 0 0014.4 12a2.17 2.17 0 00-.656-1.594 2.17 2.17 0 00-1.594-.656 2.17 2.17 0 00-1.594.656A2.17 2.17 0 009.9 12c0 .625.219 1.156.656 1.594a2.17 2.17 0 001.594.656z"
                  ></path>
                </g>
              </svg>
            );
          },
          title: "featureSettings",
          categories: [
            !permission?.isPermissionEditPartySettings
              ? null
              : {
                  title: "parties",
                  href: "/settings/feature-settings/parties",
                },
            isPersonalFinance || !permission?.isPermissionEditItemSettings
              ? null
              : {
                  title: "inventory",
                  href: "/settings/feature-settings/inventory",
                },
            !permission?.isPermissionEditTransactionSettings
              ? null
              : {
                  title: "transactions",
                  href: "/settings/feature-settings/transactions",
                },

            isPersonalFinance || !permission?.isPermissionEditInvoiceSettings
              ? null
              : {
                  title: "invoicePrint",
                  href: "/settings/feature-settings/invoice-print",
                },
          ],
        },
    // taxes are admin only and need the item_wise_tax remote flag; callers that
    // pass no permissions only collect the settings hrefs, so the link stays in
    // their list
    isCurrentBusinessArchived() ||
    (permission &&
      (!permission.isAdmin || !permission.isItemWiseTaxRemoteEnabled))
      ? null
      : {
          Icon: PercentIcon,
          title: "taxes",
          href: "/settings/taxes",
        },
  ];
};

function collectAllHrefs(links) {
  const collectedHrefs = [];

  function recursivelyCollectHrefs(links) {
    links.forEach((link) => {
      if (!link) return;
      if (link.href) {
        collectedHrefs.push(link.href);
      } else {
        recursivelyCollectHrefs(link.categories);
      }
    });
  }

  recursivelyCollectHrefs(links);

  return collectedHrefs;
}

export { Sidebar, collectAllHrefs, getSettingLinks };

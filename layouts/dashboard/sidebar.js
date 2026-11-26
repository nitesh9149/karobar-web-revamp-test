import Link from "next/link";
import {
  DoubleChevronLeftIcon,
  MenuIcon,
  ReferGiftIcon,
  ReferGiftIconWhite,
} from "@/components/icons";
import VisuallyHidden from "@/components/ui/visually-hidden";
import {
  DarkAndClassicModeImage,
  LightModeImage,
} from "@/components/image-mode";
import { AccountSwitch } from "@/components/account-switch";
import { collectAllHrefs, getSettingLinks } from "../settings/sidebar";
import { useRouter } from "next/router";
import { cn, isCurrentBusinessArchived } from "@/utils";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { useBusinessStore } from "@/stores/business";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import { useShallow } from "zustand/react/shallow";
import { useTranslation } from "next-i18next";
import RegionImage from "@/components/region-image";
import { region } from "@/config/region";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContentBase,
  AlertDialogContentBasic,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { useUserStore } from "@/stores/user";
import { useFirebaseRemoteConfigCountryWise } from "@/hooks/use-firestore";
import useFeatureWiseAppVersionChecker from "@/hooks/use-feature-wise-app-version-checker";
import { useDeliveryNoteEnabled } from "@/hooks/use-delivery-note-enabled";
import { useSalesPurchaseOrderEnabled } from "@/hooks/use-sales-purchase-order-enabled";
import { useRemoteFeatureEnabled } from "@/hooks/use-remote-feature-flag";
import { useInfiniteTransactions } from "@/features/transaction/queries-mutations";

const SIDEBAR_WIDTH = 260;
const SETTINGS_LABEL = "settings";

function SidebarLogo({ isSidebarOpen }) {
  return (
    <Link tabIndex={isSidebarOpen ? 0 : -1} href="/">
      <LightModeImage>
        <RegionImage
          height={24}
          width={132}
          src="logo-light.png"
          alt="Logo for karobar"
        />
      </LightModeImage>

      <DarkAndClassicModeImage>
        <RegionImage
          width={132}
          height={24}
          alt="Logo for karobar"
          src="logo-dark.png"
        />
      </DarkAndClassicModeImage>
    </Link>
  );
}

function Sidebar({
  closeSidebar,
  isOpen,
  handleToggleSidebar,
  text,
  className = "",
}) {
  const { t } = useTranslation();
  const { pathname } = useRouter();
  const sidebarOptions = useSidebarOptions();
  const [activeHref, setActiveHref] = useState(() => pathname);
  const business = useBusinessStore((state) => state.business);
  const [openReferAndEarnDialog, setOpenReferAndEarnDialog] = useState(false);
  const [openAppUpdateRequiredDialog, setOpenAppUpdateRequiredDialog] =
    useState(false);

  const settingHrefs = useMemo(
    () => collectAllHrefs(getSettingLinks(business)),
    [business],
  );

  function updateActiveHref(href, expandable) {
    // if the prev snaphshot for activeHref is same as currently provided
    // then set it to null
    // it allows to toggle the list
    // only allow to toggle if it is done by the element which is expandable
    setActiveHref((prevHref) => {
      if (expandable) return prevHref === href ? null : href;
      return href;
    });
  }

  useEffect(() => {
    if (pathname) {
      setActiveHref(pathname);
    }
  }, [pathname]);

  return (
    <>
      <MotionConfig
        transition={{
          duration: 0.4,
          type: "tween",
          ease: [0.77, 0, 0.175, 1],
        }}
      >
        {/* it helps to have that grow and shrink effect for main content */}
        <motion.div
          className="hidden md:block flex-shrink-0"
          initial={false}
          animate={{ width: isOpen ? SIDEBAR_WIDTH : 0 }}
        />

        {isOpen && (
          <div
            onClick={closeSidebar}
            className="z-20 md:hidden block  fixed inset-0 bg-overlay-overlay"
          />
        )}

        <motion.aside
          initial={false}
          animate={{ x: isOpen ? "0%" : "-100%" }}
          style={{ width: SIDEBAR_WIDTH }}
          className={cn(
            "text-white sidebar fixed z-20 inset-y-0 overflow-y-scroll scrollbar-thin scrollbar-track-transparent left-0 bg-sidebar-neutral-2 border-r border-border ",
            className,
          )}
        >
          {text}

          <div className="flex flex-col">
            <div className="flex items-center justify-between h-16 px-3 py-5">
              <SidebarLogo isSidebarOpen={isOpen} />
              <button
                tabIndex={isOpen ? 0 : -1}
                onClick={handleToggleSidebar}
                className="relative group text-sidebar-neutral-12"
              >
                <MenuIcon className="transition-opacity group-hover:opacity-0" />
                <DoubleChevronLeftIcon className="transition-opacity text-icon-active absolute inset-0 group-hover:opacity-100 opacity-0 " />
                <VisuallyHidden>Close Menu</VisuallyHidden>
              </button>{" "}
            </div>

            <div className="px-3 pt-4 w-full flex items-center justify-center">
              <AccountSwitch />
            </div>

            <div className="px-3 py-4">
              <ul className="flex-grow space-y-4">
                {sidebarOptions.map((option) => {
                  if (!option) return null;
                  const { title, categories } = option;
                  return (
                    <ul key={title}>
                      <li className="flex gap-2.5 flex-col">
                        <h2 className="px-4 py-2 text-sm text-sidebar-neutral-10">
                          {t(title)}
                        </h2>
                        <ul className="space-y-1.5">
                          {categories.map((option) =>
                            option ? (
                              <SideBarItem
                                key={option.title}
                                isSidebarOpen={isOpen}
                                settingHrefs={settingHrefs}
                                activeHref={activeHref}
                                closeSidebar={closeSidebar}
                                updateActiveHref={updateActiveHref}
                                level={1}
                                setOpenReferAndEarnDialog={
                                  setOpenReferAndEarnDialog
                                }
                                setOpenAppUpdateRequiredDialog={
                                  setOpenAppUpdateRequiredDialog
                                }
                                {...option}
                              />
                            ) : null,
                          )}
                        </ul>
                      </li>
                    </ul>
                  );
                })}
              </ul>
            </div>
          </div>
        </motion.aside>
      </MotionConfig>
      <ReferAndEarnDialog
        open={openReferAndEarnDialog}
        onOpenChange={setOpenReferAndEarnDialog}
      />
      <AppUpdateRequiredDialog
        open={openAppUpdateRequiredDialog}
        onOpenChange={setOpenAppUpdateRequiredDialog}
      />
    </>
  );
}

function SideBarItem({
  title,
  Icon,
  href,
  settingHrefs,
  categories,
  isSidebarOpen,
  level,
  activeHref,
  closeSidebar,
  updateActiveHref,
  setOpenReferAndEarnDialog,
  setOpenAppUpdateRequiredDialog,
}) {
  const { t } = useTranslation();
  const isExpandable = !!categories?.length;

  const itemHref = isExpandable
    ? categories.find((category) => Boolean(category?.href)).href
    : href;

  const isActive =
    (isExpandable &&
      categories.map((category) => category?.href).includes(activeHref)) ||
    href === activeHref ||
    (title === SETTINGS_LABEL && settingHrefs.includes(activeHref));

  useEffect(() => {
    if (title === SETTINGS_LABEL && settingHrefs.includes(activeHref)) {
      closeSidebar();
    }
  }, [activeHref, closeSidebar, settingHrefs, title]);

  const { updateRequiredForFeatures } = useFeatureWiseAppVersionChecker({
    features: ["bill_gallery", "notebook"],
  });

  const updateRequiredForBillGallery = updateRequiredForFeatures.billGallery;
  const updateRequiredForNotebook = updateRequiredForFeatures.notebook;

  return (
    <li className="flex flex-col text-16">
      <Link
        href={itemHref}
        tabIndex={isSidebarOpen ? 0 : -1}
        style={{
          paddingLeft: level === 1 ? "16px" : "48px",
        }}
        onClick={(e) => {
          if (title === "referAndEarn") {
            e.preventDefault();
            setOpenReferAndEarnDialog(true);
            return;
          }
          if (
            (updateRequiredForBillGallery &&
              itemHref?.startsWith("/business-tools/bill-gallery")) ||
            (updateRequiredForNotebook &&
              itemHref?.startsWith("/business-tools/notebook"))
          ) {
            e.preventDefault();
            setOpenAppUpdateRequiredDialog(true);
            return;
          }
          updateActiveHref(itemHref, isExpandable);
          if (title === SETTINGS_LABEL) {
            closeSidebar();
          }
        }}
        className={cn(
          "pr-4 flex items-center gap-x-3 py-2  rounded-3 text-sidebar-neutral-11 ",
          isActive
            ? level === 1
              ? "bg-sidebar-primary-9 font-medium text-white"
              : "text-sidebar-active-text font-medium hover:bg-sidebar-neutral-alpha-5"
            : "hover:bg-sidebar-neutral-alpha-5",
        )}
      >
        {Icon && <Icon useFill={isActive} />}
        <h2 className="leading-6">{t(title)}</h2>
        {isExpandable && (
          <span
            className={cn(
              "ml-auto  transition-transform",
              isActive && "rotate-90",
            )}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              fill="none"
              viewBox="0 0 24 24"
            >
              <g>
                <mask
                  id="mask0_1650_2097"
                  style={{ maskType: "alpha" }}
                  width="24"
                  height="24"
                  x="0"
                  y="0"
                  maskUnits="userSpaceOnUse"
                >
                  <path fill="#D9D9D9" d="M0 0H24V24H0z"></path>
                </mask>
                <g mask="url(#mask0_1650_2097)">
                  <path
                    fill="currentcolor"
                    d="M12.6 12L8.7 8.1a.948.948 0 01-.275-.7c0-.283.092-.517.275-.7a.948.948 0 01.7-.275c.283 0 .517.092.7.275l4.6 4.6c.1.1.17.208.213.325.041.117.062.242.062.375s-.02.258-.063.375a.876.876 0 01-.212.325l-4.6 4.6a.948.948 0 01-.7.275.948.948 0 01-.7-.275.948.948 0 01-.275-.7c0-.283.092-.517.275-.7l3.9-3.9z"
                  ></path>
                </g>
              </g>
            </svg>
          </span>
        )}
      </Link>
      <AnimatePresence initial={false}>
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
            <ul className="pt-2.5 flex flex-col gap-y-2.5">
              {categories?.map((option) =>
                option ? (
                  <SideBarItem
                    key={option.title}
                    level={level + 1}
                    isSidebarOpen={isSidebarOpen}
                    settingHrefs={settingHrefs}
                    activeHref={activeHref}
                    updateActiveHref={updateActiveHref}
                    setOpenAppUpdateRequiredDialog={
                      setOpenAppUpdateRequiredDialog
                    }
                    {...option}
                  />
                ) : null,
              )}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
}

function useSidebarOptions() {
  const { isPersonalFinance, enableIncomeTransaction, settings } =
    useBusinessStore(
      useShallow((state) => ({
        settings: state.settings,
        isPersonalFinance: state.business.isPersonalFinance,
        enableIncomeTransaction:
          state.settings.transactionSettings.enableIncomeTransaction,
      })),
    );

  const user = useUserStore((state) => state.user);

  const isPermissionBusinessCards =
    useStaffPermissionCheck("use_business_cards");

  const isPermissionGreetingsCards =
    useStaffPermissionCheck("use_greeting_cards");

  const isPermissionViewItem = useStaffPermissionCheck("view_item");

  const isPermissionImportBulk = useStaffPermissionCheck("import_bulk");

  const isPermissionViewSale = useStaffPermissionCheck("view_sale");

  const isPermissionViewPurchase = useStaffPermissionCheck("view_purchase");

  const isPermissionViewIncomeExpense = useStaffPermissionCheck(
    "view_income_expense",
  );

  const isPermissionViewNotebook = useStaffPermissionCheck("view_notebook");

  const isPermissionViewAccount = useStaffPermissionCheck("view_account");

  const isPermissionViewBusinessStatusReports = useStaffPermissionCheck(
    "view_business_status_reports",
  );

  const isPermissionViewIncomeExpenseReports = useStaffPermissionCheck(
    "view_income_expense_reports",
  );
  const isPermissionViewItemReports =
    useStaffPermissionCheck("view_item_reports");

  const isPermissionViewPartyReports =
    useStaffPermissionCheck("view_party_reports");

  const isPermissionViewTransactionReports = useStaffPermissionCheck(
    "view_transaction_reports",
  );

  const isPermissionViewPartyCustomer =
    useStaffPermissionCheck("view_customer");

  const isPermissionViewPartySupplier =
    useStaffPermissionCheck("view_supplier");

  const isPermissionViewStaff = useStaffPermissionCheck("view_staff");

  const isShowPartiesMenu =
    isPermissionViewPartyCustomer || isPermissionViewPartySupplier;

  const isBillGalleryEnabled = useRemoteFeatureEnabled("bill_gallery");
  const isNotebookEnabled = useRemoteFeatureEnabled("notebook");

  // With only the business setting off, the menu stays while delivery notes
  // already exist so they can still be opened and converted. With the remote
  // flag off or missing, the feature is hidden entirely.
  const isDeliveryNoteRemoteEnabled = useRemoteFeatureEnabled("delivery_note");
  const isDeliveryNoteEnabled = useDeliveryNoteEnabled();

  const { data: deliveryNoteData } = useInfiniteTransactions(
    { type: "delivery-note", page_size: 1 },
    {
      enabled:
        isDeliveryNoteRemoteEnabled &&
        !isDeliveryNoteEnabled &&
        !isPersonalFinance &&
        isPermissionViewSale,
    },
  );

  const hasDeliveryNotes = (deliveryNoteData?.pages?.[0]?.count ?? 0) > 0;

  const isShowDeliveryNoteMenu =
    isDeliveryNoteEnabled || (isDeliveryNoteRemoteEnabled && hasDeliveryNotes);

  // Same for the order menus.
  const isSalesPurchaseOrderRemoteEnabled = useRemoteFeatureEnabled(
    "sales_purchase_order",
  );
  const isSalesPurchaseOrderEnabled = useSalesPurchaseOrderEnabled();

  const { data: salesOrderData } = useInfiniteTransactions(
    { type: "sales-order", page_size: 1 },
    {
      enabled:
        isSalesPurchaseOrderRemoteEnabled &&
        !isSalesPurchaseOrderEnabled &&
        !isPersonalFinance &&
        isPermissionViewSale,
    },
  );

  const { data: purchaseOrderData } = useInfiniteTransactions(
    { type: "purchase-order", page_size: 1 },
    {
      enabled:
        isSalesPurchaseOrderRemoteEnabled &&
        !isSalesPurchaseOrderEnabled &&
        !isPersonalFinance &&
        isPermissionViewPurchase,
    },
  );

  const hasSalesOrders = (salesOrderData?.pages?.[0]?.count ?? 0) > 0;
  const hasPurchaseOrders = (purchaseOrderData?.pages?.[0]?.count ?? 0) > 0;

  const isShowSalesOrderMenu =
    isSalesPurchaseOrderEnabled ||
    (isSalesPurchaseOrderRemoteEnabled && hasSalesOrders);
  const isShowPurchaseOrderMenu =
    isSalesPurchaseOrderEnabled ||
    (isSalesPurchaseOrderRemoteEnabled && hasPurchaseOrders);

  const isShowReportsMenu =
    isPermissionViewBusinessStatusReports ||
    isPermissionViewIncomeExpenseReports ||
    isPermissionViewItemReports ||
    isPermissionViewPartyReports ||
    isPermissionViewTransactionReports;

  const enableReferAndEarnOrWin = region.enableReferAndEarnOrWin;

  const isReferAndWinEnabled = user?.referralType === "refer_and_win";

  return [
    {
      title: isPersonalFinance ? "personal" : "business",
      categories: [
        {
          title: "dashboard",
          Icon: ({ useFill }) =>
            useFill ? (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="18"
                height="18"
                fill="none"
                viewBox="0 0 18 18"
              >
                <mask
                  id="mask0_2531_8879"
                  style={{ maskType: "alpha" }}
                  width="18"
                  height="18"
                  x="0"
                  y="0"
                  maskUnits="userSpaceOnUse"
                >
                  <path fill="#D9D9D9" d="M0 0H18V18H0z"></path>
                </mask>
                <g mask="url(#mask0_2531_8879)">
                  <path
                    fill="currentColor"
                    d="M3.75 8.25c-.413 0-.766-.147-1.06-.44a1.444 1.444 0 01-.44-1.06v-3c0-.413.147-.766.44-1.06.294-.293.647-.44 1.06-.44h3c.412 0 .766.147 1.06.44.293.294.44.647.44 1.06v3c0 .412-.147.766-.44 1.06-.294.293-.647.44-1.06.44h-3zm0 7.5c-.413 0-.766-.147-1.06-.44a1.445 1.445 0 01-.44-1.06v-3c0-.412.147-.766.44-1.06.294-.293.647-.44 1.06-.44h3c.412 0 .766.147 1.06.44.293.294.44.648.44 1.06v3c0 .412-.147.766-.44 1.06-.294.293-.647.44-1.06.44h-3zm7.5-7.5c-.412 0-.766-.147-1.06-.44a1.444 1.444 0 01-.44-1.06v-3c0-.413.147-.766.44-1.06.294-.293.648-.44 1.06-.44h3c.412 0 .766.147 1.06.44.293.294.44.647.44 1.06v3c0 .412-.147.766-.44 1.06-.294.293-.648.44-1.06.44h-3zm0 7.5c-.412 0-.766-.147-1.06-.44a1.445 1.445 0 01-.44-1.06v-3c0-.412.147-.766.44-1.06.294-.293.648-.44 1.06-.44h3c.412 0 .766.147 1.06.44.293.294.44.648.44 1.06v3c0 .412-.147.766-.44 1.06-.294.293-.648.44-1.06.44h-3z"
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
                  id="mask0_2531_7431"
                  style={{ maskType: "alpha" }}
                  width="18"
                  height="18"
                  x="0"
                  y="0"
                  maskUnits="userSpaceOnUse"
                >
                  <path fill="#D9D9D9" d="M0 0H18V18H0z"></path>
                </mask>
                <g mask="url(#mask0_2531_7431)">
                  <path
                    fill="currentColor"
                    d="M3.75 8.25c-.413 0-.766-.147-1.06-.44a1.444 1.444 0 01-.44-1.06v-3c0-.413.147-.766.44-1.06.294-.293.647-.44 1.06-.44h3c.412 0 .766.147 1.06.44.293.294.44.647.44 1.06v3c0 .412-.147.766-.44 1.06-.294.293-.647.44-1.06.44h-3zm0 7.5c-.413 0-.766-.147-1.06-.44a1.445 1.445 0 01-.44-1.06v-3c0-.412.147-.766.44-1.06.294-.293.647-.44 1.06-.44h3c.412 0 .766.147 1.06.44.293.294.44.648.44 1.06v3c0 .412-.147.766-.44 1.06-.294.293-.647.44-1.06.44h-3zm7.5-7.5c-.412 0-.766-.147-1.06-.44a1.444 1.444 0 01-.44-1.06v-3c0-.413.147-.766.44-1.06.294-.293.648-.44 1.06-.44h3c.412 0 .766.147 1.06.44.293.294.44.647.44 1.06v3c0 .412-.147.766-.44 1.06-.294.293-.648.44-1.06.44h-3zm0 7.5c-.412 0-.766-.147-1.06-.44a1.445 1.445 0 01-.44-1.06v-3c0-.412.147-.766.44-1.06.294-.293.648-.44 1.06-.44h3c.412 0 .766.147 1.06.44.293.294.44.648.44 1.06v3c0 .412-.147.766-.44 1.06-.294.293-.648.44-1.06.44h-3zm-7.5-9h3v-3h-3v3zm7.5 0h3v-3h-3v3zm0 7.5h3v-3h-3v3zm-7.5 0h3v-3h-3v3z"
                  ></path>
                </g>
              </svg>
            ),
          href: "/",
        },
        !isShowPartiesMenu
          ? null
          : {
              title: "parties",
              Icon: ({ useFill }) =>
                useFill ? (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="18"
                    height="18"
                    fill="none"
                    viewBox="0 0 18 18"
                  >
                    <mask
                      id="mask0_2535_1951"
                      style={{ maskType: "alpha" }}
                      width="18"
                      height="18"
                      x="0"
                      y="0"
                      maskUnits="userSpaceOnUse"
                    >
                      <path fill="#D9D9D9" d="M0 0H18V18H0z"></path>
                    </mask>
                    <g mask="url(#mask0_2535_1951)">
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
                      id="mask0_2531_8349"
                      style={{ maskType: "alpha" }}
                      width="18"
                      height="18"
                      x="0"
                      y="0"
                      maskUnits="userSpaceOnUse"
                    >
                      <path fill="#D9D9D9" d="M0 0H18V18H0z"></path>
                    </mask>
                    <g mask="url(#mask0_2531_8349)">
                      <path
                        fill="currentColor"
                        d="M9 9a2.889 2.889 0 01-2.119-.881A2.889 2.889 0 016 6c0-.825.294-1.531.881-2.119A2.889 2.889 0 019 3c.825 0 1.531.294 2.119.881C11.706 4.47 12 5.175 12 6c0 .825-.294 1.531-.881 2.119A2.889 2.889 0 019 9zm-6 4.5v-.6c0-.425.11-.816.328-1.172.219-.356.51-.628.872-.816a11.138 11.138 0 012.362-.871 10.32 10.32 0 014.875 0c.8.193 1.588.484 2.363.871.362.188.653.46.872.816.219.356.328.747.328 1.172v.6c0 .412-.147.766-.44 1.06-.294.293-.648.44-1.06.44h-9c-.412 0-.766-.147-1.06-.44A1.445 1.445 0 013 13.5zm1.5 0h9v-.6a.73.73 0 00-.375-.638 9.78 9.78 0 00-2.044-.759 8.703 8.703 0 00-4.162 0 9.78 9.78 0 00-2.044.76.73.73 0 00-.375.637v.6zm4.5-6c.412 0 .766-.147 1.06-.44.293-.294.44-.647.44-1.06 0-.412-.147-.766-.44-1.06A1.444 1.444 0 009 4.5c-.412 0-.766.147-1.06.44-.293.294-.44.647-.44 1.06 0 .412.147.766.44 1.06.294.293.647.44 1.06.44z"
                      ></path>
                    </g>
                  </svg>
                ),
              href: "/parties",
            },
        isPersonalFinance || !isPermissionViewItem
          ? null
          : {
              title: "inventory",
              Icon: ({ useFill }) =>
                useFill ? (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="18"
                    height="18"
                    fill="none"
                    viewBox="0 0 18 18"
                  >
                    <mask
                      id="mask0_2535_5760"
                      style={{ maskType: "alpha" }}
                      width="18"
                      height="18"
                      x="0"
                      y="0"
                      maskUnits="userSpaceOnUse"
                    >
                      <path fill="#D9D9D9" d="M0 0H18V18H0z"></path>
                    </mask>
                    <g mask="url(#mask0_2535_5760)">
                      <path
                        fill="currentColor"
                        d="M3.75 16.5c-.413 0-.766-.147-1.06-.44A1.445 1.445 0 012.25 15V6.544a1.647 1.647 0 01-.544-.535A1.397 1.397 0 011.5 5.25V3c0-.413.147-.766.44-1.06.294-.293.647-.44 1.06-.44h12c.412 0 .766.147 1.06.44.293.294.44.647.44 1.06v2.25c0 .287-.069.54-.206.76a1.648 1.648 0 01-.544.534V15c0 .412-.147.766-.44 1.06-.294.293-.648.44-1.06.44H3.75zM3 5.25h12V3H3v2.25zm4.5 5.25h3c.213 0 .39-.072.534-.216a.726.726 0 00.216-.534.726.726 0 00-.216-.534A.726.726 0 0010.5 9h-3a.726.726 0 00-.534.216.726.726 0 00-.216.534c0 .213.072.39.216.534a.726.726 0 00.534.216z"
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
                      id="mask0_2535_2301"
                      style={{ maskType: "alpha" }}
                      width="18"
                      height="18"
                      x="0"
                      y="0"
                      maskUnits="userSpaceOnUse"
                    >
                      <path fill="#D9D9D9" d="M0 0H18V18H0z"></path>
                    </mask>
                    <g mask="url(#mask0_2535_2301)">
                      <path
                        fill="currentColor"
                        d="M3.75 16.5c-.413 0-.766-.147-1.06-.44A1.445 1.445 0 012.25 15V6.544a1.647 1.647 0 01-.544-.535A1.397 1.397 0 011.5 5.25V3c0-.413.147-.766.44-1.06.294-.293.647-.44 1.06-.44h12c.412 0 .766.147 1.06.44.293.294.44.647.44 1.06v2.25c0 .287-.069.54-.206.76a1.648 1.648 0 01-.544.534V15c0 .412-.147.766-.44 1.06-.294.293-.648.44-1.06.44H3.75zm0-9.75V15h10.5V6.75H3.75zM3 5.25h12V3H3v2.25zm4.5 5.25h3c.213 0 .39-.072.534-.216a.726.726 0 00.216-.534.726.726 0 00-.216-.534A.726.726 0 0010.5 9h-3a.726.726 0 00-.534.216.726.726 0 00-.216.534c0 .213.072.39.216.534a.726.726 0 00.534.216z"
                      ></path>
                    </g>
                  </svg>
                ),
              href: "/inventory",
            },
        isPersonalFinance || !isPermissionViewSale
          ? null
          : {
              title: "sales",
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
                      id="mask0_2535_6414"
                      style={{ maskType: "alpha" }}
                      width="18"
                      height="18"
                      x="0"
                      y="0"
                      maskUnits="userSpaceOnUse"
                    >
                      <path fill="#D9D9D9" d="M0 0H18V18H0z"></path>
                    </mask>
                    <g mask="url(#mask0_2535_6414)">
                      <path
                        fill="currentColor"
                        d="M10.688 16.05a1.452 1.452 0 01-1.07.431c-.424 0-.78-.144-1.068-.431l-6.6-6.6a1.557 1.557 0 01-.328-.487 1.493 1.493 0 01-.122-.6V3c0-.413.147-.766.44-1.06.294-.293.647-.44 1.06-.44h5.363a1.557 1.557 0 011.087.45l6.6 6.619c.287.287.431.64.431 1.06 0 .418-.144.771-.431 1.059l-5.363 5.362zM4.875 6c.313 0 .578-.11.797-.328.219-.219.328-.484.328-.797 0-.313-.11-.578-.328-.797a1.085 1.085 0 00-.797-.328c-.313 0-.578.11-.797.328a1.085 1.085 0 00-.328.797c0 .313.11.578.328.797.219.219.484.328.797.328z"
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
                      id="mask0_2535_4646"
                      style={{ maskType: "alpha" }}
                      width="18"
                      height="18"
                      x="0"
                      y="0"
                      maskUnits="userSpaceOnUse"
                    >
                      <path fill="#D9D9D9" d="M0 0H18V18H0z"></path>
                    </mask>
                    <g mask="url(#mask0_2535_4646)">
                      <path
                        fill="currentColor"
                        d="M10.688 16.05a1.452 1.452 0 01-1.07.431c-.424 0-.78-.144-1.068-.431l-6.6-6.6a1.557 1.557 0 01-.328-.487 1.493 1.493 0 01-.122-.6V3c0-.413.147-.766.44-1.06.294-.293.647-.44 1.06-.44h5.363a1.557 1.557 0 011.087.45l6.6 6.619c.287.287.431.64.431 1.06 0 .418-.144.771-.431 1.059l-5.363 5.362zM9.617 15l5.363-5.363L8.363 3H3v5.363L9.619 15zM4.876 6c.313 0 .578-.11.797-.328.219-.219.328-.484.328-.797 0-.313-.11-.578-.328-.797a1.085 1.085 0 00-.797-.328c-.313 0-.578.11-.797.328a1.085 1.085 0 00-.328.797c0 .313.11.578.328.797.219.219.484.328.797.328z"
                      ></path>
                    </g>
                  </svg>
                );
              },
              categories: [
                {
                  title: "salesInvoices",
                  href: "/sales-invoices",
                },
                {
                  title: "paymentIn",
                  href: "/payment-in",
                },

                {
                  title: "quotations",
                  href: "/quotations",
                },
                {
                  title: "salesReturn",
                  href: "/sales-return",
                },
                isShowDeliveryNoteMenu
                  ? {
                      title: "deliveryNote",
                      href: "/delivery-note",
                    }
                  : null,
                isShowSalesOrderMenu
                  ? {
                      title: "salesOrder",
                      href: "/sales-order",
                    }
                  : null,
              ],
            },
        isPersonalFinance || !isPermissionViewPurchase
          ? null
          : {
              title: "purchase",
              Icon({ useFill }) {
                return useFill ? (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="18"
                    height="18"
                    fill="none"
                    viewBox="0 0 18 18"
                  >
                    <g>
                      <mask
                        id="mask0_5283_2485"
                        style={{ maskType: "alpha" }}
                        width="18"
                        height="18"
                        x="0"
                        y="0"
                        maskUnits="userSpaceOnUse"
                      >
                        <path fill="#D9D9D9" d="M0 0H18V18H0z"></path>
                      </mask>
                      <g mask="url(#mask0_5283_2485)">
                        <path
                          fill="currentColor"
                          d="M5.25 16.5c-.412 0-.766-.147-1.06-.44A1.445 1.445 0 013.75 15c0-.412.147-.766.44-1.06.294-.293.647-.44 1.06-.44.412 0 .766.147 1.06.44.293.294.44.648.44 1.06 0 .412-.147.766-.44 1.06-.294.293-.647.44-1.06.44zm7.5 0c-.412 0-.766-.147-1.06-.44a1.445 1.445 0 01-.44-1.06c0-.412.147-.766.44-1.06.294-.293.648-.44 1.06-.44.412 0 .766.147 1.06.44.293.294.44.648.44 1.06 0 .412-.147.766-.44 1.06-.294.293-.648.44-1.06.44zM3.9 3h11.063c.287 0 .506.128.656.384.15.257.156.516.018.778l-2.662 4.8c-.137.25-.322.444-.553.582a1.459 1.459 0 01-.76.206H6.075l-.825 1.5h8.25c.213 0 .39.072.534.216a.726.726 0 01.216.534c0 .213-.072.39-.216.534a.726.726 0 01-.534.216H5.25c-.563 0-.987-.247-1.275-.74-.288-.494-.3-.985-.038-1.473L4.95 8.7 2.25 3H1.5a.726.726 0 01-.534-.216.726.726 0 01-.216-.534c0-.212.072-.39.216-.534A.726.726 0 011.5 1.5h1.219c.137 0 .268.038.393.113a.7.7 0 01.282.318L3.9 3z"
                        ></path>
                      </g>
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
                    <g>
                      <mask
                        id="mask0_5283_9762"
                        style={{ maskType: "alpha" }}
                        width="18"
                        height="18"
                        x="0"
                        y="0"
                        maskUnits="userSpaceOnUse"
                      >
                        <path fill="#D9D9D9" d="M0 0H18V18H0z"></path>
                      </mask>
                      <g mask="url(#mask0_5283_9762)">
                        <path
                          fill="currentColor"
                          d="M5.25 16.5c-.412 0-.766-.147-1.06-.44A1.445 1.445 0 013.75 15c0-.412.147-.766.44-1.06.294-.293.647-.44 1.06-.44.412 0 .766.147 1.06.44.293.294.44.648.44 1.06 0 .412-.147.766-.44 1.06-.294.293-.647.44-1.06.44zm7.5 0c-.412 0-.766-.147-1.06-.44a1.445 1.445 0 01-.44-1.06c0-.412.147-.766.44-1.06.294-.293.648-.44 1.06-.44.412 0 .766.147 1.06.44.293.294.44.648.44 1.06 0 .412-.147.766-.44 1.06-.294.293-.648.44-1.06.44zm-8.137-12l1.8 3.75h5.25l2.062-3.75H4.612zM3.9 3h11.063c.287 0 .506.128.656.384.15.257.156.516.018.778l-2.662 4.8c-.137.25-.322.444-.553.582a1.459 1.459 0 01-.76.206H6.075l-.825 1.5h8.25c.213 0 .39.072.534.216a.726.726 0 01.216.534c0 .213-.072.39-.216.534a.726.726 0 01-.534.216H5.25c-.563 0-.987-.247-1.275-.74-.288-.494-.3-.985-.038-1.473L4.95 8.7 2.25 3H1.5a.726.726 0 01-.534-.216.726.726 0 01-.216-.534c0-.212.072-.39.216-.534A.726.726 0 011.5 1.5h1.219c.137 0 .268.038.393.113a.7.7 0 01.282.318L3.9 3z"
                        ></path>
                      </g>
                    </g>
                  </svg>
                );
              },
              categories: [
                {
                  title: "purchase",
                  href: "/purchase",
                },
                {
                  title: "paymentOut",
                  href: "/payment-out",
                },
                {
                  title: "purchaseReturn",
                  href: "/purchase-return",
                },
                isShowPurchaseOrderMenu
                  ? {
                      title: "purchaseOrder",
                      href: "/purchase-order",
                    }
                  : null,
              ],
            },
        !isPermissionViewIncomeExpense
          ? null
          : {
              title: "expense",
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
                      id="mask0_2535_5827"
                      style={{ maskType: "alpha" }}
                      width="18"
                      height="18"
                      x="0"
                      y="0"
                      maskUnits="userSpaceOnUse"
                    >
                      <path fill="#D9D9D9" d="M0 0H18V18H0z"></path>
                    </mask>
                    <g mask="url(#mask0_2535_5827)">
                      <path
                        fill="currentColor"
                        d="M3.75 15.75c-.413 0-.766-.147-1.06-.44a1.445 1.445 0 01-.44-1.06V3.75c0-.413.147-.766.44-1.06.294-.293.647-.44 1.06-.44h10.5c.412 0 .766.147 1.06.44.293.294.44.647.44 1.06h-6c-.887 0-1.61.278-2.166.834-.556.557-.834 1.279-.834 2.166v4.5c0 .887.278 1.61.834 2.166.557.556 1.279.834 2.166.834h6c0 .412-.147.766-.44 1.06-.294.293-.648.44-1.06.44H3.75zm6-3c-.412 0-.766-.147-1.06-.44a1.445 1.445 0 01-.44-1.06v-4.5c0-.412.147-.766.44-1.06.294-.293.648-.44 1.06-.44H15c.412 0 .766.147 1.06.44.293.294.44.647.44 1.06v4.5c0 .412-.147.766-.44 1.06-.294.293-.647.44-1.06.44H9.75zM12 10.125c.325 0 .594-.106.806-.319.213-.212.319-.481.319-.806 0-.325-.106-.594-.319-.806A1.092 1.092 0 0012 7.875c-.325 0-.594.106-.806.319a1.092 1.092 0 00-.319.806c0 .325.106.594.319.806.212.213.481.319.806.319z"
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
                      id="mask0_2535_3544"
                      style={{ maskType: "alpha" }}
                      width="18"
                      height="18"
                      x="0"
                      y="0"
                      maskUnits="userSpaceOnUse"
                    >
                      <path fill="#D9D9D9" d="M0 0H18V18H0z"></path>
                    </mask>
                    <g mask="url(#mask0_2535_3544)">
                      <path
                        fill="currentColor"
                        d="M3.75 15.75c-.413 0-.766-.147-1.06-.44a1.445 1.445 0 01-.44-1.06V3.75c0-.413.147-.766.44-1.06.294-.293.647-.44 1.06-.44h10.5c.412 0 .766.147 1.06.44.293.294.44.647.44 1.06v1.875h-1.5V3.75H3.75v10.5h10.5v-1.875h1.5v1.875c0 .412-.147.766-.44 1.06-.294.293-.648.44-1.06.44H3.75zm6-3c-.412 0-.766-.147-1.06-.44a1.445 1.445 0 01-.44-1.06v-4.5c0-.412.147-.766.44-1.06.294-.293.648-.44 1.06-.44H15c.412 0 .766.147 1.06.44.293.294.44.647.44 1.06v4.5c0 .412-.147.766-.44 1.06-.294.293-.647.44-1.06.44H9.75zm5.25-1.5v-4.5H9.75v4.5H15zm-3-1.125c.313 0 .578-.11.797-.328.219-.219.328-.485.328-.797 0-.313-.11-.578-.328-.797A1.085 1.085 0 0012 7.875c-.313 0-.578.11-.797.328a1.085 1.085 0 00-.328.797c0 .313.11.578.328.797.219.219.485.328.797.328z"
                      ></path>
                    </g>
                  </svg>
                );
              },
              href: "/expense",
            },
        (!isPersonalFinance && !enableIncomeTransaction) ||
        !isPermissionViewIncomeExpense
          ? null
          : {
              title: isPersonalFinance ? "income" : "otherIncome",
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
                      fill="#fff"
                      d="M10.125 10.125a2.17 2.17 0 01-1.594-.656 2.17 2.17 0 01-.656-1.594c0-.625.219-1.156.656-1.594a2.17 2.17 0 011.594-.656 2.17 2.17 0 011.594.656c.437.438.656.969.656 1.594a2.17 2.17 0 01-.656 1.594 2.17 2.17 0 01-1.594.656zm-6 2.625c-.31 0-.574-.11-.795-.33-.22-.22-.33-.486-.33-.795v-7.5c0-.31.11-.574.33-.795.22-.22.486-.33.795-.33h12c.31 0 .574.11.794.33.22.22.331.486.331.795v7.5c0 .31-.11.574-.33.794-.22.22-.486.331-.795.331h-12zM6 11.625h8.25c0-.525.181-.969.544-1.331a1.81 1.81 0 011.331-.544V6a1.81 1.81 0 01-1.331-.544 1.81 1.81 0 01-.544-1.331H6c0 .525-.181.969-.544 1.331A1.81 1.81 0 014.125 6v3.75c.525 0 .969.181 1.331.544.363.362.544.806.544 1.331zM15 15H1.875c-.31 0-.574-.11-.795-.33-.22-.22-.33-.486-.33-.795V5.25h1.125v8.625H15V15z"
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
                      fill="currentColor"
                      d="M10.125 10.125a2.17 2.17 0 01-1.594-.656 2.17 2.17 0 01-.656-1.594c0-.625.219-1.156.656-1.594a2.17 2.17 0 011.594-.656 2.17 2.17 0 011.594.656c.437.438.656.969.656 1.594a2.17 2.17 0 01-.656 1.594 2.17 2.17 0 01-1.594.656zm-6 2.625c-.31 0-.574-.11-.795-.33-.22-.22-.33-.486-.33-.795v-7.5c0-.31.11-.574.33-.795.22-.22.486-.33.795-.33h12c.31 0 .574.11.794.33.22.22.331.486.331.795v7.5c0 .31-.11.574-.33.794-.22.22-.486.331-.795.331h-12zM6 11.625h8.25c0-.525.181-.969.544-1.331a1.81 1.81 0 011.331-.544V6a1.81 1.81 0 01-1.331-.544 1.81 1.81 0 01-.544-1.331H6c0 .525-.181.969-.544 1.331A1.81 1.81 0 014.125 6v3.75c.525 0 .969.181 1.331.544.363.362.544.806.544 1.331zM15 15H1.875c-.31 0-.574-.11-.795-.33-.22-.22-.33-.486-.33-.795V5.25h1.125v8.625H15V15z"
                    ></path>
                  </svg>
                );
              },
              href: "/income",
            },
        !isPermissionViewAccount
          ? null
          : {
              title: "manageAccounts",
              href: "/manage-account",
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
                      id="mask0_6263_9693"
                      style={{ maskType: "alpha" }}
                      width="18"
                      height="18"
                      x="0"
                      y="0"
                      maskUnits="userSpaceOnUse"
                    >
                      <path fill="#D9D9D9" d="M0 0H18V18H0z"></path>
                    </mask>
                    <g mask="url(#mask0_6263_9693)">
                      <path
                        fill="currentColor"
                        d="M3.75 12V8.25c0-.213.072-.39.216-.534A.726.726 0 014.5 7.5c.213 0 .39.072.534.216a.726.726 0 01.216.534V12c0 .213-.072.39-.216.534a.726.726 0 01-.534.216.726.726 0 01-.534-.216A.726.726 0 013.75 12zm4.5 0V8.25c0-.213.072-.39.216-.534A.726.726 0 019 7.5c.213 0 .39.072.534.216a.726.726 0 01.216.534V12c0 .213-.072.39-.216.534A.726.726 0 019 12.75a.726.726 0 01-.534-.216A.726.726 0 018.25 12zm-6 3.75a.726.726 0 01-.534-.216A.726.726 0 011.5 15c0-.213.072-.39.216-.534a.726.726 0 01.534-.216h13.5c.213 0 .39.072.534.216A.726.726 0 0116.5 15c0 .213-.072.39-.216.534a.726.726 0 01-.534.216H2.25zM12.75 12V8.25c0-.213.072-.39.216-.534A.726.726 0 0113.5 7.5c.213 0 .39.072.534.216a.726.726 0 01.216.534V12c0 .213-.072.39-.216.534a.726.726 0 01-.534.216.726.726 0 01-.534-.216.726.726 0 01-.216-.534zm3-6H2.175a.65.65 0 01-.478-.197.651.651 0 01-.197-.478v-.413c0-.137.034-.256.103-.356.069-.1.16-.181.272-.244l6.45-3.225c.213-.1.438-.15.675-.15.238 0 .463.05.675.15l6.412 3.207c.138.062.241.156.31.281a.806.806 0 01.103.394v.281c0 .213-.072.39-.216.534A.726.726 0 0115.75 6z"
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
                      id="mask0_6263_5593"
                      style={{ maskType: "alpha" }}
                      width="18"
                      height="18"
                      x="0"
                      y="0"
                      maskUnits="userSpaceOnUse"
                    >
                      <path fill="#D9D9D9" d="M0 0H18V18H0z"></path>
                    </mask>
                    <g mask="url(#mask0_6263_5593)">
                      <path
                        fill="currentColor"
                        d="M3.75 12V8.25c0-.213.072-.39.216-.534A.726.726 0 014.5 7.5c.213 0 .39.072.534.216a.726.726 0 01.216.534V12c0 .213-.072.39-.216.534a.726.726 0 01-.534.216.726.726 0 01-.534-.216A.726.726 0 013.75 12zm4.5 0V8.25c0-.213.072-.39.216-.534A.726.726 0 019 7.5c.213 0 .39.072.534.216a.726.726 0 01.216.534V12c0 .213-.072.39-.216.534A.726.726 0 019 12.75a.726.726 0 01-.534-.216A.726.726 0 018.25 12zm-6 3.75a.726.726 0 01-.534-.216A.726.726 0 011.5 15c0-.213.072-.39.216-.534a.726.726 0 01.534-.216h13.5c.213 0 .39.072.534.216A.726.726 0 0116.5 15c0 .213-.072.39-.216.534a.726.726 0 01-.534.216H2.25zM12.75 12V8.25c0-.213.072-.39.216-.534A.726.726 0 0113.5 7.5c.213 0 .39.072.534.216a.726.726 0 01.216.534V12c0 .213-.072.39-.216.534a.726.726 0 01-.534.216.726.726 0 01-.534-.216.726.726 0 01-.216-.534zm3-6H2.175a.65.65 0 01-.478-.197.651.651 0 01-.197-.478v-.413c0-.137.034-.256.103-.356.069-.1.16-.181.272-.244l6.45-3.225c.213-.1.438-.15.675-.15.238 0 .463.05.675.15l6.412 3.207c.138.062.241.156.31.281a.806.806 0 01.103.394v.281c0 .213-.072.39-.216.534A.726.726 0 0115.75 6zM4.838 4.5h8.325L9 2.437 4.838 4.5z"
                      ></path>
                    </g>
                  </svg>
                );
              },
            },

        // Reports Item is in two places one under personal and one under management
        // So Don't forgot to edit in all occurences
        isPersonalFinance
          ? {
              title: "reports",
              href: "/reports",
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
                      id="mask0_6568_20030"
                      style={{ maskType: "alpha" }}
                      width="18"
                      height="18"
                      x="0"
                      y="0"
                      maskUnits="userSpaceOnUse"
                    >
                      <path fill="#D9D9D9" d="M0 0H18V18H0z"></path>
                    </mask>
                    <g mask="url(#mask0_6568_20030)">
                      <path
                        fill="currentColor"
                        d="M6 9a.726.726 0 00-.534.216.726.726 0 00-.216.534V12c0 .213.072.39.216.534A.726.726 0 006 12.75c.213 0 .39-.072.534-.216A.726.726 0 006.75 12V9.75a.726.726 0 00-.216-.534A.726.726 0 006 9zm6-3.75a.726.726 0 00-.534.216.726.726 0 00-.216.534v6c0 .213.072.39.216.534a.726.726 0 00.534.216c.213 0 .39-.072.534-.216A.726.726 0 0012.75 12V6a.726.726 0 00-.216-.534A.726.726 0 0012 5.25zM9 10.5a.726.726 0 00-.534.216.726.726 0 00-.216.534V12c0 .213.072.39.216.534A.726.726 0 009 12.75c.213 0 .39-.072.534-.216A.726.726 0 009.75 12v-.75a.726.726 0 00-.216-.534A.726.726 0 009 10.5zm-5.25 5.25c-.413 0-.766-.147-1.06-.44a1.445 1.445 0 01-.44-1.06V3.75c0-.413.147-.766.44-1.06.294-.293.647-.44 1.06-.44h10.5c.412 0 .766.147 1.06.44.293.294.44.647.44 1.06v10.5c0 .412-.147.766-.44 1.06-.294.293-.648.44-1.06.44H3.75zM9 9c.213 0 .39-.072.534-.216a.726.726 0 00.216-.534.726.726 0 00-.216-.534A.726.726 0 009 7.5a.726.726 0 00-.534.216.726.726 0 00-.216.534c0 .213.072.39.216.534A.726.726 0 009 9z"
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
                      id="mask0_7635_98027"
                      style={{ maskType: "alpha" }}
                      width="18"
                      height="18"
                      x="0"
                      y="0"
                      maskUnits="userSpaceOnUse"
                    >
                      <path fill="#D9D9D9" d="M0 0H18V18H0z"></path>
                    </mask>
                    <g mask="url(#mask0_7635_98027)">
                      <path
                        fill="currentColor"
                        d="M6 9a.726.726 0 00-.534.216.726.726 0 00-.216.534V12c0 .213.072.39.216.534A.726.726 0 006 12.75c.213 0 .39-.072.534-.216A.726.726 0 006.75 12V9.75a.726.726 0 00-.216-.534A.726.726 0 006 9zm6-3.75a.726.726 0 00-.534.216.726.726 0 00-.216.534v6c0 .213.072.39.216.534a.726.726 0 00.534.216c.213 0 .39-.072.534-.216A.726.726 0 0012.75 12V6a.726.726 0 00-.216-.534A.726.726 0 0012 5.25zM9 10.5a.726.726 0 00-.534.216.726.726 0 00-.216.534V12c0 .213.072.39.216.534A.726.726 0 009 12.75c.213 0 .39-.072.534-.216A.726.726 0 009.75 12v-.75a.726.726 0 00-.216-.534A.726.726 0 009 10.5zm-5.25 5.25c-.413 0-.766-.147-1.06-.44a1.445 1.445 0 01-.44-1.06V3.75c0-.413.147-.766.44-1.06.294-.293.647-.44 1.06-.44h10.5c.412 0 .766.147 1.06.44.293.294.44.647.44 1.06v10.5c0 .412-.147.766-.44 1.06-.294.293-.648.44-1.06.44H3.75zm0-1.5h10.5V3.75H3.75v10.5zM9 9c.213 0 .39-.072.534-.216a.726.726 0 00.216-.534.726.726 0 00-.216-.534A.726.726 0 009 7.5a.726.726 0 00-.534.216.726.726 0 00-.216.534c0 .213.072.39.216.534A.726.726 0 009 9z"
                      ></path>
                    </g>
                  </svg>
                );
              },
            }
          : null,
      ],
    },
    isPersonalFinance
      ? null
      : {
          title: "management",
          categories: [
            // Reports Item is in two places one under personal and one under management
            // So Don't forgot to edit in all occurences
            !isShowReportsMenu
              ? null
              : {
                  title: "reports",
                  href: "/reports",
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
                          id="mask0_6568_20030"
                          style={{ maskType: "alpha" }}
                          width="18"
                          height="18"
                          x="0"
                          y="0"
                          maskUnits="userSpaceOnUse"
                        >
                          <path fill="#D9D9D9" d="M0 0H18V18H0z"></path>
                        </mask>
                        <g mask="url(#mask0_6568_20030)">
                          <path
                            fill="currentColor"
                            d="M6 9a.726.726 0 00-.534.216.726.726 0 00-.216.534V12c0 .213.072.39.216.534A.726.726 0 006 12.75c.213 0 .39-.072.534-.216A.726.726 0 006.75 12V9.75a.726.726 0 00-.216-.534A.726.726 0 006 9zm6-3.75a.726.726 0 00-.534.216.726.726 0 00-.216.534v6c0 .213.072.39.216.534a.726.726 0 00.534.216c.213 0 .39-.072.534-.216A.726.726 0 0012.75 12V6a.726.726 0 00-.216-.534A.726.726 0 0012 5.25zM9 10.5a.726.726 0 00-.534.216.726.726 0 00-.216.534V12c0 .213.072.39.216.534A.726.726 0 009 12.75c.213 0 .39-.072.534-.216A.726.726 0 009.75 12v-.75a.726.726 0 00-.216-.534A.726.726 0 009 10.5zm-5.25 5.25c-.413 0-.766-.147-1.06-.44a1.445 1.445 0 01-.44-1.06V3.75c0-.413.147-.766.44-1.06.294-.293.647-.44 1.06-.44h10.5c.412 0 .766.147 1.06.44.293.294.44.647.44 1.06v10.5c0 .412-.147.766-.44 1.06-.294.293-.648.44-1.06.44H3.75zM9 9c.213 0 .39-.072.534-.216a.726.726 0 00.216-.534.726.726 0 00-.216-.534A.726.726 0 009 7.5a.726.726 0 00-.534.216.726.726 0 00-.216.534c0 .213.072.39.216.534A.726.726 0 009 9z"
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
                          id="mask0_7635_98027"
                          style={{ maskType: "alpha" }}
                          width="18"
                          height="18"
                          x="0"
                          y="0"
                          maskUnits="userSpaceOnUse"
                        >
                          <path fill="#D9D9D9" d="M0 0H18V18H0z"></path>
                        </mask>
                        <g mask="url(#mask0_7635_98027)">
                          <path
                            fill="currentColor"
                            d="M6 9a.726.726 0 00-.534.216.726.726 0 00-.216.534V12c0 .213.072.39.216.534A.726.726 0 006 12.75c.213 0 .39-.072.534-.216A.726.726 0 006.75 12V9.75a.726.726 0 00-.216-.534A.726.726 0 006 9zm6-3.75a.726.726 0 00-.534.216.726.726 0 00-.216.534v6c0 .213.072.39.216.534a.726.726 0 00.534.216c.213 0 .39-.072.534-.216A.726.726 0 0012.75 12V6a.726.726 0 00-.216-.534A.726.726 0 0012 5.25zM9 10.5a.726.726 0 00-.534.216.726.726 0 00-.216.534V12c0 .213.072.39.216.534A.726.726 0 009 12.75c.213 0 .39-.072.534-.216A.726.726 0 009.75 12v-.75a.726.726 0 00-.216-.534A.726.726 0 009 10.5zm-5.25 5.25c-.413 0-.766-.147-1.06-.44a1.445 1.445 0 01-.44-1.06V3.75c0-.413.147-.766.44-1.06.294-.293.647-.44 1.06-.44h10.5c.412 0 .766.147 1.06.44.293.294.44.647.44 1.06v10.5c0 .412-.147.766-.44 1.06-.294.293-.648.44-1.06.44H3.75zm0-1.5h10.5V3.75H3.75v10.5zM9 9c.213 0 .39-.072.534-.216a.726.726 0 00.216-.534.726.726 0 00-.216-.534A.726.726 0 009 7.5a.726.726 0 00-.534.216.726.726 0 00-.216.534c0 .213.072.39.216.534A.726.726 0 009 9z"
                          ></path>
                        </g>
                      </svg>
                    );
                  },
                },
            !isPermissionViewStaff ||
            !region.enableMultiStaff ||
            isCurrentBusinessArchived()
              ? null
              : {
                  title: "manageStaffs",
                  href: "/manage-staffs",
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
                          id="mask0_6478_2120"
                          style={{ maskType: "alpha" }}
                          width="18"
                          height="18"
                          x="0"
                          y="0"
                          maskUnits="userSpaceOnUse"
                        >
                          <path fill="#D9D9D9" d="M0 0H18V18H0z"></path>
                        </mask>
                        <g mask="url(#mask0_6478_2120)">
                          <path
                            fill="currentColor"
                            d="M.75 12.9c0-.425.11-.816.328-1.172.219-.356.51-.628.872-.816a11.138 11.138 0 012.362-.871 10.32 10.32 0 014.875 0c.8.193 1.588.484 2.363.871.362.188.653.46.872.816.219.356.328.747.328 1.172v.6c0 .412-.147.766-.44 1.06-.294.293-.648.44-1.06.44h-9c-.413 0-.766-.147-1.06-.44a1.445 1.445 0 01-.44-1.06v-.6zM13.838 15c.137-.225.24-.466.309-.722.069-.256.103-.516.103-.778v-.75c0-.55-.153-1.078-.46-1.584-.306-.507-.74-.941-1.302-1.303a9.38 9.38 0 013.375 1.05c.45.25.793.528 1.03.834.238.306.357.64.357 1.003v.75c0 .412-.147.766-.44 1.06-.294.293-.647.44-1.06.44h-1.912zM6.75 9a2.889 2.889 0 01-2.119-.881A2.889 2.889 0 013.75 6c0-.825.294-1.531.881-2.119A2.889 2.889 0 016.75 3c.825 0 1.531.294 2.119.881.587.588.881 1.294.881 2.119 0 .825-.294 1.531-.881 2.119A2.889 2.889 0 016.75 9zm7.5-3c0 .825-.294 1.531-.881 2.119A2.889 2.889 0 0111.25 9c-.137 0-.313-.016-.525-.047a4.589 4.589 0 01-.525-.103c.338-.4.597-.844.778-1.331.181-.488.272-.994.272-1.519 0-.525-.09-1.031-.272-1.519A4.459 4.459 0 0010.2 3.15a2.28 2.28 0 01.525-.122c.175-.019.35-.028.525-.028.825 0 1.531.294 2.119.881.587.588.881 1.294.881 2.119z"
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
                          id="mask0_7635_103329"
                          style={{ maskType: "alpha" }}
                          width="18"
                          height="18"
                          x="0"
                          y="0"
                          maskUnits="userSpaceOnUse"
                        >
                          <path fill="#D9D9D9" d="M0 0H18V18H0z"></path>
                        </mask>
                        <g mask="url(#mask0_7635_103329)">
                          <path
                            fill="currentColor"
                            d="M.75 12.9c0-.425.11-.816.328-1.172.219-.356.51-.628.872-.816a11.138 11.138 0 012.362-.871 10.32 10.32 0 014.875 0c.8.193 1.588.484 2.363.871.362.188.653.46.872.816.219.356.328.747.328 1.172v.6c0 .412-.147.766-.44 1.06-.294.293-.648.44-1.06.44h-9c-.413 0-.766-.147-1.06-.44a1.445 1.445 0 01-.44-1.06v-.6zm15 2.1h-1.912c.137-.225.24-.466.309-.722.069-.256.103-.516.103-.778v-.75c0-.55-.153-1.078-.46-1.584-.306-.507-.74-.941-1.302-1.303a9.38 9.38 0 013.375 1.05c.45.25.793.528 1.03.834.238.306.357.64.357 1.003v.75c0 .412-.147.766-.44 1.06-.294.293-.647.44-1.06.44zm-9-6a2.889 2.889 0 01-2.119-.881A2.889 2.889 0 013.75 6c0-.825.294-1.531.881-2.119A2.889 2.889 0 016.75 3c.825 0 1.531.294 2.119.881.587.588.881 1.294.881 2.119 0 .825-.294 1.531-.881 2.119A2.889 2.889 0 016.75 9zm7.5-3c0 .825-.294 1.531-.881 2.119A2.889 2.889 0 0111.25 9c-.137 0-.313-.016-.525-.047a4.589 4.589 0 01-.525-.103c.338-.4.597-.844.778-1.331.181-.488.272-.994.272-1.519 0-.525-.09-1.031-.272-1.519A4.459 4.459 0 0010.2 3.15a2.28 2.28 0 01.525-.122c.175-.019.35-.028.525-.028.825 0 1.531.294 2.119.881.587.588.881 1.294.881 2.119zm-12 7.5h9v-.6a.73.73 0 00-.375-.638 9.78 9.78 0 00-2.044-.759 8.703 8.703 0 00-4.162 0 9.78 9.78 0 00-2.044.76.73.73 0 00-.375.637v.6zm4.5-6c.412 0 .766-.147 1.06-.44.293-.294.44-.647.44-1.06 0-.412-.147-.766-.44-1.06a1.444 1.444 0 00-1.06-.44c-.412 0-.766.147-1.06.44-.293.294-.44.647-.44 1.06 0 .412.147.766.44 1.06.294.293.647.44 1.06.44z"
                          ></path>
                        </g>
                      </svg>
                    );
                  },
                },
            !isPermissionImportBulk || isCurrentBusinessArchived()
              ? null
              : {
                  title: "importData",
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
                          id="mask0_2360_19447"
                          style={{ maskType: "alpha" }}
                          width="18"
                          height="18"
                          x="0"
                          y="0"
                          maskUnits="userSpaceOnUse"
                        >
                          <path fill="#D9D9D9" d="M0 0H18V18H0z"></path>
                        </mask>
                        <g mask="url(#mask0_2360_19447)">
                          <path
                            fill="currentcolor"
                            d="M8.25 11.119V13.5c0 .213.072.39.216.534A.726.726 0 009 14.25c.213 0 .39-.072.534-.216a.726.726 0 00.216-.534v-2.381l.675.675a.75.75 0 00.253.168.637.637 0 00.281.047.78.78 0 00.516-.234.79.79 0 00.216-.525.687.687 0 00-.216-.525l-1.95-1.95a.658.658 0 00-.244-.16A.83.83 0 009 8.57a.83.83 0 00-.281.047.658.658 0 00-.244.159l-1.95 1.95a.687.687 0 00-.216.525c.007.2.085.375.235.525a.79.79 0 00.525.216c.2.006.375-.066.525-.216l.656-.656zM4.5 16.5c-.412 0-.766-.147-1.06-.44A1.445 1.445 0 013 15V3c0-.413.147-.766.44-1.06.294-.293.648-.44 1.06-.44h5.381a1.48 1.48 0 011.05.431L14.57 5.57A1.481 1.481 0 0115 6.619V15c0 .412-.147.766-.44 1.06-.294.293-.648.44-1.06.44h-9zM9.75 6c0 .213.072.39.216.534a.726.726 0 00.534.216h3L9.75 3v3z"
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
                          id="mask0_2535_3040"
                          style={{ maskType: "alpha" }}
                          width="18"
                          height="18"
                          x="0"
                          y="0"
                          maskUnits="userSpaceOnUse"
                        >
                          <path fill="#D9D9D9" d="M0 0H18V18H0z"></path>
                        </mask>
                        <g mask="url(#mask0_2535_3040)">
                          <path
                            fill="currentColor"
                            d="M8.25 11.119V13.5c0 .213.072.39.216.534A.726.726 0 009 14.25c.213 0 .39-.072.534-.216a.726.726 0 00.216-.534v-2.381l.675.675a.75.75 0 00.253.168.637.637 0 00.281.047.78.78 0 00.516-.234.79.79 0 00.216-.525.687.687 0 00-.216-.525l-1.95-1.95a.658.658 0 00-.244-.16A.83.83 0 009 8.57a.83.83 0 00-.281.047.658.658 0 00-.244.159l-1.95 1.95a.687.687 0 00-.216.525c.007.2.085.375.235.525a.79.79 0 00.525.216c.2.006.375-.066.525-.216l.656-.656zM4.5 16.5c-.412 0-.766-.147-1.06-.44A1.445 1.445 0 013 15V3c0-.413.147-.766.44-1.06.294-.293.648-.44 1.06-.44h5.381a1.48 1.48 0 011.05.431L14.57 5.57A1.481 1.481 0 0115 6.619V15c0 .412-.147.766-.44 1.06-.294.293-.648.44-1.06.44h-9zM9.75 6V3H4.5v12h9V6.75h-3a.726.726 0 01-.534-.216A.726.726 0 019.75 6z"
                          ></path>
                        </g>
                      </svg>
                    );
                  },
                  categories: [
                    {
                      title: "importParties",
                      href: "/import-data/parties",
                    },
                    {
                      title: "importItems",
                      href: "/import-data/items",
                    },
                  ],
                },
            {
              title: "businessTools",
              Icon({ useFill }) {
                return useFill ? (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="18"
                    height="18"
                    fill="none"
                    viewBox="0 0 18 18"
                  >
                    <g>
                      <mask
                        id="mask0_2725_71098"
                        style={{ maskType: "alpha" }}
                        width="18"
                        height="18"
                        x="0"
                        y="0"
                        maskUnits="userSpaceOnUse"
                      >
                        <path fill="#D9D9D9" d="M0 0H18V18H0z"></path>
                      </mask>
                      <g mask="url(#mask0_2725_71098)">
                        <path
                          fill="currentColor"
                          d="M13.387 14.963l-3.318-3.32 1.575-1.574 3.319 3.318c.212.213.318.476.318.788 0 .313-.106.575-.319.787a1.07 1.07 0 01-.787.32 1.07 1.07 0 01-.788-.32zm-10.35 0a1.07 1.07 0 01-.318-.788c0-.313.106-.575.319-.788L7.425 9 6.15 7.725a.711.711 0 01-.525.206.711.711 0 01-.525-.206l-.431-.431V8.98c0 .175-.075.294-.225.357-.15.062-.288.03-.413-.094L1.988 7.2c-.125-.125-.157-.263-.094-.413.062-.15.181-.224.356-.224h1.688l-.413-.413a.72.72 0 01-.225-.525c0-.2.075-.375.225-.525l2.138-2.137c.25-.25.518-.432.806-.544a2.4 2.4 0 01.881-.169c.25 0 .484.038.703.112.219.075.435.188.647.338.1.063.153.15.16.262a.38.38 0 01-.122.3L7.313 4.688l.412.413a.711.711 0 01.206.525.711.711 0 01-.206.525L9 7.425l1.688-1.688a3.118 3.118 0 01-.122-.43c-.032-.15-.047-.3-.047-.45 0-.738.253-1.36.76-1.866.505-.507 1.127-.76 1.865-.76.1 0 .194.003.281.01.087.006.175.022.262.046a.316.316 0 01.216.235.302.302 0 01-.084.31L12.6 4.05a.36.36 0 000 .525l.825.825a.36.36 0 00.525 0l1.219-1.219a.32.32 0 01.31-.093c.118.024.196.1.234.224.025.088.04.175.046.263.007.087.01.181.01.281 0 .738-.253 1.36-.76 1.866-.506.506-1.128.76-1.865.76-.15 0-.3-.013-.45-.038a1.722 1.722 0 01-.432-.131l-7.65 7.65a1.07 1.07 0 01-.787.318 1.07 1.07 0 01-.787-.319z"
                        ></path>
                      </g>
                    </g>
                  </svg>
                ) : (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="15"
                    height="14"
                    fill="none"
                    viewBox="0 0 15 14"
                  >
                    <path
                      fill="currentColor"
                      d="M12.387 12.963L9.07 9.643l1.575-1.574 3.319 3.318c.212.213.318.476.318.788 0 .313-.106.575-.319.787a1.07 1.07 0 01-.787.32 1.07 1.07 0 01-.788-.32zm-10.35 0a1.07 1.07 0 01-.318-.788c0-.313.106-.575.319-.788L6.425 7 5.15 5.725a.711.711 0 01-.525.206.711.711 0 01-.525-.206l-.431-.431V6.98c0 .175-.075.294-.225.357-.15.062-.288.03-.413-.094L.988 5.2C.863 5.075.83 4.937.894 4.787c.062-.15.181-.224.356-.224h1.688l-.413-.413a.72.72 0 01-.225-.525c0-.2.075-.375.225-.525L4.663.963c.25-.25.518-.432.806-.544A2.4 2.4 0 016.35.25c.25 0 .484.038.703.113.219.075.435.187.647.337.1.063.153.15.16.263a.38.38 0 01-.122.3L6.313 2.688l.412.412a.711.711 0 01.206.525.711.711 0 01-.206.525L8 5.425l1.688-1.688a3.126 3.126 0 01-.122-.43c-.032-.15-.047-.3-.047-.45 0-.738.253-1.36.76-1.866.505-.507 1.127-.76 1.865-.76.1 0 .194.003.281.01.087.006.175.022.262.047a.316.316 0 01.216.234.302.302 0 01-.084.31L11.6 2.05a.36.36 0 000 .525l.825.825a.36.36 0 00.525 0l1.219-1.219a.32.32 0 01.31-.094c.118.025.196.1.234.225.025.088.04.175.046.263.007.087.01.181.01.281 0 .738-.253 1.36-.76 1.866-.506.506-1.128.76-1.865.76-.15 0-.3-.013-.45-.038a1.722 1.722 0 01-.432-.131l-7.65 7.65a1.07 1.07 0 01-.787.318 1.07 1.07 0 01-.787-.319z"
                    ></path>
                  </svg>
                );
              },
              categories: [
                isPermissionBusinessCards &&
                  !isCurrentBusinessArchived() && {
                    title: "businessCards",
                    href: "/business-tools/business-cards",
                  },

                isPermissionGreetingsCards &&
                  !isCurrentBusinessArchived() && {
                    title: "greetingCards",
                    href: "/business-tools/greeting-cards",
                  },

                {
                  title: "reminders",
                  href: "/business-tools/reminders",
                },

                isBillGalleryEnabled &&
                (isPermissionViewSale ||
                  isPermissionViewPurchase ||
                  isPermissionViewIncomeExpense ||
                  isPermissionViewAccount)
                  ? {
                      title: "billGallery",
                      href: "/business-tools/bill-gallery",
                    }
                  : null,

                !isNotebookEnabled || !isPermissionViewNotebook
                  ? null
                  : {
                      title: "notebook",
                      href: "/business-tools/notebook",
                    },
                !isPermissionViewItem
                  ? null
                  : {
                      title: "barcodeGenerator",
                      href: "/business-tools/barcode-generator",
                    },
              ],
            },
            enableReferAndEarnOrWin
              ? {
                  title: isReferAndWinEnabled ? "referAndWin" : "referAndEarn",
                  href: "/refer-and-win",
                  Icon({ useFill }) {
                    return useFill ? <ReferGiftIconWhite /> : <ReferGiftIcon />;
                  },
                }
              : null,
          ],
        },
    {
      title: "others",
      categories: [
        isPersonalFinance && enableReferAndEarnOrWin
          ? {
              title: isReferAndWinEnabled ? "referAndWin" : "referAndEarn",
              href: "/refer-and-win",
              Icon({ useFill }) {
                return useFill ? <ReferGiftIconWhite /> : <ReferGiftIcon />;
              },
            }
          : null,
        isPersonalFinance
          ? // Usefull Tool's Item is in two places one under personal and one under Other's
            // So Don't forgot to edit in all occurences.
            // Useful Tools is renamed to business tools in another instance
            {
              title: "usefulTools",
              Icon({ useFill }) {
                return useFill ? (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="18"
                    height="18"
                    fill="none"
                    viewBox="0 0 18 18"
                  >
                    <g>
                      <mask
                        id="mask0_2725_71098"
                        style={{ maskType: "alpha" }}
                        width="18"
                        height="18"
                        x="0"
                        y="0"
                        maskUnits="userSpaceOnUse"
                      >
                        <path fill="#D9D9D9" d="M0 0H18V18H0z"></path>
                      </mask>
                      <g mask="url(#mask0_2725_71098)">
                        <path
                          fill="currentColor"
                          d="M13.387 14.963l-3.318-3.32 1.575-1.574 3.319 3.318c.212.213.318.476.318.788 0 .313-.106.575-.319.787a1.07 1.07 0 01-.787.32 1.07 1.07 0 01-.788-.32zm-10.35 0a1.07 1.07 0 01-.318-.788c0-.313.106-.575.319-.788L7.425 9 6.15 7.725a.711.711 0 01-.525.206.711.711 0 01-.525-.206l-.431-.431V8.98c0 .175-.075.294-.225.357-.15.062-.288.03-.413-.094L1.988 7.2c-.125-.125-.157-.263-.094-.413.062-.15.181-.224.356-.224h1.688l-.413-.413a.72.72 0 01-.225-.525c0-.2.075-.375.225-.525l2.138-2.137c.25-.25.518-.432.806-.544a2.4 2.4 0 01.881-.169c.25 0 .484.038.703.112.219.075.435.188.647.338.1.063.153.15.16.262a.38.38 0 01-.122.3L7.313 4.688l.412.413a.711.711 0 01.206.525.711.711 0 01-.206.525L9 7.425l1.688-1.688a3.118 3.118 0 01-.122-.43c-.032-.15-.047-.3-.047-.45 0-.738.253-1.36.76-1.866.505-.507 1.127-.76 1.865-.76.1 0 .194.003.281.01.087.006.175.022.262.046a.316.316 0 01.216.235.302.302 0 01-.084.31L12.6 4.05a.36.36 0 000 .525l.825.825a.36.36 0 00.525 0l1.219-1.219a.32.32 0 01.31-.093c.118.024.196.1.234.224.025.088.04.175.046.263.007.087.01.181.01.281 0 .738-.253 1.36-.76 1.866-.506.506-1.128.76-1.865.76-.15 0-.3-.013-.45-.038a1.722 1.722 0 01-.432-.131l-7.65 7.65a1.07 1.07 0 01-.787.318 1.07 1.07 0 01-.787-.319z"
                        ></path>
                      </g>
                    </g>
                  </svg>
                ) : (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="15"
                    height="14"
                    fill="none"
                    viewBox="0 0 15 14"
                  >
                    <path
                      fill="currentColor"
                      d="M12.387 12.963L9.07 9.643l1.575-1.574 3.319 3.318c.212.213.318.476.318.788 0 .313-.106.575-.319.787a1.07 1.07 0 01-.787.32 1.07 1.07 0 01-.788-.32zm-10.35 0a1.07 1.07 0 01-.318-.788c0-.313.106-.575.319-.788L6.425 7 5.15 5.725a.711.711 0 01-.525.206.711.711 0 01-.525-.206l-.431-.431V6.98c0 .175-.075.294-.225.357-.15.062-.288.03-.413-.094L.988 5.2C.863 5.075.83 4.937.894 4.787c.062-.15.181-.224.356-.224h1.688l-.413-.413a.72.72 0 01-.225-.525c0-.2.075-.375.225-.525L4.663.963c.25-.25.518-.432.806-.544A2.4 2.4 0 016.35.25c.25 0 .484.038.703.113.219.075.435.187.647.337.1.063.153.15.16.263a.38.38 0 01-.122.3L6.313 2.688l.412.412a.711.711 0 01.206.525.711.711 0 01-.206.525L8 5.425l1.688-1.688a3.126 3.126 0 01-.122-.43c-.032-.15-.047-.3-.047-.45 0-.738.253-1.36.76-1.866.505-.507 1.127-.76 1.865-.76.1 0 .194.003.281.01.087.006.175.022.262.047a.316.316 0 01.216.234.302.302 0 01-.084.31L11.6 2.05a.36.36 0 000 .525l.825.825a.36.36 0 00.525 0l1.219-1.219a.32.32 0 01.31-.094c.118.025.196.1.234.225.025.088.04.175.046.263.007.087.01.181.01.281 0 .738-.253 1.36-.76 1.866-.506.506-1.128.76-1.865.76-.15 0-.3-.013-.45-.038a1.722 1.722 0 01-.432-.131l-7.65 7.65a1.07 1.07 0 01-.787.318 1.07 1.07 0 01-.787-.319z"
                    ></path>
                  </svg>
                );
              },
              categories: [
                {
                  title: "businessCards",
                  href: "/business-tools/business-cards",
                },
                {
                  title: "greetingCards",
                  href: "/business-tools/greeting-cards",
                },
                {
                  title: "reminders",
                  href: "/business-tools/reminders",
                },
                isBillGalleryEnabled
                  ? {
                      title: "billGallery",
                      href: "/business-tools/bill-gallery",
                    }
                  : null,
                isNotebookEnabled
                  ? {
                      title: "notebook",
                      href: "/business-tools/notebook",
                    }
                  : null,
              ],
            }
          : null,
        {
          title: "helpAndSupport",
          Icon: ({ useFill }) =>
            useFill ? (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="18"
                height="18"
                fill="none"
                viewBox="0 0 18 18"
              >
                <g>
                  <mask
                    id="mask0_2174_419"
                    style={{ maskType: "alpha" }}
                    width="18"
                    height="18"
                    x="0"
                    y="0"
                    maskUnits="userSpaceOnUse"
                  >
                    <path fill="#D9D9D9" d="M0 0H18V18H0z"></path>
                  </mask>
                  <g mask="url(#mask0_2174_419)">
                    <path
                      fill="currentColor"
                      d="M9 15.75a.726.726 0 01-.534-.216A.726.726 0 018.25 15c0-.213.072-.39.216-.534A.726.726 0 019 14.25h5.25V8.925c0-1.463-.51-2.703-1.528-3.722C11.703 4.184 10.462 3.675 9 3.675c-1.463 0-2.703.51-3.722 1.528C4.26 6.222 3.75 7.463 3.75 8.925v3.825c0 .213-.072.39-.216.534A.726.726 0 013 13.5c-.413 0-.766-.147-1.06-.44A1.445 1.445 0 011.5 12v-1.5c0-.262.066-.51.197-.74.131-.232.316-.416.553-.554l.056-.993c.1-.85.347-1.638.74-2.363a7.107 7.107 0 011.482-1.894A6.58 6.58 0 016.572 2.7 6.62 6.62 0 019 2.25c.85 0 1.656.15 2.419.45.762.3 1.444.716 2.043 1.247a6.73 6.73 0 011.482 1.884c.387.725.637 1.513.75 2.363l.056.975c.238.112.422.281.553.506.131.225.197.462.197.712v1.726c0 .25-.066.487-.197.712a1.24 1.24 0 01-.553.506v.919c0 .412-.147.766-.44 1.06-.294.293-.648.44-1.06.44H9zM6.75 10.5a.726.726 0 01-.534-.216A.726.726 0 016 9.75c0-.213.072-.39.216-.534A.726.726 0 016.75 9c.213 0 .39.072.534.216a.726.726 0 01.216.534c0 .213-.072.39-.216.534a.726.726 0 01-.534.216zm4.5 0a.726.726 0 01-.534-.216.726.726 0 01-.216-.534c0-.213.072-.39.216-.534A.726.726 0 0111.25 9c.213 0 .39.072.534.216A.726.726 0 0112 9.75c0 .213-.072.39-.216.534a.726.726 0 01-.534.216zM4.519 9.338c-.088-1.325.312-2.463 1.2-3.413.887-.95 1.994-1.425 3.318-1.425 1.113 0 2.091.353 2.935 1.06.844.706 1.353 1.609 1.528 2.709a5.92 5.92 0 01-3.14-.919 5.974 5.974 0 01-2.204-2.438c-.2 1-.622 1.891-1.265 2.672a5.995 5.995 0 01-2.372 1.754z"
                    ></path>
                  </g>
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
                  id="mask0_2535_3254"
                  style={{ maskType: "alpha" }}
                  width="18"
                  height="18"
                  x="0"
                  y="0"
                  maskUnits="userSpaceOnUse"
                >
                  <path fill="#D9D9D9" d="M0 0H18V18H0z"></path>
                </mask>
                <g mask="url(#mask0_2535_3254)">
                  <path
                    fill="currentColor"
                    d="M9 15.75a.726.726 0 01-.534-.216A.726.726 0 018.25 15c0-.213.072-.39.216-.534A.726.726 0 019 14.25h5.25V8.925c0-1.463-.51-2.703-1.528-3.722C11.703 4.184 10.462 3.675 9 3.675c-1.463 0-2.703.51-3.722 1.528C4.26 6.222 3.75 7.463 3.75 8.925v3.825c0 .213-.072.39-.216.534A.726.726 0 013 13.5c-.413 0-.766-.147-1.06-.44A1.445 1.445 0 011.5 12v-1.5c0-.262.066-.51.197-.74.131-.232.316-.416.553-.554l.056-.993c.1-.85.347-1.638.74-2.363a7.107 7.107 0 011.482-1.894A6.58 6.58 0 016.572 2.7 6.62 6.62 0 019 2.25c.85 0 1.656.15 2.419.45.762.3 1.444.716 2.043 1.247a6.73 6.73 0 011.482 1.884c.387.725.637 1.513.75 2.363l.056.975c.238.112.422.281.553.506.131.225.197.462.197.712v1.726c0 .25-.066.487-.197.712a1.24 1.24 0 01-.553.506v.919c0 .412-.147.766-.44 1.06-.294.293-.648.44-1.06.44H9zM6.75 10.5a.726.726 0 01-.534-.216A.726.726 0 016 9.75c0-.213.072-.39.216-.534A.726.726 0 016.75 9c.213 0 .39.072.534.216a.726.726 0 01.216.534c0 .213-.072.39-.216.534a.726.726 0 01-.534.216zm4.5 0a.726.726 0 01-.534-.216.726.726 0 01-.216-.534c0-.213.072-.39.216-.534A.726.726 0 0111.25 9c.213 0 .39.072.534.216A.726.726 0 0112 9.75c0 .213-.072.39-.216.534a.726.726 0 01-.534.216zM4.519 9.338c-.088-1.325.312-2.463 1.2-3.413.887-.95 1.994-1.425 3.318-1.425 1.113 0 2.091.353 2.935 1.06.844.706 1.353 1.609 1.528 2.709a5.92 5.92 0 01-3.14-.919 5.974 5.974 0 01-2.204-2.438c-.2 1-.622 1.891-1.265 2.672a5.995 5.995 0 01-2.372 1.754z"
                  ></path>
                </g>
              </svg>
            ),
          href: "/help-and-supports",
        },
        {
          title: "tutorials",
          Icon: ({ useFill }) =>
            useFill ? (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="18"
                height="18"
                fill="none"
                viewBox="0 0 18 18"
              >
                <g>
                  <mask
                    id="mask0_2494_2009"
                    style={{ maskType: "alpha" }}
                    width="18"
                    height="18"
                    x="0"
                    y="0"
                    maskUnits="userSpaceOnUse"
                  >
                    <path fill="#D9D9D9" d="M0 0H18V18H0z"></path>
                  </mask>
                  <g mask="url(#mask0_2494_2009)">
                    <path
                      fill="currentColor"
                      d="M13.144 7.969a.529.529 0 00.262-.469c0-.2-.087-.356-.262-.469L9.488 4.688a.516.516 0 00-.572-.029.529.529 0 00-.291.497v4.688c0 .225.097.39.29.497a.516.516 0 00.573-.028l3.656-2.344zM6 13.5c-.412 0-.766-.147-1.06-.44A1.445 1.445 0 014.5 12V3c0-.413.147-.766.44-1.06.294-.293.647-.44 1.06-.44h9c.412 0 .766.147 1.06.44.293.294.44.647.44 1.06v9c0 .412-.147.766-.44 1.06-.294.293-.647.44-1.06.44H6zm-3 3c-.413 0-.766-.147-1.06-.44A1.445 1.445 0 011.5 15V5.25c0-.213.072-.39.216-.534A.726.726 0 012.25 4.5c.212 0 .39.072.534.216A.726.726 0 013 5.25V15h9.75c.213 0 .39.072.534.216a.726.726 0 01.216.534c0 .213-.072.39-.216.534a.726.726 0 01-.534.216H3z"
                    ></path>
                  </g>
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
                <g>
                  <mask
                    id="mask0_2494_7062"
                    style={{ maskType: "alpha" }}
                    width="18"
                    height="18"
                    x="0"
                    y="0"
                    maskUnits="userSpaceOnUse"
                  >
                    <path fill="#D9D9D9" d="M0 0H18V18H0z"></path>
                  </mask>
                  <g mask="url(#mask0_2494_7062)">
                    <path
                      fill="currentColor"
                      d="M13.144 7.969a.529.529 0 00.262-.469c0-.2-.087-.356-.262-.469L9.488 4.688a.516.516 0 00-.572-.029.529.529 0 00-.291.497v4.688c0 .225.097.39.29.497a.516.516 0 00.573-.028l3.656-2.344zM6 13.5c-.412 0-.766-.147-1.06-.44A1.445 1.445 0 014.5 12V3c0-.413.147-.766.44-1.06.294-.293.647-.44 1.06-.44h9c.412 0 .766.147 1.06.44.293.294.44.647.44 1.06v9c0 .412-.147.766-.44 1.06-.294.293-.647.44-1.06.44H6zM6 12h9V3H6v9zm-3 4.5c-.413 0-.766-.147-1.06-.44A1.445 1.445 0 011.5 15V5.25c0-.213.072-.39.216-.534A.726.726 0 012.25 4.5c.212 0 .39.072.534.216A.726.726 0 013 5.25V15h9.75c.213 0 .39.072.534.216a.726.726 0 01.216.534c0 .213-.072.39-.216.534a.726.726 0 01-.534.216H3z"
                    ></path>
                  </g>
                </g>
              </svg>
            ),
          href: "/tutorials",
        },
        {
          title: "whatsNew",
          Icon: ({ useFill }) =>
            useFill ? (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="18"
                height="18"
                fill="none"
                viewBox="0 0 18 18"
              >
                <g>
                  <path
                    fill="currentColor"
                    d="M9 15.75a6.53 6.53 0 01-2.634-.534 6.86 6.86 0 01-2.138-1.444 6.862 6.862 0 01-1.444-2.138A6.53 6.53 0 012.25 9c0-.938.178-1.816.534-2.634a6.861 6.861 0 011.444-2.138 6.861 6.861 0 012.138-1.444A6.53 6.53 0 019 2.25c1.025 0 1.997.219 2.916.656a6.548 6.548 0 012.334 1.857V3.75c0-.212.072-.39.216-.534A.726.726 0 0115 3c.213 0 .39.072.534.216a.726.726 0 01.216.534v3c0 .213-.072.39-.216.534A.726.726 0 0115 7.5h-3a.726.726 0 01-.534-.216.726.726 0 01-.216-.534c0-.213.072-.39.216-.534A.726.726 0 0112 6h1.313a5.573 5.573 0 00-1.894-1.65c-.75-.4-1.556-.6-2.419-.6-1.463 0-2.703.51-3.722 1.528C4.26 6.297 3.75 7.538 3.75 9c0 1.463.51 2.703 1.528 3.722C6.297 13.74 7.538 14.25 9 14.25c1.188 0 2.25-.356 3.188-1.069a4.99 4.99 0 001.856-2.756.78.78 0 01.337-.45.815.815 0 01.544-.112.73.73 0 01.506.271.556.556 0 01.113.516c-.363 1.487-1.15 2.71-2.363 3.666-1.212.956-2.606 1.434-4.181 1.434zm.75-7.05l1.875 1.875a.711.711 0 01.206.525.711.711 0 01-.206.525.711.711 0 01-.525.206.711.711 0 01-.525-.206l-2.1-2.1a.75.75 0 01-.225-.544V6c0-.213.072-.39.216-.534A.726.726 0 019 5.25c.213 0 .39.072.534.216A.726.726 0 019.75 6v2.7z"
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
                <g>
                  <path
                    fill="currentColor"
                    d="M9 15.75a6.53 6.53 0 01-2.634-.534 6.86 6.86 0 01-2.138-1.444 6.862 6.862 0 01-1.444-2.138A6.53 6.53 0 012.25 9c0-.938.178-1.816.534-2.634a6.861 6.861 0 011.444-2.138 6.861 6.861 0 012.138-1.444A6.53 6.53 0 019 2.25c1.025 0 1.997.219 2.916.656a6.548 6.548 0 012.334 1.857V3.75c0-.212.072-.39.216-.534A.726.726 0 0115 3c.213 0 .39.072.534.216a.726.726 0 01.216.534v3c0 .213-.072.39-.216.534A.726.726 0 0115 7.5h-3a.726.726 0 01-.534-.216.726.726 0 01-.216-.534c0-.213.072-.39.216-.534A.726.726 0 0112 6h1.313a5.573 5.573 0 00-1.894-1.65c-.75-.4-1.556-.6-2.419-.6-1.463 0-2.703.51-3.722 1.528C4.26 6.297 3.75 7.538 3.75 9c0 1.463.51 2.703 1.528 3.722C6.297 13.74 7.538 14.25 9 14.25c1.188 0 2.25-.356 3.188-1.069a4.99 4.99 0 001.856-2.756.78.78 0 01.337-.45.815.815 0 01.544-.112.73.73 0 01.506.271.556.556 0 01.113.516c-.363 1.487-1.15 2.71-2.363 3.666-1.212.956-2.606 1.434-4.181 1.434zm.75-7.05l1.875 1.875a.711.711 0 01.206.525.711.711 0 01-.206.525.711.711 0 01-.525.206.711.711 0 01-.525-.206l-2.1-2.1a.75.75 0 01-.225-.544V6c0-.213.072-.39.216-.534A.726.726 0 019 5.25c.213 0 .39.072.534.216A.726.726 0 019.75 6v2.7z"
                  ></path>
                </g>
              </svg>
            ),
          href: "/change-log",
        },
        // isPersonalFinance
        //   ? null
        //   : {
        //       title: "Recycle Bin",
        //       Icon: ({ useFill }) =>
        //         useFill ? (
        //           <svg
        //             xmlns="http://www.w3.org/2000/svg"
        //             width="18"
        //             height="18"
        //             fill="none"
        //             viewBox="0 0 18 18"
        //           >
        //             <mask
        //               id="mask0_6175_10543"
        //               style={{ maskType: "alpha" }}
        //               width="18"
        //               height="18"
        //               x="0"
        //               y="0"
        //               maskUnits="userSpaceOnUse"
        //             >
        //               <path fill="#D9D9D9" d="M0 0H18V18H0z"></path>
        //             </mask>
        //             <g mask="url(#mask0_6175_10543)">
        //               <path
        //                 fill="currentColor"
        //                 d="M8.294 15.374H5.48c-.379 0-.7-.13-.962-.393a1.309 1.309 0 01-.393-.962v-9.52H3.89a.517.517 0 01-.388-.161.555.555 0 01-.155-.401c0-.155.054-.287.161-.397a.538.538 0 01.401-.166H6.75a.64.64 0 01.194-.47.64.64 0 01.47-.193h3.173a.64.64 0 01.47.194.64.64 0 01.194.47h2.84c.16 0 .294.053.402.161a.545.545 0 01.161.401c0 .16-.054.293-.161.4a.545.545 0 01-.401.162h-.216v3.204a4.158 4.158 0 00-.556-.106c-.211-.026-.4-.04-.57-.04V4.5h-7.5v9.52c0 .057.025.11.073.158a.22.22 0 00.158.072h2.302c.055.2.129.396.22.59.092.194.189.373.29.535zM7.558 6a.544.544 0 00-.4.162.545.545 0 00-.162.4v5.626c0 .16.054.293.161.4a.544.544 0 00.401.162c0-.657.094-1.203.281-1.637l.282-.652V6.563a.544.544 0 00-.162-.4.545.545 0 00-.401-.163zM9.88 8.422c.16-.103.34-.207.542-.311.201-.104.396-.182.583-.235V6.562a.544.544 0 00-.162-.4.545.545 0 00-.4-.163.543.543 0 00-.401.162.544.544 0 00-.162.4v1.861zm2.869 8.02c-1.022 0-1.893-.36-2.612-1.08a3.563 3.563 0 01-1.079-2.614c0-1.022.36-1.893 1.08-2.612a3.56 3.56 0 012.613-1.079c.505 0 .983.098 1.433.293.45.195.841.459 1.174.792.333.332.597.724.792 1.174.195.45.293.927.293 1.433 0 1.023-.36 1.895-1.08 2.614-.721.72-1.592 1.079-2.614 1.079zm.333-3.825v-1.743a.318.318 0 00-.1-.232.318.318 0 00-.464 0 .318.318 0 00-.1.232v1.728a.675.675 0 00.203.486l1.133 1.133c.066.065.142.099.23.101a.314.314 0 00.238-.101.324.324 0 00.105-.234.324.324 0 00-.105-.234l-1.14-1.136z"
        //               ></path>
        //             </g>
        //           </svg>
        //         ) : (
        //           <svg
        //             xmlns="http://www.w3.org/2000/svg"
        //             width="18"
        //             height="18"
        //             fill="none"
        //             viewBox="0 0 18 18"
        //           >
        //             <mask
        //               id="mask0_6175_10543"
        //               style={{ maskType: "alpha" }}
        //               width="18"
        //               height="18"
        //               x="0"
        //               y="0"
        //               maskUnits="userSpaceOnUse"
        //             >
        //               <path fill="#D9D9D9" d="M0 0H18V18H0z"></path>
        //             </mask>
        //             <g mask="url(#mask0_6175_10543)">
        //               <path
        //                 fill="currentColor"
        //                 d="M8.294 15.374H5.48c-.379 0-.7-.13-.962-.393a1.309 1.309 0 01-.393-.962v-9.52H3.89a.517.517 0 01-.388-.161.555.555 0 01-.155-.401c0-.155.054-.287.161-.397a.538.538 0 01.401-.166H6.75a.64.64 0 01.194-.47.64.64 0 01.47-.193h3.173a.64.64 0 01.47.194.64.64 0 01.194.47h2.84c.16 0 .294.053.402.161a.545.545 0 01.161.401c0 .16-.054.293-.161.4a.545.545 0 01-.401.162h-.216v3.204a4.158 4.158 0 00-.556-.106c-.211-.026-.4-.04-.57-.04V4.5h-7.5v9.52c0 .057.025.11.073.158a.22.22 0 00.158.072h2.302c.055.2.129.396.22.59.092.194.189.373.29.535zM7.558 6a.544.544 0 00-.4.162.545.545 0 00-.162.4v5.626c0 .16.054.293.161.4a.544.544 0 00.401.162c0-.657.094-1.203.281-1.637l.282-.652V6.563a.544.544 0 00-.162-.4.545.545 0 00-.401-.163zM9.88 8.422c.16-.103.34-.207.542-.311.201-.104.396-.182.583-.235V6.562a.544.544 0 00-.162-.4.545.545 0 00-.4-.163.543.543 0 00-.401.162.544.544 0 00-.162.4v1.861zm2.869 8.02c-1.022 0-1.893-.36-2.612-1.08a3.563 3.563 0 01-1.079-2.614c0-1.022.36-1.893 1.08-2.612a3.56 3.56 0 012.613-1.079c.505 0 .983.098 1.433.293.45.195.841.459 1.174.792.333.332.597.724.792 1.174.195.45.293.927.293 1.433 0 1.023-.36 1.895-1.08 2.614-.721.72-1.592 1.079-2.614 1.079zm.333-3.825v-1.743a.318.318 0 00-.1-.232.318.318 0 00-.464 0 .318.318 0 00-.1.232v1.728a.675.675 0 00.203.486l1.133 1.133c.066.065.142.099.23.101a.314.314 0 00.238-.101.324.324 0 00.105-.234.324.324 0 00-.105-.234l-1.14-1.136z"
        //               ></path>
        //             </g>
        //           </svg>
        //         ),
        //       href: "/recycle-bin",
        //     },
        {
          title: SETTINGS_LABEL,
          href: "/settings/general-settings",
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
                  id="mask0_3075_83123"
                  style={{ maskType: "alpha" }}
                  width="18"
                  height="18"
                  x="0"
                  y="0"
                  maskUnits="userSpaceOnUse"
                >
                  <path fill="#D9D9D9" d="M0 0H18V18H0z"></path>
                </mask>
                <g mask="url(#mask0_3075_83123)">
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
                  id="mask0_3075_51960"
                  style={{ maskType: "alpha" }}
                  width="18"
                  height="18"
                  x="0"
                  y="0"
                  maskUnits="userSpaceOnUse"
                >
                  <path fill="#D9D9D9" d="M0 0H18V18H0z"></path>
                </mask>
                <g mask="url(#mask0_3075_51960)">
                  <path
                    fill="currentColor"
                    d="M7.594 16.5a.7.7 0 01-.488-.188.748.748 0 01-.243-.468L6.638 14.1a2.847 2.847 0 01-.46-.225 6.181 6.181 0 01-.422-.281l-1.631.675a.738.738 0 01-.937-.3L1.8 11.55a.705.705 0 01-.094-.525.72.72 0 01.282-.45l1.406-1.069a1.79 1.79 0 01-.019-.253v-.506c0-.081.006-.166.019-.253L1.988 7.425a.72.72 0 01-.282-.45.705.705 0 01.094-.525l1.388-2.419a.738.738 0 01.937-.3l1.631.675c.138-.1.282-.193.432-.281.15-.088.3-.163.45-.225l.225-1.744a.747.747 0 01.243-.469.7.7 0 01.488-.187h2.812a.7.7 0 01.488.188.747.747 0 01.243.468l.226 1.744c.162.063.315.137.459.225.144.088.284.181.422.281l1.631-.675a.738.738 0 01.938.3L16.2 6.45c.1.162.131.337.094.525a.72.72 0 01-.282.45l-1.406 1.069c.013.087.019.172.019.253v.506a.92.92 0 01-.037.253l1.406 1.069a.72.72 0 01.281.45.705.705 0 01-.094.525l-1.387 2.4a.78.78 0 01-.422.338.718.718 0 01-.534-.02l-1.594-.674c-.138.1-.281.194-.431.281-.15.088-.3.162-.45.225l-.226 1.744a.747.747 0 01-.243.469.7.7 0 01-.488.187H7.594zM8.25 15h1.481l.263-1.988c.387-.1.747-.246 1.078-.44.331-.194.634-.428.91-.703l1.856.768.73-1.274-1.612-1.22c.063-.174.107-.359.132-.552a4.61 4.61 0 000-1.182 2.647 2.647 0 00-.132-.553l1.613-1.218-.732-1.276-1.856.788a4.167 4.167 0 00-.91-.722 4.204 4.204 0 00-1.077-.44L9.75 3H8.269l-.263 1.987c-.387.1-.747.247-1.078.441a4.482 4.482 0 00-.91.703l-1.855-.769-.732 1.276 1.613 1.2a3.052 3.052 0 00-.131.562 4.545 4.545 0 000 1.181c.025.188.068.375.13.563l-1.612 1.219.732 1.274 1.856-.787c.275.287.578.528.91.722.33.194.69.34 1.077.44L8.25 15zm.788-3.375a2.53 2.53 0 001.856-.769A2.53 2.53 0 0011.662 9a2.53 2.53 0 00-.768-1.856 2.53 2.53 0 00-1.856-.769c-.738 0-1.36.256-1.866.769A2.545 2.545 0 006.412 9c0 .725.254 1.344.76 1.856.506.513 1.128.769 1.866.769z"
                  ></path>
                </g>
              </svg>
            );
          },
        },
      ],
    },
  ];
}

const ReferAndEarnDialog = ({ open, onOpenChange }) => {
  const { t } = useTranslation();
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContentBase className="space-y-2">
        <Image
          src="/img/info-icon.png"
          width={48}
          height={48}
          alt="Info Icon"
        />
        <AlertDialogTitle>
          {t("referAndEarnIsAvailableOnMobile")}
        </AlertDialogTitle>
        <AlertDialogDescription>
          {t("referAndEarnIsAvailableOnMobileDescription")}
        </AlertDialogDescription>
        <AlertDialogFooter>
          <AlertDialogCancel asChild>
            <Button size="2" intent="outline">
              {t("gotIt")}
            </Button>
          </AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContentBase>
    </AlertDialog>
  );
};

const AppUpdateRequiredDialog = ({ open, onOpenChange }) => {
  const { t } = useTranslation();
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContentBasic
        title={t("mobileAppUpdateRequired")}
        description={t("mobileAppUpdateRequiredDescription")}
      >
        <AlertDialogFooter>
          <AlertDialogCancel asChild>
            <Button size="2" intent="outline">
              {t("gotIt")}
            </Button>
          </AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContentBasic>
    </AlertDialog>
  );
};

export { Sidebar };

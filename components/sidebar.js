import { useCallback, useState } from "react";
import Link from "next/link";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { cn } from "@/lib/utils";
import Image from "next/image";
import VisuallyHidden from "./ui/visually-hidden";
import { useKeyPress } from "@/hooks/use-key-press";
import { DoubleChevronLeftIcon, MenuIcon } from "./icons";
import { usePathname } from "next/navigation";

const SIDEBAR_WIDTH = 260;

function SidebarLogo() {
  // showing suitable logo through css
  return (
    <Link href="/">
      <div data-hide-on-theme="light">
        <Image
          alt="Logo for karobar"
          width={132}
          height={24}
          src="/img/karobar-dark.png"
        />
      </div>
      <div data-hide-on-theme="dark-and-classic">
        <Image
          alt="Logo for karobar"
          width={132}
          height={24}
          src={"/img/karobar-light.png"}
        />
      </div>
    </Link>
  );
}

export default function Sidebar({ isOpen, handleToggleSidebar }) {
  const pathname = usePathname();
  const [activeHref, setActiveHref] = useState(() => pathname);

  const handleKeyPress = useCallback(
    (event) => {
      // since \ is used for escaping special character's in javascript
      // we have to use use two \\ for javascript compiler to treat it as a \ character
      if (event.ctrlKey && event.key == "\\") {
        handleToggleSidebar();
      }
    },
    [handleToggleSidebar]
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

  useKeyPress("keydown", handleKeyPress);
  return (
    <MotionConfig
      transition={{
        duration: 0.4,
        type: "tween",
        ease: [0.77, 0, 0.175, 1],
      }}
    >
      {/* it helps to have that grow and shrink effect for main content */}
      <motion.div
        className="flex-shrink-0"
        initial={false}
        animate={{ width: isOpen ? SIDEBAR_WIDTH : 0 }}
      />

      {/* it is fixed and sit on top of the above sibling node */}
      <motion.aside
        initial={false}
        animate={{ x: isOpen ? "0%" : "-100%" }}
        style={{ width: SIDEBAR_WIDTH }}
        className="fixed inset-y-0 left-0 bg-sidebar-neutral-2 border-r border-border flex flex-col"
      >
        <div className="flex items-center justify-between h-16 px-6 py-4">
          <SidebarLogo />
          <button
            onClick={handleToggleSidebar}
            className="relative group transition-colors text-sidebar-neutral-12"
          >
            <MenuIcon className="transition-all group-hover:opacity-0" />
            <DoubleChevronLeftIcon className="rotate-180 text-icon-active transition-all  absolute inset-0 group-hover:opacity-100 opacity-0 " />
            <VisuallyHidden>Menu</VisuallyHidden>
          </button>{" "}
        </div>
        <div className="px-3 py-4">
          <ul className="flex-grow space-y-4">
            {sideBarOptions.map(({ title, categories }) => (
              <ul key={title}>
                <li className="flex gap-2.5 flex-col">
                  <h2 className="px-4 py-2 text-sm text-sidebar-neutral-10">
                    {title}
                  </h2>
                  <ul className="space-y-1.5">
                    {categories.map((option) => (
                      <SideBarItem
                        activeHref={activeHref}
                        updateActiveHref={updateActiveHref}
                        level={1}
                        key={option.title}
                        {...option}
                      />
                    ))}
                  </ul>
                </li>
              </ul>
            ))}
          </ul>
        </div>
      </motion.aside>
    </MotionConfig>
  );
}

function SideBarItem({
  title,
  Icon,
  href,
  categories,
  level,
  activeHref,
  updateActiveHref,
}) {
  const isExpandable = !!categories?.length;

  const itemHref = isExpandable
    ? categories.find((category) => Boolean(category.href)).href
    : href;

  const isActive =
    (isExpandable &&
      categories.map((category) => category.href).includes(activeHref)) ||
    href === activeHref;

  return (
    <li className="flex flex-col text-16">
      <Link
        href={itemHref}
        style={{
          paddingLeft: level === 1 ? "16px" : "48px",
        }}
        onClick={() => updateActiveHref(itemHref, isExpandable)}
        className={cn(
          "pr-4 flex items-center gap-x-3 py-2  rounded-3 text-sidebar-neutral-11 ",
          isActive
            ? level === 1
              ? "bg-sidebar-primary-9 font-medium text-white"
              : "text-sidebar-active-text font-medium hover:bg-sidebar-neutral-alpha-5"
            : "hover:bg-sidebar-neutral-alpha-5"
        )}
      >
        {Icon && <Icon useFill={isActive} />}
        <h2 className="leading-6 ">{title}</h2>
        {isExpandable && (
          <span
            className={cn(
              "ml-auto  transition-transform",
              isActive && "rotate-90"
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
              {categories?.map((option) => (
                <SideBarItem
                  key={option.title}
                  level={level + 1}
                  activeHref={activeHref}
                  updateActiveHref={updateActiveHref}
                  {...option}
                />
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
}

const sideBarOptions = [
  {
    title: "Business",
    categories: [
      {
        title: "Dashboard",
        Icon: ({ useFill }) =>
          useFill ? (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              fill="none"
              viewBox="0 0 24 24"
            >
              <g>
                <mask
                  id="mask0_1650_1670"
                  style={{ maskType: "alpha" }}
                  width="24"
                  height="24"
                  x="0"
                  y="0"
                  maskUnits="userSpaceOnUse"
                >
                  <path fill="#D9D9D9" d="M0 0H24V24H0z"></path>
                </mask>
                <g mask="url(#mask0_1650_1670)">
                  <path
                    fill="currentcolor"
                    d="M5 11c-.55 0-1.02-.196-1.413-.588A1.926 1.926 0 013 9V5c0-.55.196-1.02.587-1.413A1.926 1.926 0 015 3h4c.55 0 1.02.196 1.412.587C10.804 3.98 11 4.45 11 5v4c0 .55-.196 1.02-.588 1.412A1.926 1.926 0 019 11H5zm0 10c-.55 0-1.02-.196-1.413-.587A1.926 1.926 0 013 19v-4c0-.55.196-1.02.587-1.412A1.926 1.926 0 015 13h4c.55 0 1.02.196 1.412.588.392.391.588.862.588 1.412v4c0 .55-.196 1.02-.588 1.413A1.926 1.926 0 019 21H5zm10-10c-.55 0-1.02-.196-1.412-.588A1.926 1.926 0 0113 9V5c0-.55.196-1.02.588-1.413A1.926 1.926 0 0115 3h4c.55 0 1.02.196 1.413.587C20.803 3.98 21 4.45 21 5v4c0 .55-.196 1.02-.587 1.412A1.926 1.926 0 0119 11h-4zm0 10c-.55 0-1.02-.196-1.412-.587A1.926 1.926 0 0113 19v-4c0-.55.196-1.02.588-1.412A1.926 1.926 0 0115 13h4c.55 0 1.02.196 1.413.588.391.391.587.862.587 1.412v4c0 .55-.196 1.02-.587 1.413A1.926 1.926 0 0119 21h-4z"
                  ></path>
                </g>
              </g>
            </svg>
          ) : (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              fill="none"
              viewBox="0 0 24 24"
            >
              <g>
                <mask
                  id="mask0_1650_1663"
                  style={{ maskType: "alpha" }}
                  width="24"
                  height="24"
                  x="0"
                  y="0"
                  maskUnits="userSpaceOnUse"
                >
                  <path fill="#D9D9D9" d="M0 0H24V24H0z"></path>
                </mask>
                <g mask="url(#mask0_1650_1663)">
                  <path
                    fill="currentcolor"
                    d="M5 11c-.55 0-1.02-.196-1.413-.588A1.926 1.926 0 013 9V5c0-.55.196-1.02.587-1.413A1.926 1.926 0 015 3h4c.55 0 1.02.196 1.412.587C10.804 3.98 11 4.45 11 5v4c0 .55-.196 1.02-.588 1.412A1.926 1.926 0 019 11H5zm0 10c-.55 0-1.02-.196-1.413-.587A1.926 1.926 0 013 19v-4c0-.55.196-1.02.587-1.412A1.926 1.926 0 015 13h4c.55 0 1.02.196 1.412.588.392.391.588.862.588 1.412v4c0 .55-.196 1.02-.588 1.413A1.926 1.926 0 019 21H5zm10-10c-.55 0-1.02-.196-1.412-.588A1.926 1.926 0 0113 9V5c0-.55.196-1.02.588-1.413A1.926 1.926 0 0115 3h4c.55 0 1.02.196 1.413.587C20.803 3.98 21 4.45 21 5v4c0 .55-.196 1.02-.587 1.412A1.926 1.926 0 0119 11h-4zm0 10c-.55 0-1.02-.196-1.412-.587A1.926 1.926 0 0113 19v-4c0-.55.196-1.02.588-1.412A1.926 1.926 0 0115 13h4c.55 0 1.02.196 1.413.588.391.391.587.862.587 1.412v4c0 .55-.196 1.02-.587 1.413A1.926 1.926 0 0119 21h-4zM5 9h4V5H5v4zm10 0h4V5h-4v4zm0 10h4v-4h-4v4zM5 19h4v-4H5v4z"
                  ></path>
                </g>
              </g>
            </svg>
          ),
        href: "/",
      },

      {
        title: "Parties",
        Icon: ({ useFill }) =>
          useFill ? (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              fill="none"
              viewBox="0 0 24 24"
            >
              <g>
                <mask
                  id="mask0_1650_2099"
                  style={{ maskType: "alpha" }}
                  width="24"
                  height="24"
                  x="0"
                  y="0"
                  maskUnits="userSpaceOnUse"
                >
                  <path fill="#D9D9D9" d="M0 0H24V24H0z"></path>
                </mask>
                <g mask="url(#mask0_1650_2099)">
                  <path
                    fill="#fff"
                    d="M12 12c-1.1 0-2.042-.392-2.825-1.175C8.392 10.042 8 9.1 8 8s.392-2.042 1.175-2.825C9.958 4.392 10.9 4 12 4s2.042.392 2.825 1.175C15.608 5.958 16 6.9 16 8s-.392 2.042-1.175 2.825C14.042 11.608 13.1 12 12 12zm-8 6v-.8c0-.567.146-1.087.438-1.563.291-.475.679-.837 1.162-1.087a14.843 14.843 0 013.15-1.163A13.76 13.76 0 0112 13c1.1 0 2.183.13 3.25.387 1.067.259 2.117.646 3.15 1.163.483.25.87.612 1.163 1.087.291.476.437.996.437 1.563v.8c0 .55-.196 1.02-.587 1.413A1.926 1.926 0 0118 20H6c-.55 0-1.02-.196-1.412-.587A1.926 1.926 0 014 18z"
                  ></path>
                </g>
              </g>
            </svg>
          ) : (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              fill="none"
              viewBox="0 0 24 24"
            >
              <g>
                <mask
                  id="mask0_1650_2125"
                  style={{ maskType: "alpha" }}
                  width="24"
                  height="24"
                  x="0"
                  y="0"
                  maskUnits="userSpaceOnUse"
                >
                  <path fill="#D9D9D9" d="M0 0H24V24H0z"></path>
                </mask>
                <g mask="url(#mask0_1650_2125)">
                  <path
                    fill="currentcolor"
                    d="M12 12c-1.1 0-2.042-.392-2.825-1.175C8.392 10.042 8 9.1 8 8s.392-2.042 1.175-2.825C9.958 4.392 10.9 4 12 4s2.042.392 2.825 1.175C15.608 5.958 16 6.9 16 8s-.392 2.042-1.175 2.825C14.042 11.608 13.1 12 12 12zm-8 6v-.8c0-.567.146-1.087.438-1.563.291-.475.679-.837 1.162-1.087a14.843 14.843 0 013.15-1.163A13.76 13.76 0 0112 13c1.1 0 2.183.13 3.25.387 1.067.259 2.117.646 3.15 1.163.483.25.87.612 1.163 1.087.291.476.437.996.437 1.563v.8c0 .55-.196 1.02-.587 1.413A1.926 1.926 0 0118 20H6c-.55 0-1.02-.196-1.412-.587A1.926 1.926 0 014 18zm2 0h12v-.8a.973.973 0 00-.5-.85c-.9-.45-1.808-.787-2.725-1.012a11.6 11.6 0 00-5.55 0c-.917.225-1.825.562-2.725 1.012a.973.973 0 00-.5.85v.8zm6-8c.55 0 1.02-.196 1.412-.588C13.804 9.021 14 8.55 14 8c0-.55-.196-1.02-.588-1.412A1.926 1.926 0 0012 6c-.55 0-1.02.196-1.412.588A1.926 1.926 0 0010 8c0 .55.196 1.02.588 1.412.391.392.862.588 1.412.588z"
                  ></path>
                </g>
              </g>
            </svg>
          ),
        href: "/parties",
      },
      {
        title: "Inventory",
        Icon: ({ useFill }) =>
          useFill ? (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              fill="none"
              viewBox="0 0 24 24"
            >
              <g>
                <mask
                  id="mask0_1650_2130"
                  style={{ maskType: "alpha" }}
                  width="24"
                  height="24"
                  x="0"
                  y="0"
                  maskUnits="userSpaceOnUse"
                >
                  <path fill="#D9D9D9" d="M0 0H24V24H0z"></path>
                </mask>
                <g mask="url(#mask0_1650_2130)">
                  <path
                    fill="#fff"
                    d="M5 22c-.55 0-1.02-.196-1.413-.587A1.926 1.926 0 013 20V8.725c-.3-.183-.542-.42-.725-.713A1.862 1.862 0 012 7V4c0-.55.196-1.02.587-1.413A1.926 1.926 0 014 2h16c.55 0 1.02.196 1.413.587C21.803 2.98 22 3.45 22 4v3c0 .383-.092.72-.275 1.012-.183.292-.425.53-.725.713V20c0 .55-.196 1.02-.587 1.413A1.926 1.926 0 0119 22H5zM4 7h16V4H4v3zm6 7h4c.283 0 .52-.096.713-.287A.968.968 0 0015 13a.968.968 0 00-.287-.713A.968.968 0 0014 12h-4a.967.967 0 00-.713.287A.968.968 0 009 13c0 .283.096.52.287.713.192.191.43.287.713.287z"
                  ></path>
                </g>
              </g>
            </svg>
          ) : (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              fill="none"
              viewBox="0 0 24 24"
            >
              <g>
                <mask
                  id="mask0_1650_2121"
                  style={{ maskType: "alpha" }}
                  width="24"
                  height="24"
                  x="0"
                  y="0"
                  maskUnits="userSpaceOnUse"
                >
                  <path fill="#D9D9D9" d="M0 0H24V24H0z"></path>
                </mask>
                <g mask="url(#mask0_1650_2121)">
                  <path
                    fill="currentcolor"
                    d="M5 22c-.55 0-1.02-.196-1.413-.587A1.926 1.926 0 013 20V8.725c-.3-.183-.542-.42-.725-.713A1.862 1.862 0 012 7V4c0-.55.196-1.02.587-1.413A1.926 1.926 0 014 2h16c.55 0 1.02.196 1.413.587C21.803 2.98 22 3.45 22 4v3c0 .383-.092.72-.275 1.012-.183.292-.425.53-.725.713V20c0 .55-.196 1.02-.587 1.413A1.926 1.926 0 0119 22H5zM5 9v11h14V9H5zM4 7h16V4H4v3zm6 7h4c.283 0 .52-.096.713-.287A.968.968 0 0015 13a.968.968 0 00-.287-.713A.968.968 0 0014 12h-4a.967.967 0 00-.713.287A.968.968 0 009 13c0 .283.096.52.287.713.192.191.43.287.713.287z"
                  ></path>
                </g>
              </g>
            </svg>
          ),
        categories: [
          {
            title: "Sub Inventory",
            href: "/demo-inventory",
          },
          {
            title: "Dummy",
            href: "/inventory",
          },
        ],
      },
      {
        title: "Sales",
        Icon({ useFill }) {
          return useFill ? (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="20"
              height="20"
              viewBox="0 0 20 20"
              fill="none"
            >
              <path
                d="M12.25 19.4C11.8667 19.7833 11.3917 19.975 10.825 19.975C10.2583 19.975 9.78333 19.7833 9.4 19.4L0.6 10.6C0.416667 10.4167 0.270833 10.2 0.1625 9.95C0.0541667 9.7 0 9.43333 0 9.15V2C0 1.45 0.195833 0.979167 0.5875 0.5875C0.979167 0.195833 1.45 0 2 0H9.15C9.43333 0 9.7 0.0541667 9.95 0.1625C10.2 0.270833 10.4167 0.416667 10.6 0.6L19.4 9.425C19.7833 9.80833 19.975 10.2792 19.975 10.8375C19.975 11.3958 19.7833 11.8667 19.4 12.25L12.25 19.4ZM4.5 6C4.91667 6 5.27083 5.85417 5.5625 5.5625C5.85417 5.27083 6 4.91667 6 4.5C6 4.08333 5.85417 3.72917 5.5625 3.4375C5.27083 3.14583 4.91667 3 4.5 3C4.08333 3 3.72917 3.14583 3.4375 3.4375C3.14583 3.72917 3 4.08333 3 4.5C3 4.91667 3.14583 5.27083 3.4375 5.5625C3.72917 5.85417 4.08333 6 4.5 6Z"
                fill="currentcolor"
              />
            </svg>
          ) : (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="20"
              height="20"
              viewBox="0 0 20 20"
              fill="none"
            >
              <path
                d="M12.25 19.4C11.8667 19.7833 11.3917 19.975 10.825 19.975C10.2583 19.975 9.78333 19.7833 9.4 19.4L0.6 10.6C0.416667 10.4167 0.270833 10.2 0.1625 9.95C0.0541667 9.7 0 9.43333 0 9.15V2C0 1.45 0.195833 0.979167 0.5875 0.5875C0.979167 0.195833 1.45 0 2 0H9.15C9.43333 0 9.7 0.0541667 9.95 0.1625C10.2 0.270833 10.4167 0.416667 10.6 0.6L19.4 9.425C19.7833 9.80833 19.975 10.2792 19.975 10.8375C19.975 11.3958 19.7833 11.8667 19.4 12.25L12.25 19.4ZM10.825 18L17.975 10.85L9.15 2H2V9.15L10.825 18ZM4.5 6C4.91667 6 5.27083 5.85417 5.5625 5.5625C5.85417 5.27083 6 4.91667 6 4.5C6 4.08333 5.85417 3.72917 5.5625 3.4375C5.27083 3.14583 4.91667 3 4.5 3C4.08333 3 3.72917 3.14583 3.4375 3.4375C3.14583 3.72917 3 4.08333 3 4.5C3 4.91667 3.14583 5.27083 3.4375 5.5625C3.72917 5.85417 4.08333 6 4.5 6Z"
                fill="currentcolor"
              />
            </svg>
          );
        },
        categories: [
          {
            title: "Sales Invoices",
            href: "/sales-invoices",
          },
          // {
          //   title: "Payment In",
          //   href: "/payment-in",
          // },
          // {
          //   title: "Quotations",
          //   href: "/quotations",
          // },
          // {
          //   title: "Sales Return",
          //   href: "/sales-return",
          // },
        ],
      },

      // {
      //   title: "Purchase",
      //   Icon({ useFill }) {
      //     return useFill ? (
      //       <svg
      //         xmlns="http://www.w3.org/2000/svg"
      //         width="24"
      //         height="24"
      //         fill="none"
      //         viewBox="0 0 24 24"
      //       >
      //         <mask
      //           id="mask0_1650_2098"
      //           style={{ maskType: "alpha" }}
      //           width="24"
      //           height="24"
      //           x="0"
      //           y="0"
      //           maskUnits="userSpaceOnUse"
      //         >
      //           <path fill="#D9D9D9" d="M0 0H24V24H0z"></path>
      //         </mask>
      //         <g mask="url(#mask0_1650_2098)">
      //           <path
      //             fill="#fff"
      //             d="M7 22c-.55 0-1.02-.196-1.412-.587A1.926 1.926 0 015 20c0-.55.196-1.02.588-1.413A1.926 1.926 0 017 18c.55 0 1.02.196 1.412.587C8.804 18.98 9 19.45 9 20s-.196 1.02-.588 1.413A1.926 1.926 0 017 22zm10 0c-.55 0-1.02-.196-1.412-.587A1.926 1.926 0 0115 20c0-.55.196-1.02.588-1.413A1.926 1.926 0 0117 18c.55 0 1.02.196 1.413.587.391.392.587.863.587 1.413s-.196 1.02-.587 1.413A1.926 1.926 0 0117 22zM5.2 4h14.75c.383 0 .675.17.875.513.2.341.208.687.025 1.037l-3.55 6.4c-.183.333-.43.592-.738.775A1.945 1.945 0 0115.55 13H8.1L7 15h11c.283 0 .52.096.712.287.192.192.288.43.288.713s-.096.52-.288.712A.968.968 0 0118 17H7c-.75 0-1.317-.33-1.7-.988-.383-.658-.4-1.312-.05-1.962L6.6 11.6 3 4H2a.968.968 0 01-.712-.288A.968.968 0 011 3c0-.283.096-.52.288-.712A.968.968 0 012 2h1.625c.183 0 .358.05.525.15.167.1.292.242.375.425L5.2 4z"
      //           ></path>
      //         </g>
      //       </svg>
      //     ) : (
      //       <svg
      //         xmlns="http://www.w3.org/2000/svg"
      //         width="24"
      //         height="24"
      //         fill="none"
      //         viewBox="0 0 24 24"
      //       >
      //         <mask
      //           id="mask0_1650_2094"
      //           style={{ maskType: "alpha" }}
      //           width="24"
      //           height="24"
      //           x="0"
      //           y="0"
      //           maskUnits="userSpaceOnUse"
      //         >
      //           <path fill="#D9D9D9" d="M0 0H24V24H0z"></path>
      //         </mask>
      //         <g mask="url(#mask0_1650_2094)">
      //           <path
      //             fill="#65636D"
      //             d="M7 22c-.55 0-1.02-.196-1.412-.587A1.926 1.926 0 015 20c0-.55.196-1.02.588-1.413A1.926 1.926 0 017 18c.55 0 1.02.196 1.412.587C8.804 18.98 9 19.45 9 20s-.196 1.02-.588 1.413A1.926 1.926 0 017 22zm10 0c-.55 0-1.02-.196-1.412-.587A1.926 1.926 0 0115 20c0-.55.196-1.02.588-1.413A1.926 1.926 0 0117 18c.55 0 1.02.196 1.413.587.391.392.587.863.587 1.413s-.196 1.02-.587 1.413A1.926 1.926 0 0117 22zM6.15 6l2.4 5h7l2.75-5H6.15zM5.2 4h14.75c.383 0 .675.17.875.513.2.341.208.687.025 1.037l-3.55 6.4c-.183.333-.43.592-.738.775A1.945 1.945 0 0115.55 13H8.1L7 15h11c.283 0 .52.096.712.287.192.192.288.43.288.713s-.096.52-.288.712A.968.968 0 0118 17H7c-.75 0-1.317-.33-1.7-.988-.383-.658-.4-1.312-.05-1.962L6.6 11.6 3 4H2a.968.968 0 01-.712-.288A.968.968 0 011 3c0-.283.096-.52.288-.712A.968.968 0 012 2h1.625c.183 0 .358.05.525.15.167.1.292.242.375.425L5.2 4z"
      //           ></path>
      //         </g>
      //       </svg>
      //     );
      //   },
      //   categories: [
      //     {
      //       title: "Purchase",
      //       href: "/purchase",
      //     },
      //     {
      //       title: "Payment Out",
      //       href: "/payment-out",
      //     },
      //     {
      //       title: "Payment Return",
      //       href: "/payment-return",
      //     },
      //   ],
      // },

      {
        title: "Expense",
        Icon({ useFill }) {
          return useFill ? (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              fill="none"
              viewBox="0 0 24 24"
            >
              <mask
                id="mask0_1650_2124"
                style={{ maskType: "alpha" }}
                width="24"
                height="24"
                x="0"
                y="0"
                maskUnits="userSpaceOnUse"
              >
                <path fill="#D9D9D9" d="M0 0H24V24H0z"></path>
              </mask>
              <g mask="url(#mask0_1650_2124)">
                <path
                  fill="currentcolor"
                  d="M5 21c-.55 0-1.02-.196-1.413-.587A1.926 1.926 0 013 19V5c0-.55.196-1.02.587-1.413A1.926 1.926 0 015 3h14c.55 0 1.02.196 1.413.587C20.803 3.98 21 4.45 21 5h-8c-1.183 0-2.146.37-2.887 1.112C9.37 6.854 9 7.817 9 9v6c0 1.183.37 2.146 1.113 2.887C10.854 18.63 11.817 19 13 19h8c0 .55-.196 1.02-.587 1.413A1.926 1.926 0 0119 21H5zm8-4c-.55 0-1.02-.196-1.412-.587A1.926 1.926 0 0111 15V9c0-.55.196-1.02.588-1.412A1.926 1.926 0 0113 7h7c.55 0 1.02.196 1.413.588.391.391.587.862.587 1.412v6c0 .55-.196 1.02-.587 1.413A1.926 1.926 0 0120 17h-7zm3-3.5c.433 0 .792-.142 1.075-.425.283-.283.425-.642.425-1.075 0-.433-.142-.792-.425-1.075-.283-.283-.642-.425-1.075-.425-.433 0-.792.142-1.075.425-.283.283-.425.642-.425 1.075 0 .433.142.792.425 1.075.283.283.642.425 1.075.425z"
                ></path>
              </g>
            </svg>
          ) : (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              fill="none"
              viewBox="0 0 24 24"
            >
              <mask
                id="mask0_1650_2106"
                style={{ maskType: "alpha" }}
                width="24"
                height="24"
                x="0"
                y="0"
                maskUnits="userSpaceOnUse"
              >
                <path fill="#D9D9D9" d="M0 0H24V24H0z"></path>
              </mask>
              <g mask="url(#mask0_1650_2106)">
                <path
                  fill="currentcolor"
                  d="M5 21c-.55 0-1.02-.196-1.413-.587A1.926 1.926 0 013 19V5c0-.55.196-1.02.587-1.413A1.926 1.926 0 015 3h14c.55 0 1.02.196 1.413.587C20.803 3.98 21 4.45 21 5v2.5h-2V5H5v14h14v-2.5h2V19c0 .55-.196 1.02-.587 1.413A1.926 1.926 0 0119 21H5zm8-4c-.55 0-1.02-.196-1.412-.587A1.926 1.926 0 0111 15V9c0-.55.196-1.02.588-1.412A1.926 1.926 0 0113 7h7c.55 0 1.02.196 1.413.588.391.391.587.862.587 1.412v6c0 .55-.196 1.02-.587 1.413A1.926 1.926 0 0120 17h-7zm7-2V9h-7v6h7zm-4-1.5c.417 0 .77-.146 1.063-.438.291-.291.437-.645.437-1.062 0-.417-.146-.77-.438-1.063A1.446 1.446 0 0016 10.5c-.417 0-.77.146-1.063.438A1.446 1.446 0 0014.5 12c0 .417.146.77.438 1.063.291.291.645.437 1.062.437z"
                ></path>
              </g>
            </svg>
          );
        },
        href: "/expense",
      },
    ],
  },
  {
    title: "Others",
    categories: [
      {
        title: "Help & Supports",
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
                    fill="#fff"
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
              <g>
                <mask
                  id="mask0_2174_6137"
                  style={{ maskType: "alpha" }}
                  width="18"
                  height="18"
                  x="0"
                  y="0"
                  maskUnits="userSpaceOnUse"
                >
                  <path fill="#D9D9D9" d="M0 0H18V18H0z"></path>
                </mask>
                <g mask="url(#mask0_2174_6137)">
                  <path
                    fill="#65636D"
                    d="M9 15.75a.726.726 0 01-.534-.216A.726.726 0 018.25 15c0-.213.072-.39.216-.534A.726.726 0 019 14.25h5.25V8.925c0-1.463-.51-2.703-1.528-3.722C11.703 4.184 10.462 3.675 9 3.675c-1.463 0-2.703.51-3.722 1.528C4.26 6.222 3.75 7.463 3.75 8.925v3.825c0 .213-.072.39-.216.534A.726.726 0 013 13.5c-.413 0-.766-.147-1.06-.44A1.445 1.445 0 011.5 12v-1.5c0-.262.066-.51.197-.74.131-.232.316-.416.553-.554l.056-.993c.1-.85.347-1.638.74-2.363a7.107 7.107 0 011.482-1.894A6.58 6.58 0 016.572 2.7 6.62 6.62 0 019 2.25c.85 0 1.656.15 2.419.45.762.3 1.444.716 2.043 1.247a6.73 6.73 0 011.482 1.884c.387.725.637 1.513.75 2.363l.056.975c.238.112.422.281.553.506.131.225.197.462.197.712v1.726c0 .25-.066.487-.197.712a1.24 1.24 0 01-.553.506v.919c0 .412-.147.766-.44 1.06-.294.293-.648.44-1.06.44H9zM6.75 10.5a.726.726 0 01-.534-.216A.726.726 0 016 9.75c0-.213.072-.39.216-.534A.726.726 0 016.75 9c.213 0 .39.072.534.216a.726.726 0 01.216.534c0 .213-.072.39-.216.534a.726.726 0 01-.534.216zm4.5 0a.726.726 0 01-.534-.216.726.726 0 01-.216-.534c0-.213.072-.39.216-.534A.726.726 0 0111.25 9c.213 0 .39.072.534.216A.726.726 0 0112 9.75c0 .213-.072.39-.216.534a.726.726 0 01-.534.216zM4.519 9.338c-.088-1.325.312-2.463 1.2-3.413.887-.95 1.994-1.425 3.318-1.425 1.113 0 2.091.353 2.935 1.06.844.706 1.353 1.609 1.528 2.709a5.92 5.92 0 01-3.14-.919 5.974 5.974 0 01-2.204-2.438c-.2 1-.622 1.891-1.265 2.672a5.995 5.995 0 01-2.372 1.754z"
                  ></path>
                </g>
              </g>
            </svg>
          ),
        href: "/help-and-supports",
      },
      {
        title: "Tutorials",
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
                    fill="#fff"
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
                    fill="#65636D"
                    d="M13.144 7.969a.529.529 0 00.262-.469c0-.2-.087-.356-.262-.469L9.488 4.688a.516.516 0 00-.572-.029.529.529 0 00-.291.497v4.688c0 .225.097.39.29.497a.516.516 0 00.573-.028l3.656-2.344zM6 13.5c-.412 0-.766-.147-1.06-.44A1.445 1.445 0 014.5 12V3c0-.413.147-.766.44-1.06.294-.293.647-.44 1.06-.44h9c.412 0 .766.147 1.06.44.293.294.44.647.44 1.06v9c0 .412-.147.766-.44 1.06-.294.293-.647.44-1.06.44H6zM6 12h9V3H6v9zm-3 4.5c-.413 0-.766-.147-1.06-.44A1.445 1.445 0 011.5 15V5.25c0-.213.072-.39.216-.534A.726.726 0 012.25 4.5c.212 0 .39.072.534.216A.726.726 0 013 5.25V15h9.75c.213 0 .39.072.534.216a.726.726 0 01.216.534c0 .213-.072.39-.216.534a.726.726 0 01-.534.216H3z"
                  ></path>
                </g>
              </g>
            </svg>
          ),
        href: "/tutorials",
      },
      {
        title: "What's New",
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
                  fill="#fff"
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
                  fill="#65636D"
                  d="M9 15.75a6.53 6.53 0 01-2.634-.534 6.86 6.86 0 01-2.138-1.444 6.862 6.862 0 01-1.444-2.138A6.53 6.53 0 012.25 9c0-.938.178-1.816.534-2.634a6.861 6.861 0 011.444-2.138 6.861 6.861 0 012.138-1.444A6.53 6.53 0 019 2.25c1.025 0 1.997.219 2.916.656a6.548 6.548 0 012.334 1.857V3.75c0-.212.072-.39.216-.534A.726.726 0 0115 3c.213 0 .39.072.534.216a.726.726 0 01.216.534v3c0 .213-.072.39-.216.534A.726.726 0 0115 7.5h-3a.726.726 0 01-.534-.216.726.726 0 01-.216-.534c0-.213.072-.39.216-.534A.726.726 0 0112 6h1.313a5.573 5.573 0 00-1.894-1.65c-.75-.4-1.556-.6-2.419-.6-1.463 0-2.703.51-3.722 1.528C4.26 6.297 3.75 7.538 3.75 9c0 1.463.51 2.703 1.528 3.722C6.297 13.74 7.538 14.25 9 14.25c1.188 0 2.25-.356 3.188-1.069a4.99 4.99 0 001.856-2.756.78.78 0 01.337-.45.815.815 0 01.544-.112.73.73 0 01.506.271.556.556 0 01.113.516c-.363 1.487-1.15 2.71-2.363 3.666-1.212.956-2.606 1.434-4.181 1.434zm.75-7.05l1.875 1.875a.711.711 0 01.206.525.711.711 0 01-.206.525.711.711 0 01-.525.206.711.711 0 01-.525-.206l-2.1-2.1a.75.75 0 01-.225-.544V6c0-.213.072-.39.216-.534A.726.726 0 019 5.25c.213 0 .39.072.534.216A.726.726 0 019.75 6v2.7z"
                ></path>
              </g>
            </svg>
          ),
        href: "/change-log",
      },
    ],
  },
];

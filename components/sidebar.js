import { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { cn } from "@/lib/utils";
import Image from "next/image";
import VisuallyHidden from "./ui/visually-hidden";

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
      <div data-hide-on-theme="dark-and-semi-light">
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
  useEffect(() => {
    // since \ is used for escaping special character's in javascript
    // we have to use use two \\ for javascript compiler to treat it as a \ character
    function handleKeyPress(event) {
      if (event.ctrlKey && event.key == "\\") {
        handleToggleSidebar();
      }
    }
    window.document.addEventListener("keydown", handleKeyPress);
    return () => window.document.removeEventListener("keydown", handleKeyPress);
  }, [handleToggleSidebar]);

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
        animate={{ width: isOpen ? 260 : 0 }}
      />

      {/* it is fixed and sit on top of the above sibling node */}
      <motion.aside
        initial={false}
        animate={{ x: isOpen ? "0%" : "-100%" }}
        className="fixed inset-y-0 left-0 w-[260px] bg-sidebar-neutral-2 border-r border-border flex flex-col"
      >
        <div className="flex items-center justify-between h-16 px-6 py-4">
          <SidebarLogo />
          <button
            onClick={handleToggleSidebar}
            className="transition-colors text-sidebar-neutral-12"
          >
            <span>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
                className="w-6 h-6"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"
                />
              </svg>
            </span>
            <VisuallyHidden>Menu</VisuallyHidden>
          </button>{" "}
        </div>
        <div className="px-3 py-4">
          <ul className="flex-grow space-y-4">
            {sideBarOptions.map(({ title, categories }) => (
              <ul key={title}>
                <li className="flex gap-2.5 flex-col">
                  <h2 className="px-4 text-sm text-sidebar-neutral-10">
                    {title}
                  </h2>
                  <ul className="space-y-1.5">
                    {categories.map((option) => (
                      <SideBarItem level={1} key={option.title} {...option} />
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

function SideBarItem({ title, Icon, href, categories, level }) {
  const pathname = usePathname();
  const isExpandable = !!categories?.length;
  const links = categories?.filter(Boolean).map((el) => el.href);

  const isActive =
    categories?.length && level === 1
      ? links?.includes(pathname)
      : pathname === href;

  return (
    <li className="flex flex-col">
      <Link
        href={href || "/"}
        style={{
          paddingLeft: `${level * 16}px`,
        }}
        className={cn(
          "pr-4 flex items-center gap-x-3 transition-colors py-2 rounded-3 text-sidebar-neutral-11 ",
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
            <ul className="pt-2.5 flex flex-col gap-y-2.5">
              {categories?.map((option) => (
                <SideBarItem level={level + 1} key={option.title} {...option} />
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
        href: "/inventory",
        categories: [
          {
            title: "Dummy",
            href: "/inventory",
          },
          {
            title: "Sub Inventory",
            href: "/demo-inventory",
          },
        ],
      },
    ],
  },
];

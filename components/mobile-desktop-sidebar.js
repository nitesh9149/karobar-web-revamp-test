import { Fragment, useCallback, useEffect, useState } from "react";
import { MotionConfig, motion } from "framer-motion";
import { useKeyPress } from "@/hooks/use-key-press";
import { usePathname } from "next/navigation";
import { Sidebar } from "./sidebar";
import { useMedia } from "@/hooks/use-media";
import * as PortalPrimitive from "@radix-ui/react-portal";

export const SIDEBAR_WIDTH = 260;

export function MobileAndDesktopSidebar({
  isOpen,
  handleToggleSidebar,
  closeSidebar,
}) {
  const pathname = usePathname();
  const isLargeScreen = useMedia("(min-width:768px)", false);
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
        className="hidden md:block flex-shrink-0"
        initial={false}
        animate={{ width: isOpen ? SIDEBAR_WIDTH : 0 }}
      />

      <Sidebar
        isOpen={isOpen}
        className="md:block hidden"
        isLargeScreen={isLargeScreen}
        handleToggleSidebar={handleToggleSidebar}
        activeHref={activeHref}
        closeSidebar={closeSidebar}
        updateActiveHref={updateActiveHref}
      />

      <MobileSidebar
        isOpen={isOpen}
        isLargeScreen={isLargeScreen}
        handleToggleSidebar={handleToggleSidebar}
        activeHref={activeHref}
        closeSidebar={closeSidebar}
        updateActiveHref={updateActiveHref}
      />
    </MotionConfig>
  );
}

function MobileSidebar({
  closeSidebar,
  updateActiveHref,
  activeHref,
  isOpen,
  isLargeScreen,
  handleToggleSidebar,
}) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // This solves the hydration mismatch issue
  // https://github.com/radix-ui/primitives/issues/1386
  if (!mounted) return null;

  // The higher z-index value provided for overlay and sidebar is intented.
  // Having a keyboard shortcut for toggling the sidebar open state causes
  // overlay and radix dropdownmenu to be opened at the some point of time.
  // Which causes an issue of dropdownmenu stacking on top of the overlay, which provide's Bad UX.
  // In order to prevent this behavior from happening, higher z-index for both overlay and sidebar was provided
  // another way of doing this same thing would be to append the mobile sidebar portal at the end of the body. so that
  // the dom order effect would take place. but that also add's a whole new complexity. So for now, we are sticking to this method
  return (
    <PortalPrimitive.Root>
      <Fragment>
        {isOpen && (
          <div
            onClick={closeSidebar}
            className="md:hidden block z-[100] fixed inset-0 bg-overlay-overlay"
          />
        )}
        <Sidebar
          isOpen={isOpen}
          isLargeScreen={isLargeScreen}
          className="md:hidden z-[100] block"
          handleToggleSidebar={handleToggleSidebar}
          activeHref={activeHref}
          closeSidebar={closeSidebar}
          updateActiveHref={updateActiveHref}
        />
      </Fragment>
    </PortalPrimitive.Root>
  );
}

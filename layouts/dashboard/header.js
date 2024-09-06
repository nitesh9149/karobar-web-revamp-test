import React from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { ThemeSwitchButton } from "@/components/theme-switch-btn";
import { UserProfileDropdown } from "@/components/user-profile-dropdown";
import { DoubleChevronLeftIcon, MenuIcon } from "@/components/icons";
import VisuallyHidden from "@/components/ui/visually-hidden";
import { KeyboardShortCutsPopover } from "@/components/keyboard-shortcuts-popover";
import { NotificationsPopover } from "@/features/notifications/components/notifications-popover";

export function Header({ handleToggleSidebar, isOpen }) {
  return (
    <MotionConfig
      transition={{
        duration: 0.4,
        type: "tween",
        ease: [0.77, 0, 0.175, 1],
      }}
    >
      <header className="flex-shrink-0 bg-background flex items-center h-16 px-4 md:px-6 py-4 border-b border-border">
        <AnimatePresence initial={false}>
          {!isOpen && (
            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={handleToggleSidebar}
              className="relative text-icon-active group"
            >
              <MenuIcon className="group-hover:opacity-0 transition-all" />
              <DoubleChevronLeftIcon className="rotate-180 absolute inset-0 opacity-0  transition-all group-hover:opacity-100" />
              <VisuallyHidden>Open Menu</VisuallyHidden>
            </motion.button>
          )}
        </AnimatePresence>
        <div className="flex gap-x-3 ml-auto items-center">
          <KeyboardShortCutsPopover handleToggleSidebar={handleToggleSidebar} />
          <NotificationsPopover />
          <ThemeSwitchButton />
          <UserProfileDropdown />
        </div>
      </header>
    </MotionConfig>
  );
}

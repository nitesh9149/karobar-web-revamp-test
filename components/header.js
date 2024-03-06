"use client";
import React from "react";
import { ThemeSwitchButton } from "./theme-switch-btn";
import { IconButton } from "./ui/icon-button";
import { Tooltip, TooltipContent, TooltipTrigger } from "./ui/tooltip";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { DoubleChevronLeftIcon, MenuIcon } from "./icons";
import VisuallyHidden from "./ui/visually-hidden";
import { KeyboardShortcutsButton } from "./keyboard-shortcuts-button";

export default function Header({ handleToggleSidebar, isOpen }) {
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
          <Tooltip>
            <TooltipTrigger asChild>
              <IconButton
                className="bg-transparent"
                intent="neutralSoft"
                label="Language"
              >
                {languageOptions[0].Icon()}
              </IconButton>
            </TooltipTrigger>
            <TooltipContent title="Language" />
          </Tooltip>
          <KeyboardShortcutsButton />
          <ThemeSwitchButton />
        </div>
      </header>
    </MotionConfig>
  );
}

const languageOptions = [
  {
    label: "Nepali",
    value: "nepali",
    Icon() {
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="14"
          height="18"
          fill="none"
          viewBox="0 0 14 18"
        >
          <g>
            <path
              fill="#23408B"
              d="M13.666 9.704L.89.667v16.782h12.777L6 9.704h7.666z"
            ></path>
            <path
              fill="#DD2F45"
              d="M11.862 9.059L1.534 2.085v14.72h10.328L4.487 9.058h7.375z"
            ></path>
            <path
              fill="#fff"
              d="M4.95 12.957l.378-.526-.646.063.065-.645-.528.378-.267-.591-.267.59-.528-.377.064.645-.645-.063.378.527-.591.267.591.267-.378.527.645-.064-.064.646.528-.378.267.59.267-.59.528.378-.065-.646.646.064-.379-.527.592-.267-.592-.268zM3.95 8.345l.001.002v-.002l.012.002c.948 0 1.717-.73 1.797-1.657-.225.42-.589.748-1.03.93l-.112-.157.394-.178-.394-.178.252-.352-.431.042.043-.43-.352.252-.178-.395-.178.395-.353-.253.043.431-.43-.042.252.352-.395.178.395.178-.108.15a2.067 2.067 0 01-1.011-.923 1.804 1.804 0 001.783 1.655z"
            ></path>
          </g>
        </svg>
      );
    },
  },
];

"use client";
import React from "react";
import { ThemeSwitchButton } from "./theme-switch-btn";
import { IconButton } from "./ui/icon-button";
import { Tooltip, TooltipContent, TooltipTrigger } from "./ui/tooltip";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { DoubleChevronLeftIcon, MenuIcon } from "./icons";
import VisuallyHidden from "./ui/visually-hidden";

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

          <Tooltip>
            <TooltipTrigger asChild>
              <IconButton
                className="bg-transparent"
                intent="neutralSoft"
                label="Keyboard Shortcuts"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  fill="none"
                  viewBox="0 0 20 20"
                >
                  <mask
                    id="mask0_2135_6982"
                    style={{ maskType: "alpha" }}
                    width="20"
                    height="20"
                    x="0"
                    y="0"
                    maskUnits="userSpaceOnUse"
                  >
                    <path fill="#D9D9D9" d="M0 0H20V20H0z"></path>
                  </mask>
                  <g mask="url(#mask0_2135_6982)">
                    <path
                      fill="#65636D"
                      d="M2.5 17.5c-.458 0-.85-.163-1.177-.49a1.605 1.605 0 01-.49-1.177V5c0-.458.164-.85.49-1.177.326-.327.719-.49 1.177-.49h15c.459 0 .85.163 1.177.49.327.326.49.719.49 1.177v10.833c0 .459-.163.85-.49 1.177-.326.327-.718.49-1.177.49h-15zm0-1.667h15V5h-15v10.833zm4.583-1.666h5.834a.4.4 0 00.292-.125.4.4 0 000-.584.4.4 0 00-.292-.125H7.084a.4.4 0 00-.292.125.4.4 0 000 .584.4.4 0 00.292.125zM5 8.333c.236 0 .434-.08.594-.24.16-.159.24-.357.24-.593a.806.806 0 00-.24-.594.806.806 0 00-.594-.24.806.806 0 00-.594.24.806.806 0 00-.24.594c0 .236.08.434.24.594.16.16.358.24.594.24zm3.334 0c.236 0 .434-.08.593-.24.16-.159.24-.357.24-.593a.806.806 0 00-.24-.594.806.806 0 00-.593-.24.806.806 0 00-.594.24.806.806 0 00-.24.594c0 .236.08.434.24.594.16.16.357.24.594.24zm3.333 0c.236 0 .434-.08.594-.24.16-.159.24-.357.24-.593a.806.806 0 00-.24-.594.806.806 0 00-.594-.24.806.806 0 00-.594.24.806.806 0 00-.24.594c0 .236.08.434.24.594.16.16.358.24.594.24zm3.333 0c.236 0 .434-.08.594-.24.16-.159.24-.357.24-.593a.806.806 0 00-.24-.594.806.806 0 00-.594-.24.806.806 0 00-.594.24.806.806 0 00-.24.594c0 .236.08.434.24.594.16.16.358.24.594.24zM5 11.667c.236 0 .434-.08.594-.24.16-.16.24-.358.24-.594a.806.806 0 00-.24-.594A.806.806 0 005 10a.806.806 0 00-.594.24.806.806 0 00-.24.594c0 .236.08.434.24.594.16.16.358.24.594.24zm3.334 0c.236 0 .434-.08.593-.24.16-.16.24-.358.24-.594a.806.806 0 00-.24-.594.806.806 0 00-.593-.24.806.806 0 00-.594.24.806.806 0 00-.24.594c0 .236.08.434.24.594.16.16.357.24.594.24zm3.333 0c.236 0 .434-.08.594-.24.16-.16.24-.358.24-.594a.806.806 0 00-.24-.594.807.807 0 00-.594-.24.806.806 0 00-.594.24.806.806 0 00-.24.594c0 .236.08.434.24.594.16.16.358.24.594.24zm3.333 0c.236 0 .434-.08.594-.24.16-.16.24-.358.24-.594a.806.806 0 00-.24-.594A.806.806 0 0015 10a.807.807 0 00-.594.24.806.806 0 00-.24.594c0 .236.08.434.24.594.16.16.358.24.594.24z"
                    ></path>
                  </g>
                </svg>
              </IconButton>
            </TooltipTrigger>

            <TooltipContent title="Keyboard Shortcut" shortCut="Shift+K" />
          </Tooltip>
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

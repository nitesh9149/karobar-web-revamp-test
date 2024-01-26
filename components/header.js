import React from "react";

export default function Header({ handleToggleSidebar, isOpen }) {
  return (
    <header className="sticky top-0 z-10 bg-background flex items-center h-16 px-6 py-4 border-b border-border">
      {!isOpen && (
        <button className="text-neutral-12" onClick={handleToggleSidebar}>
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
              d="m5.25 4.5 7.5 7.5-7.5 7.5m6-15 7.5 7.5-7.5 7.5"
            />
          </svg>
        </button>
      )}
    </header>
  );
}

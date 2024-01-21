import React from "react";

export default function Header({ handleToggleSidebar }) {
  return (
    <header className="sticky top-0 h-16 px-6 py-4 border-b bg-neutral-1 border-neutral-5">
      <button onClick={handleToggleSidebar}>toggle</button>
    </header>
  );
}

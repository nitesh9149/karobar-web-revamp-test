import React from "react";

export default function AuthLayout({ children }) {
  return (
    <div className="relative bg-background md:bg-secondary p-10  px-6 scrollbar-thin h-full overflow-y-auto ">
      {children}
    </div>
  );
}

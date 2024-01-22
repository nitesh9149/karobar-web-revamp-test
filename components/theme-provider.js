"use client";

import React from "react";
import { ThemeProvider as T } from "next-themes";

export function ThemeProvider(props) {
  return (
    <T
      enableSystem={true}
      themes={["light", "dark", "semi-light"]}
      {...props}
    />
  );
}

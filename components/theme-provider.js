"use client";

import React from "react";
import { ThemeProvider as T } from "next-themes";

export function ThemeProvider(props) {
  return (
    <T
      defaultTheme="light"
      enableSystem={true}
      themes={["light", "dark", "semi-light"]}
      {...props}
    />
  );
}
